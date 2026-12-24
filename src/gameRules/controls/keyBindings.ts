/**
 * Remapeamento de teclas (issue #546). Cada ação é identificada pela tecla
 * padrão dela, que é o que o jogo inteiro escuta; `bindings` diz qual tecla o
 * jogador aperta no lugar. Setas, Enter, Esc e os números não mudam: são a
 * saída de quem se perde no próprio mapa.
 */
export const REMAPPABLE_KEYS = [
  { key: "w", label: "Cima / pular" },
  { key: "s", label: "Baixo / agachar" },
  { key: "a", label: "Esquerda" },
  { key: "d", label: "Direita" },
  { key: "l", label: "Atacar / interagir" },
  { key: "b", label: "Bloquear / voltar" },
  { key: "g", label: "Abrir menu" },
  { key: "r", label: "Montar no pet" },
  { key: "i", label: "Mochila" },
  { key: "q", label: "Missões" },
  { key: "e", label: "Equipamento" },
  { key: "p", label: "Profissões" },
  { key: "t", label: "Títulos" },
] as const;

export type ActionKey = (typeof REMAPPABLE_KEYS)[number]["key"];
/** Só o que foi mudado; ação ausente continua na tecla padrão. */
export type KeyBindings = Partial<Record<ActionKey, string>>;

const ACTION_KEYS: readonly string[] = REMAPPABLE_KEYS.map(({ key }) => key);

export function isActionKey(key: string): key is ActionKey {
  return ACTION_KEYS.includes(key);
}

/** Letra ou pontuação. Número é habilidade e espaço é pulo. */
export function isBindableKey(key: string): boolean {
  return key.length === 1 && !/[\d\s]/.test(key);
}

export function getBoundKey(bindings: KeyBindings, action: ActionKey): string {
  return bindings[action] ?? action;
}

/**
 * Tecla padrão equivalente à que foi apertada: ela mesma quando nada mudou e
 * `null` quando era de uma ação que foi para outro lugar.
 */
export function resolveKey(bindings: KeyBindings, pressed: string): string | null {
  if (pressed.length !== 1) return pressed;
  const key = pressed.toLowerCase();
  const action = REMAPPABLE_KEYS.find(
    (entry) => getBoundKey(bindings, entry.key) === key,
  );
  if (action) return action.key === key ? pressed : action.key;
  return isActionKey(key) ? null : pressed;
}

/** Quem já usava a tecla fica com a antiga desta ação: nenhuma fica sem tecla. */
export function rebind(
  bindings: KeyBindings,
  action: ActionKey,
  pressed: string,
): KeyBindings {
  const key = pressed.toLowerCase();
  if (!isBindableKey(key)) return bindings;
  const previous = getBoundKey(bindings, action);
  const owner = REMAPPABLE_KEYS.find(
    (entry) => getBoundKey(bindings, entry.key) === key,
  );
  const next: KeyBindings = { ...bindings, [action]: key };
  if (owner && owner.key !== action) next[owner.key] = previous;
  return next;
}

export function normalizeKeyBindings(raw: unknown): KeyBindings {
  if (!raw || typeof raw !== "object") return {};
  const safe: KeyBindings = {};
  for (const [action, key] of Object.entries(raw)) {
    if (isActionKey(action) && typeof key === "string" && isBindableKey(key)) {
      safe[action] = key.toLowerCase();
    }
  }
  // Save editado à mão pode repetir tecla, e uma das ações ficaria inalcançável.
  const used = REMAPPABLE_KEYS.map(({ key }) => getBoundKey(safe, key));
  return new Set(used).size === used.length ? safe : {};
}

function toLabel(bindings: KeyBindings, letter: string): string {
  const action = letter.toLowerCase();
  return isActionKey(action)
    ? getBoundKey(bindings, action).toUpperCase()
    : letter;
}

/** Troca as teclas entre colchetes: "[W/S] Quantidade · [L] Largar". */
export function replaceBracketKeys(bindings: KeyBindings, text: string): string {
  return text.replace(/\[([A-Z](?:\/[A-Z])*)\]/g, (_, keys: string) => {
    const labels = keys.split("/").map((key) => toLabel(bindings, key));
    return `[${labels.join("/")}]`;
  });
}

/**
 * Troca toda letra maiúscula solta: "Ande com W A S D". Só para textos de
 * controle, porque em prosa o artigo "A" também é uma maiúscula solta.
 */
export function replaceLooseKeys(bindings: KeyBindings, text: string): string {
  return text.replace(/(?<!\p{L})[A-Z](?!\p{L})/gu, (key) =>
    toLabel(bindings, key),
  );
}
