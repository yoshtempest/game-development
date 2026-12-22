import { playerPath } from "./playerPath";

/** Arte da magia na arena. */
export function magicPath(spellId: string) {
  return playerPath(`magic/${spellId}.webp`);
}

/** Ícone da magia no botão de batalha. */
export function magicIconPath(spellId: string) {
  return playerPath(`magic/icons/${spellId}.webp`);
}
