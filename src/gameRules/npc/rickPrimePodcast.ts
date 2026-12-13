import type { RickPrimePodcastEpisode } from "@/data/dialogues/rickPrimePodcast";

const FEMALE_CHARACTERS = new Set<string>(["drika", "laricell", "camyKaze", "yra"]);

export function isFemalePlayerCharacter(characterId: string): boolean {
  return FEMALE_CHARACTERS.has(characterId);
}

/**
 * Ajusta marcadores de gênero nas falas do Rick Prime.
 * Suporta:
 * - `{masc/fem}` (ex.: `{moleque/garota}`)
 * - `palavra(a)` (ex.: `garoto(a)` -> garoto/garota, `bem-vindo(a)`)
 */
export function formatRickPrimeDialogue(
  dialogue: Dialogue[],
  isFemale: boolean,
): Dialogue[] {
  return dialogue.map((line) => {
    const message = formatGenderedText(line.message, isFemale);
    if (message === line.message) return line;
    return { ...line, message };
  });
}

function formatGenderedText(text: string, isFemale: boolean): string {
  const byPair = text.replace(/\{([^}/]+)\/([^}]+)\}/g, (_m, masc: string, fem: string) =>
    isFemale ? fem : masc,
  );
  return byPair.replace(/(\p{L}+)\(a\)/gu, (_m, base: string) => {
    if (!isFemale) return base;
    if (base.endsWith("o")) return `${base.slice(0, -1)}a`;
    if (base.endsWith("O")) return `${base.slice(0, -1)}A`;
    return `${base}a`;
  });
}

/** Cena padrão onde o Rick Prime aparece pela primeira vez. */
export const RICK_PRIME_DEFAULT_SCENE_PATH = "/jomasioEntrance/one";

/**
 * Pool de cenas para onde o Rick Prime pode teleportar. Inclui a cena padrão.
 * Usar pathnames reais de exploração (rotas do router).
 */
export const RICK_PRIME_SCENE_POOL = [
  "/jomasioEntrance/one",
  "/jomasioEntrance/two",
  "/hall/one",
  "/cafeteria/one",
  "/cantina/one",
  "/playground/one",
  "/brodi/one",
  "/library/one",
] as const;

/**
 * Progresso salvo dos encontros com o Rick Prime.
 *
 * `encounters` conta quantas vezes o jogador falou com ele e `heard` guarda
 * o `id` dos episódios já ouvidos — é o `heard` que garante que ele nunca
 * repete uma fala, mesmo depois de recarregar o jogo.
 * `locationSceneId` é o pathname da cena onde ele está atualmente.
 */
export type RickPrimeProgress = {
  encounters: number;
  heard: number[];
  locationSceneId: string;
};

export const NO_RICK_PRIME_PROGRESS: RickPrimeProgress = {
  encounters: 0,
  heard: [],
  locationSceneId: RICK_PRIME_DEFAULT_SCENE_PATH,
};

/**
 * Episódios `1..10` (a pasta `oneToTen`) ficam liberados desde o primeiro
 * encontro; do 11 em diante o Rick Prime só fala depois de o jogador já ter
 * cruzado com ele mais de {@link RICK_PRIME_UNLOCK_ENCOUNTERS} vezes
 * (issue #442). Dez falas livres cobrem com folga os cinco primeiros
 * encontros, então o sorteio nunca fica sem opção antes do desbloqueio.
 */
export const RICK_PRIME_FREE_EPISODES = 10;

export const RICK_PRIME_UNLOCK_ENCOUNTERS = 5;

/**
 * Diz se o episódio pode ser falado no encontro atual. `encounters` é o
 * número de encontros **anteriores** a este, por isso o desbloqueio usa
 * `>=`: com 5 encontros passados, o atual já é o sexto ("mais de 5").
 */
export function isRickPrimeEpisodeUnlocked(
  episode: RickPrimePodcastEpisode,
  encounters: number,
): boolean {
  return (
    episode.id <= RICK_PRIME_FREE_EPISODES ||
    encounters >= RICK_PRIME_UNLOCK_ENCOUNTERS
  );
}

/**
 * Sorteia o próximo episódio inédito e liberado.
 *
 * O sorteio (em vez da ordem do array) é o que dá sentido à trava: com
 * ordem fixa os cinco primeiros encontros seriam sempre 1..5 e a regra de
 * "só depois de 5 encontros" nunca mudaria nada. `null` significa que o
 * Rick Prime não tem mais o que dizer — é o gatilho da luta.
 *
 * @param random injetável para o sorteio ser determinístico fora do jogo.
 */
export function pickRickPrimeEpisode(
  progress: RickPrimeProgress,
  episodes: readonly RickPrimePodcastEpisode[],
  random: () => number = Math.random,
): RickPrimePodcastEpisode | null {
  const heard = new Set(progress.heard);
  const available = episodes.filter(
    (episode) =>
      !heard.has(episode.id) &&
      isRickPrimeEpisodeUnlocked(episode, progress.encounters),
  );
  if (available.length === 0) return null;
  return available[Math.floor(random() * available.length)] ?? null;
}

/**
 * Sorteia a próxima cena do Rick Prime, diferente da atual quando possível.
 */
export function pickRickPrimeNextScene(
  currentSceneId: string,
  random: () => number = Math.random,
): string {
  const pool = RICK_PRIME_SCENE_POOL.filter((scene) => scene !== currentSceneId);
  const choices = pool.length > 0 ? pool : [...RICK_PRIME_SCENE_POOL];
  return choices[Math.floor(random() * choices.length)] ?? RICK_PRIME_DEFAULT_SCENE_PATH;
}

/**
 * Save antigo ou corrompido volta ao início em vez de quebrar o sorteio:
 * `heard` fora do formato faria o Rick Prime repetir falas ou nunca lutar.
 */
export function normalizeRickPrimeProgress(
  data: RickPrimeProgress,
): RickPrimeProgress {
  if (!data || typeof data !== "object") return NO_RICK_PRIME_PROGRESS;
  const encounters =
    typeof data.encounters === "number" && data.encounters >= 0
      ? data.encounters
      : 0;
  const heard = Array.isArray(data.heard)
    ? data.heard.filter((id): id is number => typeof id === "number")
    : [];
  const rawLocation =
    typeof (data as { locationSceneId?: unknown }).locationSceneId === "string" &&
    (data as { locationSceneId: string }).locationSceneId.length > 0
      ? (data as { locationSceneId: string }).locationSceneId
      : RICK_PRIME_DEFAULT_SCENE_PATH;
  const safeLocation = RICK_PRIME_SCENE_POOL.includes(
    rawLocation as (typeof RICK_PRIME_SCENE_POOL)[number],
  )
    ? rawLocation
    : RICK_PRIME_DEFAULT_SCENE_PATH;
  // Primeira aparição sempre no jomasioEntrance; depois pode ir para qualquer cena do pool.
  const locationSceneId = encounters === 0 ? RICK_PRIME_DEFAULT_SCENE_PATH : safeLocation;
  return { encounters, heard, locationSceneId };
}
