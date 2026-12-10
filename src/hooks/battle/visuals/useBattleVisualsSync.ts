import { useEffect, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { rebaseEpochTimes } from "@/utils/rebaseEpochTimes";
import type { BattleSocketMessage } from "@/hooks/useBattleSocket";

type Subscribe = (
  type: string,
  listener: (msg: BattleSocketMessage) => void,
) => () => void;

/**
 * Taxa de envio dos visuais (15 Hz) é menor que a de renderização (60 fps):
 * o que muda entre pacotes é interpolado localmente, e o estado parado não
 * gera tráfego nenhum além do heartbeat.
 */
const SEND_INTERVAL_MS = 66;

/** Reenvio sem mudança: o outro lado descobre que o estado continua valendo. */
const HEARTBEAT_MS = 1000;

/** Sem pacote há mais que isto, a camada remota some (jogador saiu/caiu). */
const STALE_MS = 3000;

/** Amostras para estimar o offset de relógio (o menor é o de menor latência). */
const CLOCK_SAMPLES = 20;

/** Grupos do payload: o patch é por chave dentro de cada um deles. */
const VISUAL_GROUPS = ["entities", "scene"] as const;

type VisualGroup = (typeof VISUAL_GROUPS)[number];

/**
 * Corpo do pacote de visuais. `removed` viaja junto do patch (vazio na maioria
 * dos casos) para o receptor apagar efeitos que o remetente deixou de gerar —
 * sem isso um feixe/entidade que termina ficaria "fantasma" na tela do outro.
 */
type Payload = {
  entities?: Record<string, unknown>;
  scene?: Record<string, unknown>;
  removed?: Partial<Record<VisualGroup, string[]>>;
};

type State = Record<string, unknown>;

type Props<T> = {
  enabled: boolean;
  /** Jogador cujos visuais este cliente desenha (filtra o `from`). */
  remoteId: string | null;
  send: (msg: BattleSocketMessage) => void;
  subscribe: Subscribe;
  /** Estado visual local, serializável em JSON (sem funções). */
  build: () => T;
};

/**
 * Espelha entre os dois clientes o que as habilidades de cada jogador geram
 * na tela (entidades, feixes, intros, domínio…).
 *
 * A simulação continua local: cada cliente só *desenha* o que o outro gerou.
 * Por isso o estado é o mesmo que já alimenta `BattleEntities` e os overlays —
 * habilidade nova aparece no outro lado sem código de rede próprio.
 *
 * - Envio: só as chaves que mudaram desde o último pacote atravessam a rede
 *   (o resto o adversário já tem), junto da lista de chaves que sumiram. O
 *   remetente guarda o JSON de cada chave como assinatura; parado, o canal fica
 *   mudo até o heartbeat de 1 s. O heartbeat vai **completo** e o receptor o
 *   aplica como substituição, então quem entra depois do primeiro pacote recebe
 *   o estado inteiro e chaves apagadas não viram fantasma.
 * - Recepção: o patch é aplicado sobre o último estado completo e os instantes
 *   `Date.now()` do outro aparelho são trazidos para o relógio local pelo menor
 *   `agora - sentAt` recente.
 *
 * @returns Último estado visual do outro jogador, ou `null` se não houver.
 */
export function useBattleVisualsSync<T>({
  enabled,
  remoteId,
  send,
  subscribe,
  build,
}: Props<T>): T | null {
  const buildRef = useLatestRef(build);

  useEffect(() => {
    if (!enabled) return;
    // Assinatura por `grupo.chave`: evita mandar de novo o que o outro já tem.
    const signatures: Record<string, string> = {};
    // Chaves presentes no último pacote: a diferença vira `removed`.
    const knownKeys: Record<VisualGroup, Set<string>> = {
      entities: new Set(),
      scene: new Set(),
    };
    let lastSentAt = 0;
    const id = setInterval(() => {
      let built: T;
      try {
        built = buildRef.current();
      } catch {
        return;
      }
      const state = built as unknown as Record<string, State>;
      const now = Date.now();
      const heartbeatDue = now - lastSentAt >= HEARTBEAT_MS;
      const patch: Payload = {};
      const full: Payload = {};
      const removed: Partial<Record<VisualGroup, string[]>> = {};
      let changed = false;
      let removedAny = false;

      for (const group of VISUAL_GROUPS) {
        const values = state[group];
        const currentKeys =
          values && typeof values === "object"
            ? new Set(Object.keys(values))
            : new Set<string>();

        // Chaves que existiam no pacote anterior e não existem mais.
        const gone: string[] = [];
        for (const key of knownKeys[group]) {
          if (!currentKeys.has(key)) gone.push(key);
        }
        if (gone.length > 0) {
          removed[group] = gone;
          removedAny = true;
        }
        knownKeys[group] = currentKeys;

        if (!values || typeof values !== "object") continue;
        const keys: Record<string, unknown> = {};
        const allKeys: Record<string, unknown> = {};
        for (const key of Object.keys(values)) {
          allKeys[key] = values[key];
          let json: string;
          try {
            json = JSON.stringify(values[key]);
          } catch {
            continue;
          }
          const signatureKey = `${group}.${key}`;
          if (signatures[signatureKey] === json) continue;
          signatures[signatureKey] = json;
          keys[key] = values[key];
          changed = true;
        }
        if (Object.keys(keys).length > 0) patch[group] = keys;
        full[group] = allKeys;
      }

      // Heartbeat (ou primeiro pacote) vai completo: é o que faz um cliente que
      // entrou depois receber tudo e o que apaga no receptor as chaves que não
      // mais existem. Entre heartbeats, só o delta + `removed`.
      if (heartbeatDue) {
        lastSentAt = now;
        send({
          type: "battleVisuals",
          sentAt: now,
          full: true,
          patch: JSON.stringify(full),
        });
        return;
      }
      if (!changed && !removedAny) return;
      lastSentAt = now;
      if (removedAny) patch.removed = removed;
      send({
        type: "battleVisuals",
        sentAt: now,
        patch: JSON.stringify(patch),
      });
    }, SEND_INTERVAL_MS);
    return () => clearInterval(id);
  }, [enabled, send, buildRef]);

  const [remote, setRemote] = useState<{
    value: T;
    at: number;
  } | null>(null);
  const offsetsRef = useRef<number[]>([]);

  useEffect(() => {
    if (!enabled) return;
    return subscribe("battleVisuals", (msg) => {
      if (remoteId && msg.from !== remoteId) return;
      if (typeof msg.patch !== "string") return;
      let parsed: unknown;
      try {
        parsed = JSON.parse(msg.patch);
      } catch {
        return;
      }
      if (!parsed || typeof parsed !== "object") return;

      const now = Date.now();
      const sentAt = Number(msg.sentAt);
      const samples = offsetsRef.current;
      if (Number.isFinite(sentAt)) {
        samples.push(now - sentAt);
        if (samples.length > CLOCK_SAMPLES) samples.shift();
      }
      const offset = samples.length > 0 ? Math.min(...samples) : 0;
      const changes = rebaseEpochTimes(parsed as Payload, offset);
      const isFull = msg.full === true;

      // O transporte é ordenado (WebSocket), então todo pacote é mais novo que
      // o anterior: o delta entra por cima e o heartbeat (completo) substitui o
      // estado, o que também descarta o que o outro lado parou de gerar.
      setRemote((previous) => {
        if (isFull) {
          const replacement: Record<string, unknown> = {};
          for (const group of VISUAL_GROUPS) {
            const values = changes[group];
            replacement[group] =
              values && typeof values === "object" ? { ...values } : {};
          }
          return { value: replacement as T, at: now };
        }

        const merged: Record<string, unknown> = previous
          ? { ...(previous.value as unknown as Record<string, unknown>) }
          : {};
        for (const group of VISUAL_GROUPS) {
          const base = (merged[group] as Record<string, unknown> | undefined) ?? {};
          const next = { ...base };
          const keys = changes[group];
          if (keys && typeof keys === "object") Object.assign(next, keys);
          const gone = changes.removed?.[group];
          if (Array.isArray(gone)) for (const key of gone) delete next[key];
          merged[group] = next;
        }
        return { value: merged as T, at: now };
      });
    });
  }, [enabled, remoteId, subscribe]);

  // Sem pacote por STALE_MS a camada remota some. Um timeout é reagendado a
  // cada pacote recebido; nada re-renderiza enquanto o outro lado está ativo.
  const [stale, setStale] = useState(false);
  useEffect(() => {
    if (!enabled || !remote) return;
    setStale(false);
    const id = setTimeout(() => setStale(true), STALE_MS);
    return () => clearTimeout(id);
  }, [enabled, remote]);

  if (!enabled || !remote || stale) return null;
  return remote.value;
}
