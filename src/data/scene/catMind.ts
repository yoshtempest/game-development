import { sceneBackgrounds } from "@/data/scene/background";
import { playerPath } from "@/utils/paths";

export type CatMindMode = "flash" | "calm";

export const CAT_MIND_MS = 5000;
/** Troca pedida; a tela mostra uma por quadro, que é o limite dela. */
export const CAT_MIND_IMAGE_MS = 5;
/** Sem piscar: uma imagem por segundo, uma se fundindo na outra. */
export const CAT_MIND_CALM_IMAGE_MS = 1000;
/**
 * Os cenários somam ~90 MB. Quem está com internet lenta entra com as imagens
 * que chegaram até aqui em vez de esperar todas.
 */
export const CAT_MIND_LOAD_MS = 8000;

const DOMAIN_IMAGES = [
  "/natsuki/inFight/habilities/domainExpansion/background.webp",
  "/natsuki/inFight/habilities/domainExpansion/expansion.webp",
  "/ematron/inFight/habilities/domainExpansion/background.webp",
  "/ematron/inFight/habilities/domainExpansion/expansion.webp",
  "/babidi/inFight/habilities/domainExpansion/background.webp",
  "/babidi/inFight/habilities/domainExpansion/expansion.webp",
  "/marshadow/inFight/default/habilities/domainExpansion/background.webp",
  "/marshadow/inFight/default/habilities/domainExpansion/expansion.webp",
  "/samurion/inFight/Guts/habilities/domainExpansion/background.webp",
  "/samurion/inFight/Escanor/habilities/domainExpansion/background.webp",
  "/srGuaxinim/inFight/habilities/domainExpansion/expansion.webp",
  "/yvel/inFight/habilities/domainExpansion/expansion.webp",
].map((path) => playerPath(path));

/** Mapas, fundos de batalha e expansões de domínio. */
export const CAT_MIND_IMAGES: readonly string[] = [
  ...new Set([...DOMAIN_IMAGES, ...Object.values(sceneBackgrounds)]),
];
