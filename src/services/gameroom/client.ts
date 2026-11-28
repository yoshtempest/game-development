/**
 * Cliente do protocolo de salas v1 do tempest-gameroom, sobre WebSocket.
 *
 * Cópia sem alteração de `clients/typescript/gameroom.ts` do repositório
 * `mauriciobenjamin700/tempest-gameroom` (commit f2d5103), que é testado lá
 * contra o servidor real (`make clients-e2e`). Para atualizar, copie o
 * arquivo de novo em vez de editar aqui: a especificação do protocolo é o
 * `docs/protocol.md` daquele repositório.
 *
 * O jogo não usa esta classe direto: `GameRoomChannel` (`channel.ts`) a
 * embrulha no modelo de mensagens da batalha.
 *
 * @module
 */


/** Um jogador numa sala, como o servidor descreve. */
export interface RoomPlayer {
  player_id: string;
  name: string;
  slot: number;
  connected: boolean;
}

/** Estado de uma sala. */
export interface Room {
  code: string;
  host_id: string | null;
  state: "lobby" | "playing";
  max_players: number;
  players: RoomPlayer[];
}

/** O que `GET /api/games/{slug}` devolve. */
export interface GameInfo {
  slug: string;
  name: string;
  max_players: number;
  protocol_version: string | null;
  requires_account: boolean;
  reconnect_grace_seconds: number;
  websocket_path: string;
  tcp_port: number | null;
  open_rooms: number;
}

/** O que guardar para voltar ao lugar depois de uma queda. */
export interface RoomSeat {
  code: string;
  playerId: string;
  resumeToken: string;
  slot: number;
}

/** Mensagens de controle que o servidor manda (seção 5.2). */
export type ServerMessage =
  | {
      type: "hello";
      protocol_version: string | null;
      max_players: number;
      reconnect_grace_seconds: number;
      heartbeat_seconds: number;
      requires_identity: boolean;
    }
  | {
      type: "welcome";
      player_id: string;
      resume_token: string;
      slot: number;
      resumed: boolean;
      room: Room;
    }
  | { type: "left"; code: string }
  | { type: "player_joined"; player: RoomPlayer }
  | { type: "player_left"; player_id: string; slot: number }
  | {
      type: "player_disconnected";
      player_id: string;
      slot: number;
      grace_seconds: number;
    }
  | { type: "player_reconnected"; player: RoomPlayer }
  | { type: "host_changed"; host_id: string }
  | { type: "room_state"; state: "lobby" | "playing" }
  | { type: "message"; from: string; data: unknown }
  | { type: "echo"; t: unknown }
  | { type: "ping" }
  | { type: "error"; code: string; message: string; request: string | null };

/** Eventos que o cliente emite, além das mensagens do servidor. */
export interface ClientEvents {
  /** Frame binário recebido: slot de quem mandou + bytes do jogo. */
  binary: { fromSlot: number; payload: Uint8Array };
  /** Conexão caiu e o cliente vai tentar `resume`. */
  reconnecting: { attempt: number; closeCode: number };
  /** Voltou ao mesmo lugar; ressincronize o estado do jogo. */
  resumed: { room: Room };
  /** O lugar foi perdido (janela vencida ou outra conexão assumiu). */
  session_lost: { reason: "expired" | "replaced" | "unauthorized" | "closed" };
  /** Conexão encerrada sem volta. */
  closed: { code: number };
}

/** Mapa de evento → payload, para `on()`. */
export type EventMap = {
  [K in ServerMessage["type"]]: Extract<ServerMessage, { type: K }>;
} & ClientEvents;

/** Recusa do servidor (`error`) ou falha do cliente. */
export class GameRoomError extends Error {
  /** `code` estável da seção 7 (ou `timeout` / `connection_closed`). */
  readonly code: string;
  /** `type` do pedido recusado, `binary`, ou `null`. */
  readonly request: string | null;

