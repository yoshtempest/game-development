import { npcPath } from "@/utils/paths";
import { bossScales, npcSpriteYOffset } from "@/data/npc";

/**
 * Estados emitidos pela batalha → sprites presentes na pasta `alfa/`.
 * Estados sem sprite no alfa (hit/default/attack...) caem em idle.webp, que é
 * o fallback garantido de todo alfa.
 */
const ALFA_SPRITE_STATES: Record<string, string> = {
  idle: "idle",
  default: "idle",
  hit: "idle",
  block: "idle",
  meleeAttack: "idle",
  attack: "idle",
  preAttack: "idle",
  walk: "walk",
  run: "run",
  jumping: "jump",
  inJump: "jump",
  jumpAttack: "jump",
  landing: "jump",
  invoking: "invoking",
  dig: "dig",
  entering: "entering",
  entered: "entered",
  special: "special",
  smell: "smell",
  yelling: "yelling",
};

/** Alfas com pasta `alfa/` desenhada. Os demais usam a arte da forma comum. */
const NPCS_WITH_ALFA_ART: ReadonlySet<string> = new Set(["hungryDog"]);

export function hasAlfaArt(npcType: string): boolean {
  return NPCS_WITH_ALFA_ART.has(npcType);
}

const JHOWSIMAR_BATTLE_SPRITES: ReadonlySet<string> = new Set([
  "walk",
  "meleeAttack",
  "get",
  "throw",
]);

export function getSpritePath(
  npcType: string,
  state: string,
  npcPhase: number = 1,
  isAlfa: boolean = false,
): string {
  if (isAlfa && hasAlfaArt(npcType)) {
    const sprite = ALFA_SPRITE_STATES[state] ?? "idle";
    return npcPath(`/${npcType}/alfa/${sprite}.webp`);
  }

  // `jhowsimar/default.webp` é o sprite de exploração dele sentado na mesa da
  // cantina e não existe `idle.webp`; sem isto, todo estado sem arte própria
  // (idle no preparo do golpe, guarda, block) caía no fallback `default.webp`.
  if (npcType === "jhowsimar") {
    const battleState = JHOWSIMAR_BATTLE_SPRITES.has(state) ? state : "walk";
    return npcPath(`/jhowsimar/${battleState}.webp`);
  }

  if (npcType === "deise") {
    if (npcPhase === 2) {
      // A transição de fase (usePhaseTransition) força o estado "pitch", mas
      // a Deise não tem `phase2/pitch.webp` → resolvia para 404 e ela ficava
      // invisível por um instante. Cai em idle.webp (sprite `pitch` inexistente).
      const phase2State = state === "pitch" ? "idle" : state;
      return npcPath(`/deise/phase2/${phase2State}.webp`);
    }
    return npcPath(`/deise/${state}.webp`);
  }

  if (npcType === "slimita") {
    if (npcPhase === 2) {
      // O estado "pitch" (transição de fase) não tem sprite → cai em idle.webp.
      const phase2State = state === "pitch" ? "idle" : state;
      if (phase2State === "jumping") {
        return npcPath("/slimita/phase2/air.webp");
      }
      return npcPath(`/slimita/phase2/${phase2State}.webp`);
    }
    return npcPath(`/slimita/${state}.webp`);
  }

  if (npcType === "hungryKing" && npcPhase === 2 && state === "pitch") {
    return npcPath("/hungryKing/invoking.webp");
  }

  if (npcType === "maurao") {
    if (npcPhase === 2) {
      // O estado "pitch" (transição de fase) não tem sprite → cai em idle.webp.
      const phase2State = state === "pitch" ? "idle" : state;
      return npcPath(`/maurao/phase2/${phase2State}.webp`);
    }
    return npcPath(`/maurao/${state}.webp`);
  }

  if (npcType === "trueVandinha") {
    if (npcPhase === 2) {
      const phase2State = state === "pitch" ? "idle" : state;
      return npcPath(`/trueVandinha/phase2/${phase2State}.webp`);
    }
    return npcPath(`/trueVandinha/${state}.webp`);
  }

  if (npcType === "evilMorty") {
    const phaseState = state === "pitch" ? "idle" : state;
    return npcPath(`/evilMorty/phase${npcPhase}/${phaseState}.webp`);
  }

  // Maria Maria, a fusão das duas irmãs, é outro corpo.
  if (npcType === "planetarySisters" && npcPhase === 2) {
    const phase2State = state === "pitch" ? "idle" : state;
    return npcPath(`/planetarySisters/phase2/${phase2State}.webp`);
  }

  return npcPath(`/${npcType}/${state}.webp`);
}

export function getBossSizeMultiplier(
  npcType: string,
  npcPhase: number = 1,
  isAlfa: boolean = false,
): number {
  const config = bossScales[npcType];
  let base = config
    ? npcPhase === 2
      ? config.phase2
      : config.base
    : 1.4 / 1.5;
  if (isAlfa) base *= 1.5;
  return base;
}

export function getNpcSpriteYOffset(npcType: string): number {
  return npcSpriteYOffset[npcType] ?? 0;
}
