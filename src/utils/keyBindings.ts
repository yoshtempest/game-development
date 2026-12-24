import {
  normalizeKeyBindings,
  rebind,
  replaceBracketKeys,
  replaceLooseKeys,
  resolveKey,
  isBindableKey,
  type ActionKey,
  type KeyBindings,
} from "@/gameRules/controls/keyBindings";
import { KEY_BINDINGS_KEY } from "@/data/storageKeys";
import { createExternalStore } from "@/utils/createExternalStore";

function readKeyBindings(): KeyBindings {
  try {
    return normalizeKeyBindings(
      JSON.parse(localStorage.getItem(KEY_BINDINGS_KEY) ?? "{}"),
    );
  } catch {
    return {};
  }
}

export const keyBindingsStore = createExternalStore(readKeyBindings);

let bindings = readKeyBindings();
let pendingAction: { action: ActionKey; onDone: () => void } | null = null;

function save(next: KeyBindings) {
  bindings = next;
  localStorage.setItem(KEY_BINDINGS_KEY, JSON.stringify(next));
  keyBindingsStore.emitChange();
}

export function resetKeyBindings() {
  save({});
}

/** A próxima tecla vira a da ação; Esc desiste. Devolve o cancelamento. */
export function captureKeyFor(
  action: ActionKey,
  onDone: () => void,
): () => void {
  const pending = { action, onDone };
  pendingAction = pending;
  return () => {
    if (pendingAction === pending) pendingAction = null;
  };
}

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

function handleKey(event: KeyboardEvent) {
  if (!event.isTrusted) return;

  if (pendingAction && event.type === "keydown") {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    if (event.key !== "Escape" && !isBindableKey(event.key)) return;
    const { action, onDone } = pendingAction;
    pendingAction = null;
    if (event.key !== "Escape") save(rebind(bindings, action, event.key));
    onDone();
    return;
  }

  if (isTyping(event.target)) return;
  const key = resolveKey(bindings, event.key);
  if (key === event.key) return;

  event.stopImmediatePropagation();
  if (key === null) return;
  event.preventDefault();
  event.target?.dispatchEvent(
    new KeyboardEvent(event.type, {
      key,
      repeat: event.repeat,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
      bubbles: true,
      cancelable: true,
    }),
  );
}

/**
 * Traduz a tecla antes de qualquer outro ouvinte e a reenvia como a padrão.
 * Assim os vários lugares que escutam o teclado não precisam conhecer o mapa.
 */
export function installKeyBindings() {
  window.addEventListener("keydown", handleKey, true);
  window.addEventListener("keyup", handleKey, true);
}

/** Textos de controle com as teclas que o jogador escolheu. */
export function useKeyHints() {
  const current = keyBindingsStore.useValue();
  return {
    bracket: (text: string) => replaceBracketKeys(current, text),
    loose: (text: string) => replaceLooseKeys(current, text),
  };
}