  constructor(code: string, message: string, request: string | null = null) {
    super(`${code}: ${message}`);
    this.name = "GameRoomError";
    this.code = code;
    this.request = request;
  }
}

/** Opções de {@link GameRoomClient.open}. */
export interface GameRoomClientOptions {
  /** Base HTTP da API, ex.: `https://salas.exemplo.com`. */
  apiUrl: string;
  /** Slug do jogo no catálogo. */
  game: string;
  /** Versão do protocolo do SEU jogo; deve bater com a do catálogo. */
  version?: string;
  /** Nome de exibição (ignorado em jogo com conta). */
  name?: string;
  /** JWT de acesso, para jogo com `requires_account`. */
  token?: string;
  /** Tenta `resume` sozinho quando a conexão cai. Padrão: `true`. */
  autoReconnect?: boolean;
  /** Prazo de cada pedido (create/join/resume/leave/ping). Padrão: 10 s. */
  requestTimeoutMs?: number;
}

/** Destino binário que alcança todos os outros jogadores. */
export const BROADCAST_SLOT = 0xff;

/** Fechamentos depois dos quais reconectar não adianta (seção 8). */
const FINAL_CLOSE_CODES: ReadonlySet<number> = new Set([1000, 1009, 4401, 4409]);

type Handler<K extends keyof EventMap> = (event: EventMap[K]) => void;

