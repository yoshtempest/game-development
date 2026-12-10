import {
  GameRoomClient,
  GameRoomError,
  type EventMap,
  type Room,
  type RoomSeat,
  type ServerMessage,
} from "./client";

/** Mensagem do jogo: o mesmo formato que o relay antigo do `server/` usava. */
export type RoomMessage = {
  type: string;
  [key: string]: unknown;
};

type MessageListener = (msg: RoomMessage) => void;

/** Eventos de presença que mudam a sala (lista, anfitrião, estado). */
export type RoomEvent =
  | EventMap["player_joined"]
  | EventMap["player_left"]
  | EventMap["player_disconnected"]
  | EventMap["player_reconnected"]
  | EventMap["host_changed"]
  | EventMap["room_state"];

type RoomListener = (event: RoomEvent) => void;

/** Como a aba perdeu o lugar na sala (`session_lost` do cliente). */
export type SeatLostReason = EventMap["session_lost"]["reason"];

type SeatLostListener = (reason: SeatLostReason) => void;

/** Estado da conexão que os hooks de batalha leem. */
export type ChannelStatus = {
  /** Socket aberto e sentado numa sala. */
  connected: boolean;
  /** Caiu e está tentando o `resume` dentro da janela de reconexão. */
  reconnecting: boolean;
};

/**
 * Teto de um único `pvpDamage`. Portado de `PVP_MAX_HIT` do `server/src/index.ts`
 * (relay antigo): folgado em relação ao maior golpe do jogo, barra valor
 * forjado, não balanceia.
 */
export const PVP_MAX_HIT = 50_000;

/**
 * Golpes de `pvpDamage` aceitos por segundo de um mesmo remetente. Portado de
 * `PVP_MAX_HITS_PER_SECOND` do `server/src/index.ts`: ticks de sangramento, ORA
 * e vários summons somam dezenas por segundo.
 */
export const PVP_MAX_HITS_PER_SECOND = 60;

/**
 * Antifraude do duelo, que morava no relay do `server/` e agora roda em quem
 * recebe: cada cliente manda no próprio HP, então o dano que o oponente declara
 * é a superfície de trapaça. Valor absurdo ou rajada acima do que o jogo
 * produz é descartado antes de chegar ao `usePvpProxy`.
 */
export class PvpDamageGuard {
  private readonly hits = new Map<string, number[]>();

