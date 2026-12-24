import {
  DEFAULT_NPC_DOLL,
  DEFAULT_NPC_DOLL_FACE,
} from "@/data/npc/defaultDoll";

const NPC_FOLDER = "/assets/npcs/";

/** Tiro, lápide e fundo moram na pasta dos NPCs, mas não são um corpo. */
const NOT_A_BODY = /\/npcs\/(projectiles|tombstone)\/|\/background\./;

/** Tempo para a tela tentar a alternativa dela (default, walk…) antes. */
const OWN_FALLBACK_MS = 80;

/** Imagens que já terminaram no boneco: da próxima vez a troca é imediata. */
const missing = new Set<string>();

function showDoll(img: HTMLImageElement, src: string) {
  // Quem usa `hideBrokenImage` já deixou a imagem invisível.
  img.style.visibility = "";
  img.src = /\/face\.\w+$/.test(src) ? DEFAULT_NPC_DOLL_FACE : DEFAULT_NPC_DOLL;
}

function handleImageError(event: Event) {
  const img = event.target;
  if (!(img instanceof HTMLImageElement)) return;

  const src = img.src;
  if (!src.includes(NPC_FOLDER) || NOT_A_BODY.test(src)) return;

  if (missing.has(src)) {
    showDoll(img, src);
    return;
  }

  // Até decidir, o navegador desenharia o ícone de imagem quebrada em cima do
  // NPC. Quem troca o `src` por conta própria volta a aparecer.
  img.style.visibility = "hidden";
  setTimeout(() => {
    if (img.src !== src) img.style.visibility = "";
    // A tela trocou a imagem, escondeu ou desmontou: ela resolveu sozinha.
    const isStillBroken =
      img.isConnected && img.src === src && img.style.display !== "none";
    if (!isStillBroken) return;
    missing.add(src);
    showDoll(img, src);
  }, OWN_FALLBACK_MS);
}

/**
 * Troca por um boneco padrão toda imagem de NPC que não existe.
 *
 * É um ouvinte único no documento porque são dezenas de `<img>` de NPC pelo
 * jogo (mapa, batalha, HUD, bestiário, diálogo, replay…) e um `onError` em cada
 * uma deixaria a próxima de fora. `error` não sobe pela árvore, daí a captura.
 */
export function installNpcImageFallback() {
  document.addEventListener("error", handleImageError, true);
}
