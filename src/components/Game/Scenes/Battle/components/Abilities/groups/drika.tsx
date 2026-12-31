import type { DrikaSoulAbilityId } from "@/hooks/battle/player/characters/drika/useDrikaAbilities";
import type { AbilityGroupProps } from "./types";

type SoulButtonConfig = {
  id: DrikaSoulAbilityId;
  label: string;
  visible: boolean;
};

/** Botões da Drika: Sigilo (troca de arma) + habilidades por arma/almas (#921-#926). */
export function DrikaGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const { player, openSigilo, drikaArm, drikaAbilities } = scene;
  if (player.character !== "drika") return null;

  const soulButtons: SoulButtonConfig[] = [
    {
      id: "throwScythe",
      label: "Foice",
      visible: drikaArm === "withScythe" && !isLocked("throwScythe"),
    },
    {
      id: "divineBullet",
      label: "Bala Divina",
      visible: drikaArm === "withPistol" && !isLocked("divineBullet"),
    },
    {
      id: "swordsPrison",
      label: "Prisão",
      visible: drikaArm === "withPistol" && !isLocked("swordsPrison"),
    },
    {
      id: "bloodBurst",
      label: `Sangue (${drikaAbilities.visuals.bloodPools.length})`,
      visible:
        drikaAbilities.visuals.bloodPools.length > 0 && !isLocked("bloodBurst"),
    },
  ];

  const showSigilo = !isLocked("sigilo");
  if (showSigilo) {
    abilitySlotsRef.current.push({
      click: () => openSigilo?.(),
      disabled: controlsDisabled,
      hold: false,
      abilityId: "sigilo",
    });
  }

  for (const btn of soulButtons) {
    if (!btn.visible) continue;
    const usable = !controlsDisabled && drikaAbilities.canUse(btn.id);
    abilitySlotsRef.current.push({
      press: () => drikaAbilities.beginCharge(btn.id),
      release: () => drikaAbilities.releaseCharge(btn.id),
      disabled: !usable,
      hold: true,
      abilityId: btn.id,
    });
  }

  return (
    <>
      {showSigilo && (
        <button
          type="button"
          className="abilityButton"
          disabled={controlsDisabled}
          onClick={() => openSigilo?.()}
        >
          Sigilo
        </button>
      )}
      {soulButtons.map((btn) => {
        if (!btn.visible) return null;
        const usable = !controlsDisabled && drikaAbilities.canUse(btn.id);
        const isCharging = drikaAbilities.chargingAbility === btn.id;
        return (
          <button
            key={btn.id}
            type="button"
            className="abilityButton"
            disabled={!usable && !isCharging}
            onPointerDown={() => drikaAbilities.beginCharge(btn.id)}
            onPointerUp={() => drikaAbilities.releaseCharge(btn.id)}
            onPointerCancel={() => drikaAbilities.cancelCharge()}
          >
            {isCharging
              ? `${btn.label} (${drikaAbilities.chargingSouls}★)`
              : btn.label}
          </button>
        );
      })}
    </>
  );
}