  /**
   * Decide se um `pvpDamage` passa.
   *
   * @param sender `player_id` de quem mandou (o `from` do servidor).
   * @param amount Campo `amount` da mensagem, como veio.
   * @param now Relógio em ms (injetável para teste).
   * @returns `true` quando o golpe é plausível e está dentro da taxa.
   */
  allow(sender: string, amount: unknown, now: number = Date.now()): boolean {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0 || value > PVP_MAX_HIT) return false;
    const recent = (this.hits.get(sender) ?? []).filter((t) => now - t < 1000);
    if (recent.length >= PVP_MAX_HITS_PER_SECOND) {
      this.hits.set(sender, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(sender, recent);
    return true;
  }
}

/**
 * Maior mensagem do jogo que o canal manda, em caracteres do JSON. O gameroom
 * fecha a conexão (`1009`) com frame acima de `WS_MAX_MESSAGE_BYTES` (64 KiB);
 * a margem cobre o envelope `{"type":"send","data":…}` e caracteres que viram
 * mais de um byte em UTF-8. Medido: `battleSnapshot` chega a ~0,6 KB e
 * `battleVisuals` a ~2,6 KB, então o teto só pega um payload descontrolado.
 */
export const MAX_MESSAGE_CHARS = 48_000;

/** Opções de {@link GameRoomChannel}. */
export type GameRoomChannelOptions = {
  /** Base HTTP do gameroom. */
  apiUrl: string;
  /** Slug do jogo no catálogo. */
  game: string;
  /** Nome de exibição, lido na hora de conectar. */
  playerName: () => string;
};

/**
 * A única conexão da aba com as salas do gameroom.
 *
 * Antes, `OnlineContext` e cada `useBattleSocket` abriam o próprio socket: no
 * gameroom isso é um segundo jogador na sala (com `join`) ou uma conexão que
 * derruba a outra com `4409` (com `resume`). Aqui há um `GameRoomClient` só,
 * aberto sob demanda (criar, entrar ou retomar) e compartilhado por todos.
 *
 * Também traduz o modelo de mensagens que a batalha já usa — `send({ type, to,
 * ... })` e `subscribe(type)` com `from`/`roomId` carimbados — para o protocolo
 * do gameroom (`send { data }` → `message { from, data }`), reproduzindo o
 * relay antigo do `server/`:
 *
 * - toda mensagem vai para a sala inteira, e quem mandou também a recebe (eco
 *   local, como o `relayRoom` fazia); `to` continua sendo filtro do cliente;
 * - `from` é sempre o `player_id` que o servidor associou à conexão, nunca o
 *   que o cliente escreveu;
 * - `pvpDamage` passa pelo {@link PvpDamageGuard}.
 */
export class GameRoomChannel {
  private readonly options: GameRoomChannelOptions;
  private client: GameRoomClient | null = null;
  private opening: Promise<GameRoomClient> | null = null;
  private epoch = 0;
  private unbind: Array<() => void> = [];
  private readonly listeners = new Map<string, Set<MessageListener>>();
  private readonly anyListeners = new Set<MessageListener>();
  private readonly statusListeners = new Set<() => void>();
  private readonly roomListeners = new Set<RoomListener>();
  private readonly seatLostListeners = new Set<SeatLostListener>();
  private readonly pvpGuard = new PvpDamageGuard();
  private readonly oversized = new Set<string>();
  private currentStatus: ChannelStatus = { connected: false, reconnecting: false };

  constructor(options: GameRoomChannelOptions) {
    this.options = options;
  }

  /** Estado atual da conexão (objeto novo a cada mudança). */
  get status(): ChannelStatus {
    return this.currentStatus;
  }

  /** Lugar atual na sala, ou `null` fora dela. */
  get seat(): RoomSeat | null {
    return this.client?.seat ?? null;
  }

  /** Sala como o servidor a descreve (presença), ou `null` fora dela. */
  get room(): Room | null {
    return this.client?.room ?? null;
  }

  /**
   * Cria uma sala; este jogador vira anfitrião no slot 0.
   *
   * @returns O lugar, para guardar e retomar depois.
   * @throws {GameRoomError} `server_full`, `connection_closed`, `timeout`…
   */
  async create(): Promise<RoomSeat> {
    const client = await this.connect();
    return this.seated(await this.closeIfUnseated(client.create()));
  }

  /**
   * Entra numa sala pelo código.
   *
   * @param code Código da sala, em qualquer caixa.
   * @returns O lugar, para guardar e retomar depois.
   * @throws {GameRoomError} `room_not_found`, `room_full`, `room_in_match`…
   */
  async join(code: string): Promise<RoomSeat> {
    const client = await this.connect();
    return this.seated(await this.closeIfUnseated(client.join(code)));
  }

  /**
   * Volta a um lugar guardado (reload da aba dentro da janela de reconexão).
   *
   * @param seat Lugar salvo no `sessionStorage`.
   * @returns O mesmo lugar, já reconectado.
   * @throws {GameRoomError} `resume_rejected` quando a janela já passou.
   */
  async resume(seat: RoomSeat): Promise<RoomSeat> {
    const client = await this.connect();
    return this.seated(await this.closeIfUnseated(client.resume(seat)));
  }

  /**
   * Sai da sala e fecha a conexão. Sem conexão aberta, só limpa o estado.
   */
  async leave(): Promise<void> {
    const client = this.client;
    if (client?.seat) {
      try {
        await client.leave();
      } catch (error) {
        if (!(error instanceof GameRoomError)) throw error;
      }
    }
    this.close();
  }

