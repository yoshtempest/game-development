import styles from "./styles.module.css";
import { AbilityButton } from "@/components/Game/Battle/Buttons/AbilityButton";

type Props = {
  ready: boolean;
  remaining: number;
  cooldownMs: number;
  /** Nome da habilidade exibido sobre a arte quando ela está pronta. */
  skillName?: string;
  imageUrl?: string;
  disabled?: boolean;
  onClick: () => void;
};

/**
 * Botão de habilidade de pet (genérico).
 * type="standard" com customClasses para skillName.
 */
const petSkillClasses: CustomAbilityClasses = {
  button: styles.button,
  ready: styles.ready,
  cooldown: styles.cooldown,
  skillName: styles.skillName,
};

export function PetSkillButton({
  ready,
  remaining,
  skillName,
  imageUrl,
  disabled = false,
  onClick,
}: Props) {
  return (
    <AbilityButton
      type="standard"
      customClasses={petSkillClasses}
      ready={ready}
      remaining={remaining}
      disabled={disabled}
      onClick={onClick}
      style={{
        backgroundImage: imageUrl ? `url("${imageUrl}")` : undefined,
        backgroundSize: imageUrl ? "cover" : undefined,
        backgroundPosition: imageUrl ? "center" : undefined,
      }}
      renderExtra={{
        beforeLabel: (
          <span className={styles.skillName}>
            {remaining > 0 ? "" : (skillName ?? "")}
          </span>
        ),
      }}
    />
  );
}
