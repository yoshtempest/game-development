import { playerAbilityPath, resolveDivergentFistSprite } from "@/utils/paths";

/**
 * Sprites do Modo Tóxico que já falharam ao carregar nesta sessão.
 *
 * A arte de `babidi/inFight/toxicForm/` ainda não existe para todo estado:
 * lembrar a falha evita um 404 (e um frame de imagem quebrada) a cada troca
 * de estado — depois da primeira falha o estado vai direto para o sprite
 * normal com o tint verde de placeholder. É por sessão de propósito: a arte
 * adicionada depois aparece no próximo reload, sem precisar de flag.
 */
export const MISSING_TOXIC_SPRITES = new Set<string>();

/**
 * Sprites do Punho Divergente que já deram 404 nesta sessão. A pasta do
 * natsuki não cobre todo estado (não tem `jump.webp`, por exemplo), e um arquivo
 * removido depois do mapeamento não pode piscar a imagem quebrada a cada frame.
 * Guardar a falha evita repetir o 404; o fallback é o sprite normal do estado.
 */
export const MISSING_DIVERGENT_FIST_SPRITES = new Set<string>();

/**
 * Sprites de postura do combo básico que já deram 404. Os assets `attackN.webp`
 * ainda não existem para a maioria dos personagens (issue #380); sem este
 * cache cada golpe tentaria o arquivo de novo e piscaria a imagem quebrada
 * antes do fallback. É global ao módulo porque a ausência do arquivo não muda
 * durante a sessão.
 */
export const missingComboSprites = new Set<string>();

/**
 * Estados do básico que continuam usando `divergentFist/` depois que o golpe
 * conectou. O dano sendo aplicado no próprio press (e não no fim da animação)
 * faz `divergentFistActive` cair antes do `punch.webp` aparecer; sem esta trava a
 * sequência `prePunch` → `punch` seria interrompida pelo sprite normal.
 */
export const DIVERGENT_FIST_ATTACK_STATES: ReadonlySet<PlayerState> = new Set([
  "preAttack",
  "attack",
  "punch",
  "crit",
  "preKick",
  "kick",
  "blockAttack",
  "fallingAttack",
]);

/**
 * Caminho esperado do sprite do Modo Tóxico: a mesma árvore de `inFight/`
 * (`withGun/`, `withMissile/`, `landing.webp`…) espelhada sob
 * `inFight/toxicForm/`, para a arte nova entrar sem mudar código.
 */
export function toBabidiToxicSprite(src: string): string | null {
  const marker = "/babidi/inFight/";
  if (!src.includes(marker)) return null;
  return src.replace(marker, `${marker}toxicForm/`);
}

/** Arquivo de `machineGama/` correspondente ao estado resolvido do Babidi. */
export function resolveBabidiMachineGamaSprite(
  resolvedState: PlayerState,
): string {
  const file =
    resolvedState === "idleCrounched"
      ? "idleCrounched.webp"
      : resolvedState === "walkCrounched"
        ? "walkCrounched.webp"
        : resolvedState === "walk"
          ? "walk.webp"
          : resolvedState === "run" || resolvedState === "preRun"
            ? "run.webp"
            : // Não há arte de `preJump` na pasta: o pulo inteiro usa `jump`.
              resolvedState === "preJump" || resolvedState === "jump"
              ? "jump.webp"
              : resolvedState === "falling"
                ? "falling.webp"
                : resolvedState === "preAttack"
                  ? "preAttack.webp"
                  : resolvedState === "attack" ||
                      resolvedState === "ability" ||
                      resolvedState === "preAbility"
                    ? "attack.webp"
                    : "idle.webp";
  return playerAbilityPath("babidi", "domainExpansion", `machineGama/${file}`);
}

/** Sprites de batalha da Yra que já deram 404 nesta sessão. */
export const MISSING_YRA_SPRITES = new Set<string>();

/** Estado seguro de fallback para erros de sprite (pré-estados viram o alvo). */
export function getBattleFallbackState(
  resolvedState: PlayerState,
): "run" | "jump" | null {
  if (resolvedState === "preRun") return "run";
  if (resolvedState === "preJump") return "jump";
  return null;
}

type BaseSpriteParams = {
  character: CharacterId;
  resolvedState: PlayerState;
  plainSrc: string;
  usableComboSrc: string | null;
  babidiMachineGamaControl: boolean;
  babidiToxicForm: boolean;
  divergentSpritesActive: boolean;
  outroExpression: "victory" | "defeat" | null;
};

type BaseSpriteResult = {
  baseSrc: string;
  toxicCandidate: string | null;
  toxicPlaceholder: boolean;
  divergentCandidate: string | null;
};

/**
 * Resolve o sprite base considerando combo básico, `machineGama`, Modo Tóxico
 * e Punho Divergente (com os caches de 404 por sessão).
 */
export function resolveBattleBaseSprite({
  character,
  resolvedState,
  plainSrc,
  usableComboSrc,
  babidiMachineGamaControl,
  babidiToxicForm,
  divergentSpritesActive,
  outroExpression,
}: BaseSpriteParams): BaseSpriteResult {
  let baseSrc = usableComboSrc ?? plainSrc;

  if (character === "babidi" && babidiMachineGamaControl) {
    baseSrc = resolveBabidiMachineGamaSprite(resolvedState);
  }

  const toxicRequested =
    character === "babidi" && babidiToxicForm && !babidiMachineGamaControl;
  const toxicCandidate = toxicRequested ? toBabidiToxicSprite(baseSrc) : null;
  const toxicPlaceholder =
    toxicRequested &&
    (toxicCandidate === null || MISSING_TOXIC_SPRITES.has(toxicCandidate));
  if (toxicCandidate !== null && !toxicPlaceholder) {
    baseSrc = toxicCandidate;
  }

  // Punho Divergente: a pasta própria só é usada nos estados que têm arte.
  // Sem sprite mapeado (jump/falling/blocked…), `plainSrc` já é o fallback
  // normal da pasta do estado.
  const requestedDivergentSprite =
    character === "natsuki" && divergentSpritesActive && !outroExpression
      ? resolveDivergentFistSprite(resolvedState)
      : null;
  const divergentCandidate =
    requestedDivergentSprite !== null &&
    !MISSING_DIVERGENT_FIST_SPRITES.has(requestedDivergentSprite)
      ? requestedDivergentSprite
      : null;
  if (divergentCandidate !== null) {
    baseSrc = divergentCandidate;
  }

  return { baseSrc, toxicCandidate, toxicPlaceholder, divergentCandidate };
}