  /**
   * Fecha a conexão sem sair: o lugar espera a janela de reconexão.
   *
   * Uma abertura ainda em andamento é invalidada (ver {@link connect}), para o
   * desmonta-e-monta do StrictMode não deixar um socket órfão.
   */
  close(): void {
    this.epoch += 1;
    this.opening = null;
    const client = this.client;
    this.detach();
    client?.close();
    this.setStatus({ connected: false, reconnecting: false });
  }

  /**
   * Manda uma mensagem do jogo para a sala.
   *
   * @param msg Mensagem com `type`; `to`, se houver, segue no corpo para o
   *   destinatário filtrar, como no relay antigo.
   * @returns `false` quando não há sala/conexão (a mensagem é descartada).
   */
  send(msg: RoomMessage): boolean {
    const client = this.client;
    const seat = client?.seat;
    if (!client || !seat || !this.currentStatus.connected) return false;
    if (!this.fits(msg)) return false;
    try {
      client.send(msg);
    } catch (error) {
      if (error instanceof GameRoomError) return false;
      throw error;
    }
    queueMicrotask(() => this.dispatch(msg, seat.playerId, seat.code));
    return true;
  }

  /**
   * Mede o round trip com o gameroom em milissegundos, ou `null` quando não há
   * conexão/sala.
   *
   * É o mesmo `echo` que o cliente já sabe medir; o HUD de desempenho lê daqui
   * para mostrar o ping sem abrir um segundo canal nem inventar outro caminho
   * de mensagem. Qualquer falha vira `null` para o HUD mostrar "—" em vez de
   * quebrar enquanto a conexão cai ou reconecta.
   */
  async ping(): Promise<number | null> {
    const client = this.client;
    if (!client || !client.seat || !this.currentStatus.connected) return null;
    try {
      return await client.ping();
    } catch {
      return null;
    }
  }

  /**
   * Confere se a mensagem cabe no frame do gameroom.
   *
   * Uma mensagem grande demais derrubaria a conexão inteira (`1009`) e o
   * jogador cairia da sala; descartar só ela mantém a partida. O aviso sai uma
   * vez por `type`, para o payload descontrolado aparecer no console sem
   * inundá-lo a cada frame.
   *
   * @param msg Mensagem do jogo.
   * @returns `false` quando passa de {@link MAX_MESSAGE_CHARS}.
   */
  private fits(msg: RoomMessage): boolean {
    const size = JSON.stringify(msg).length;
    if (size <= MAX_MESSAGE_CHARS) return true;
    if (!this.oversized.has(msg.type)) {
      this.oversized.add(msg.type);
      console.warn(
        `gameroom: "${msg.type}" com ${size} caracteres passou do teto de ${MAX_MESSAGE_CHARS} e foi descartada`,
      );
    }
    return false;
  }

  /** Escuta mensagens do jogo de um `type`. Devolve o cancelamento. */
  subscribe(type: string, listener: MessageListener): () => void {
    let set = this.listeners.get(type);
    if (!set) {
      set = new Set();
      this.listeners.set(type, set);
    }
    set.add(listener);
    return () => {
      set.delete(listener);
      if (set.size === 0) this.listeners.delete(type);
    };
  }

  /** Escuta toda mensagem do jogo. Devolve o cancelamento. */
  subscribeAny(listener: MessageListener): () => void {
    this.anyListeners.add(listener);
    return () => this.anyListeners.delete(listener);
  }