interface Pending {
  request: string;
  resolve: (message: ServerMessage) => void;
  reject: (error: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

/**
 * Uma conexão com as salas de um jogo.
 *
 * Abra com {@link GameRoomClient.open}, entre com `create()`/`join()`, ouça
 * com `on()` e jogue com `send()`/`sendBinary()`. O cliente responde `ping`,
 * mantém `room` atualizado pelos eventos e, se a conexão cair, faz `resume`
 * sozinho dentro da janela de reconexão.
 */
export class GameRoomClient {
  readonly game: GameInfo;
  readonly options: GameRoomClientOptions;
  /** Lugar atual; `null` fora de sala. Persista para sobreviver a reload. */
  seat: RoomSeat | null = null;
  /** Estado da sala, atualizado pelos eventos. */
  room: Room | null = null;

  private socket: WebSocket | null = null;
  private readonly handlers = new Map<string, Set<(event: never) => void>>();
  private readonly pending: Pending[] = [];
  private closedByUser = false;
  private reconnecting = false;

  private constructor(game: GameInfo, options: GameRoomClientOptions) {
    this.game = game;
    this.options = options;
  }

  /**
   * Descobre o jogo pelo REST, conecta e espera o `hello`.
   *
   * @throws {GameRoomError} `version_mismatch` quando o jogo exige outra
   *   versão; `unauthorized` quando exige conta e não há `token`.
   */
  static async open(options: GameRoomClientOptions): Promise<GameRoomClient> {
    const base = options.apiUrl.replace(/\/+$/, "");
    const response = await fetch(`${base}/api/games/${encodeURIComponent(options.game)}`);
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { code?: string };
      throw new GameRoomError(body.code ?? `http_${response.status}`, `jogo ${options.game}`);
    }
    const game = (await response.json()) as GameInfo;
    if (game.protocol_version !== null && game.protocol_version !== options.version) {
      throw new GameRoomError(
        "version_mismatch",
        `servidor fala ${game.protocol_version}, cliente ${options.version ?? "nenhuma"}`,
      );
    }
    if (game.requires_account && !options.token) {
      throw new GameRoomError("unauthorized", "este jogo exige token de acesso");
    }
    const client = new GameRoomClient(game, options);
    await client.connect();
    return client;
  }

  /** Assina um evento; devolve a função que cancela a assinatura. */
  on<K extends keyof EventMap>(type: K, handler: Handler<K>): () => void {
    let set = this.handlers.get(type);
    if (!set) {
      set = new Set();
      this.handlers.set(type, set);
    }
    set.add(handler);
    return () => set.delete(handler);
  }

  /** Cria uma sala; este jogador vira o anfitrião no slot 0. */
  async create(): Promise<RoomSeat> {
    const welcome = await this.request("create", {
      type: "create",
      name: this.options.name,
      version: this.options.version,
    });
    return this.seated(welcome);
  }

  /** Entra numa sala pelo código (qualquer caixa). */
  async join(code: string): Promise<RoomSeat> {
    const welcome = await this.request("join", {
      type: "join",
      code,
      name: this.options.name,
      version: this.options.version,
    });
    return this.seated(welcome);
  }

  /** Volta a um lugar guardado (ex.: depois de recarregar a página). */
  async resume(seat: RoomSeat): Promise<RoomSeat> {
    const welcome = await this.request("resume", {
      type: "resume",
      code: seat.code,
      player_id: seat.playerId,
      resume_token: seat.resumeToken,
    });
    return this.seated(welcome);
  }

  /** Manda `data` para todos os outros, ou só para o `player_id` em `to`. */
  send(data: { type: string } & Record<string, unknown>, to?: string): void {
    this.write(JSON.stringify(to === undefined ? { type: "send", data } : { type: "send", data, to }));
  }

  /** Manda bytes do jogo para um slot, ou {@link BROADCAST_SLOT}. */
  sendBinary(toSlot: number, payload: Uint8Array): void {
    const frame = new Uint8Array(payload.length + 1);
    frame[0] = toSlot;
    frame.set(payload, 1);
    this.write(frame);
  }

  /** Anfitrião: começa a partida (`room_state` → `playing`). */
  start(): void {
    this.write(JSON.stringify({ type: "start" }));
  }

  /** Anfitrião: volta ao lobby (`room_state` → `lobby`). */
  end(): void {
    this.write(JSON.stringify({ type: "end" }));
  }

  /** Sai da sala; a conexão continua aberta para outra. */
  async leave(): Promise<void> {
    await this.request("leave", { type: "leave" });
    this.seat = null;
    this.room = null;
  }

  /** Mede o round trip em milissegundos com `echo`. */
  async ping(): Promise<number> {
    const sent = performance.now();
    await this.request("echo", { type: "echo", t: sent });
    return performance.now() - sent;
  }

  /**
   * Força uma reconexão com `resume` — chame quando o app volta do segundo
   * plano ou a rede troca, sem esperar o heartbeat perceber.
   */
  reconnect(): void {
    this.socket?.close(4000, "client reconnect");
  }

  /** Encerra de vez; o lugar fica guardado pela janela de reconexão. */
  close(): void {
    this.closedByUser = true;
    this.socket?.close(1000);
  }

  private async connect(): Promise<void> {
    const url = new URL(this.game.websocket_path, this.options.apiUrl);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    if (this.options.token) url.searchParams.set("token", this.options.token);
    const socket = new WebSocket(url);
    socket.binaryType = "arraybuffer";
    this.socket = socket;
    await new Promise<void>((resolve, reject) => {
      socket.addEventListener("message", (event) => {
        if (typeof event.data !== "string") {
          const bytes = new Uint8Array(event.data as ArrayBuffer);
          const fromSlot = bytes[0];
          if (fromSlot !== undefined) this.emit("binary", { fromSlot, payload: bytes.subarray(1) });
          return;
        }
        const message = JSON.parse(event.data) as ServerMessage;
        if (message.type === "hello") resolve();
        this.dispatch(message);
      });
      socket.addEventListener("close", (event) => {
        reject(new GameRoomError("connection_closed", `close ${event.code}`));
        if (this.socket === socket) this.dropped(event.code);
      });
    });
  }

  private dispatch(message: ServerMessage): void {
    switch (message.type) {
      case "ping":
        this.write(JSON.stringify({ type: "pong" }));
        break;
      case "player_joined":
        this.room?.players.push(message.player);
        break;
      case "player_left":
        if (this.room) {
          this.room.players = this.room.players.filter((p) => p.player_id !== message.player_id);
        }
        break;
      case "player_disconnected":
      case "player_reconnected": {
        const id = "player" in message ? message.player.player_id : message.player_id;
        const player = this.room?.players.find((p) => p.player_id === id);
        if (player) player.connected = message.type === "player_reconnected";
        break;
      }
      case "host_changed":
        if (this.room) this.room.host_id = message.host_id;
        break;
      case "room_state":
        if (this.room) this.room.state = message.state;
        break;
    }
    this.settle(message);
    this.emit(message.type, message);
  }

  private settle(message: ServerMessage): void {
    const answers: Record<string, string[]> = {
      welcome: ["create", "join", "resume"],
      left: ["leave"],
      echo: ["echo"],
    };
    const index = this.pending.findIndex((p) =>
      message.type === "error" ? p.request === message.request : answers[message.type]?.includes(p.request),
    );
    if (index < 0) return;
    const [pending] = this.pending.splice(index, 1);
    if (!pending) return;
    clearTimeout(pending.timer);
    if (message.type === "error") {
      pending.reject(new GameRoomError(message.code, message.message, message.request));
    } else {
      pending.resolve(message);
    }
  }

  private request(kind: string, message: Record<string, unknown>): Promise<ServerMessage> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const index = this.pending.indexOf(pending);
        if (index >= 0) this.pending.splice(index, 1);
        reject(new GameRoomError("timeout", `${kind} sem resposta`, kind));
      }, this.options.requestTimeoutMs ?? 10_000);
      const pending: Pending = { request: kind, resolve, reject, timer };
      this.pending.push(pending);
      this.write(JSON.stringify(message));
    });
  }

  private seated(message: ServerMessage): RoomSeat {
    if (message.type !== "welcome") throw new GameRoomError("bad_request", "esperava welcome");
    this.room = message.room;
    this.seat = {
      code: message.room.code,
      playerId: message.player_id,
      resumeToken: message.resume_token,
      slot: message.slot,
    };
    return this.seat;
  }

  private write(data: string | Uint8Array): void {
    if (this.socket?.readyState !== WebSocket.OPEN) {
      throw new GameRoomError("connection_closed", "socket fechado");
    }
    this.socket.send(data);
  }

  private emit<K extends keyof EventMap>(type: K, event: EventMap[K]): void {
    for (const handler of this.handlers.get(type) ?? []) {
      (handler as Handler<K>)(event);
    }
  }

  private dropped(code: number): void {
    for (const pending of this.pending.splice(0)) {
      clearTimeout(pending.timer);
      pending.reject(new GameRoomError("connection_closed", `close ${code}`, pending.request));
    }
    const seat = this.seat;
    const resumable = seat !== null && !this.closedByUser && !FINAL_CLOSE_CODES.has(code);
    if (!resumable || this.options.autoReconnect === false || this.reconnecting) {
      if (seat !== null && (code === 4409 || code === 4401)) {
        this.seat = null;
        this.emit("session_lost", { reason: code === 4409 ? "replaced" : "unauthorized" });
      }
      if (!this.reconnecting) this.emit("closed", { code });
      return;
    }
    void this.resumeLoop(seat, code);
  }

  private async resumeLoop(seat: RoomSeat, closeCode: number): Promise<void> {
    this.reconnecting = true;
    const deadline = performance.now() + this.game.reconnect_grace_seconds * 1000;
    try {
      for (let attempt = 1; performance.now() < deadline; attempt++) {
        this.emit("reconnecting", { attempt, closeCode });
        try {
          await this.connect();
          await this.resume(seat);
          this.emit("resumed", { room: this.room as Room });
          return;
        } catch (error) {
          if (error instanceof GameRoomError && error.code === "resume_rejected") break;
          await new Promise((r) => setTimeout(r, Math.min(250 * 2 ** (attempt - 1), 2000)));
        }
      }
      this.seat = null;
      this.room = null;
      this.emit("session_lost", { reason: "expired" });
    } finally {
      this.reconnecting = false;
    }
  }
}
