import type { MarshadowBattleForm } from "@/utils/paths";
import { playerAbilityBackgroundPath, playerPath } from "@/utils/paths";
import { AbilityOverlay } from "@/components/Game/Battle/Effects/Ability/AbilityOverlay";

type Props = {
  active: boolean;
  character: string | null;
  /** Habilidade com background próprio (ex: "atomic" → habilities/atomic/background.webp). */
  ability?: string | null;
  /**
   * Forma do personagem no momento do intro. Só importa quando há `ability`:
   * habilidades da Forma Vastolord (o laser) têm sprites em `vastolordForm/`.
   */
  form?: MarshadowBattleForm | null;
  /** Arquivo de background alternativo dentro da pasta da habilidade (padrão: `background.webp`). */
  backgroundFile?: string | null;
  /** Pausa da batalha (menu aberto): congela a animação CSS no lugar. */
  paused?: boolean;
  /** Nome da habilidade exibido acima da imagem (opcional). */
};

export function SpecialIntro({
  active,
  character,
  ability = null,
  form,
  backgroundFile,
  paused = false,
}: Props) {
  if (!active || !character) return null;

  const backgroundSrc =
    character === "drika" && backgroundFile === "backgroundOfReforcedEnergy.webp"
      ? playerPath("/drika/inFight/backgroundOfReforcedEnergy.webp")
      : ability
        ? playerAbilityBackgroundPath(
            character,
            ability,
            form ?? undefined,
            backgroundFile ?? undefined,
          )
        : playerPath(`/${character}/specialBackground.webp`);

  return (
    <AbilityOverlay
      key={backgroundSrc}
      active={active}
      src={backgroundSrc}
      paused={paused}
    />
  );
}