  /** Escuta mudanças de {@link status}. Devolve o cancelamento. */
  subscribeStatus(listener: () => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  /** Escuta entrada, saída, queda e volta de jogadores, anfitrião e estado. */
  subscribeRoom(listener: RoomListener): () => void {
    this.roomListeners.add(listener);
    return () => this.roomListeners.delete(listener);
  }

  /** Escuta a perda do lugar (janela vencida ou outra aba assumiu). */
  subscribeSeatLost(listener: SeatLostListener): () => void {
    this.seatLostListeners.add(listener);
    return () => this.seatLostListeners.delete(listener);
  }

  /**
   * Garante um cliente aberto, reaproveitando o atual ou o que está abrindo.
   *
   * Duas chamadas simultâneas (montagem de vários hooks) dividem a mesma
   * abertura em vez de abrir dois sockets. Se {@link close} rodar antes de a
   * abertura terminar, o socket recém-aberto é fechado e a chamada falha com
   * `connection_closed`.
   */
  private async connect(): Promise<GameRoomClient> {
    if (this.client) return this.client;
    if (!this.opening) {
      const epoch = this.epoch;
      const opening = GameRoomClient.open({
        apiUrl: this.options.apiUrl,
        game: this.options.game,
        name: this.options.playerName(),
      })
        .then((client) => {
          if (epoch !== this.epoch) {
            client.close();
            throw new GameRoomError("connection_closed", "conexão cancelada");
          }
          this.attach(client);
          return client;
        })
        .finally(() => {
          if (this.opening === opening) this.opening = null;
        });
      this.opening = opening;
    }
    return this.opening;
  }

  /**
   * Fecha a conexão quando o pedido de lugar falha e a aba continua fora de
   * sala: um `join` com código errado não deve deixar um socket ocioso aberto
   * até o jogador fechar a página.
   */
  private async closeIfUnseated(request: Promise<RoomSeat>): Promise<RoomSeat> {
    try {
      return await request;
    } catch (error) {
      if (!this.client?.seat) this.close();
      throw error;
    }
  }

  private seated(seat: RoomSeat): RoomSeat {
    this.setStatus({ connected: true, reconnecting: false });
    return seat;
  }

  private attach(client: GameRoomClient): void {
    this.client = client;
    const roomEvents = [
      "player_joined",
      "player_left",
      "player_disconnected",
      "player_reconnected",
      "host_changed",
      "room_state",
    ] as const;
    this.unbind = [
      client.on("message", (event) => {
        const seat = client.seat;
        if (seat && event.data && typeof event.data === "object") {
          this.dispatch(event.data as RoomMessage, event.from, seat.code);
        }
      }),
      ...roomEvents.map((type) =>
        client.on(type, (event: ServerMessage) => {
          for (const listener of this.roomListeners) listener(event as RoomEvent);
        }),
      ),
      client.on("reconnecting", () => {
        this.setStatus({ connected: false, reconnecting: true });
      }),
      client.on("resumed", () => {
        this.setStatus({ connected: true, reconnecting: false });
      }),
      client.on("session_lost", ({ reason }) => {
        this.detach();
        this.setStatus({ connected: false, reconnecting: false });
        for (const listener of this.seatLostListeners) listener(reason);
      }),
      client.on("closed", () => {
        const hadSeat = client.seat !== null;
        this.detach();
        this.setStatus({ connected: false, reconnecting: false });
        if (hadSeat) {
          for (const listener of this.seatLostListeners) listener("closed");
        }
      }),
    ];
  }

  private detach(): void {
    for (const off of this.unbind) off();
    this.unbind = [];
    this.client = null;
  }

  private setStatus(next: ChannelStatus): void {
    const prev = this.currentStatus;
    if (prev.connected === next.connected && prev.reconnecting === next.reconnecting) return;
    this.currentStatus = next;
    for (const listener of this.statusListeners) listener();
  }

  /**
   * Entrega uma mensagem do jogo a quem assina, com `from` e `roomId` do
   * servidor por cima do que veio no corpo.
   */
  private dispatch(data: RoomMessage, from: string, roomId: string): void {
    if (typeof data.type !== "string") return;
    if (data.type === "pvpDamage" && !this.pvpGuard.allow(from, data.amount)) return;
    const msg: RoomMessage = { ...data, from, roomId };
    const listeners = this.listeners.get(msg.type);
    if (listeners) for (const listener of [...listeners]) listener(msg);
    for (const listener of [...this.anyListeners]) listener(msg);
  }
}
