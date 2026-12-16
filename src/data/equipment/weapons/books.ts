import { createEquipmentList } from "@/utils/equipment/createEquipmentList";
import { BOOKS_LOW } from "./booksLow";
import { BOOKS_HIGH } from "./booksHigh";
import { BOOKS_TOP } from "./booksTop";

/**
 * Livros (arma de espírito + cooldown) — 3 itens por rank (perfis
 * erudito/selo/profecia de `bookStats`). Antes existia só o Livro do
 * Mestre; agora é a linha de arma completa para conjuradores. O Códice
 * Divino (EX) é a peça de arma do set divino.
 */
export const BOOKS = createEquipmentList("weapon", [
  ...BOOKS_LOW,
  ...BOOKS_HIGH,
  ...BOOKS_TOP,
]);
