import { YraSealButton } from "@/components/Game/Battle/Buttons/Yra/Seal";
import { getActiveAbility } from "@/data/characters/abilities";
import type { YraSpellId } from "@/data/characters/yra/seals";
import {
  yraClonePath,
  yraSkillPath,
  yraStampPath,
} from "@/utils/paths/characters/yra/yraSkillPath";
import type { AbilityGroupProps } from "./types";

/** O botão mostra o que o selo faz: as poses dos selos são quase iguais. */
const SPELL_IMAGES: Record<YraSpellId, string> = {
  yraBlades: yraSkillPath("diagonalBlade"),
  yraHydroPump: yraSkillPath("hydroPump"),
  yraCage: yraSkillPath("cage"),
  yraPortal: yraSkillPath("portal"),
  yraVortex: yraSkillPath("vortex"),
  yraClone: yraClonePath("idle"),
};

/** Botões da Yra: "Preparar" e, com os selos abertos, as opções deles. */
export function YraGroup({
  scene,
  abilitySlotsRef,
  controlsDisabled,
  isLocked,
}: AbilityGroupProps) {
  const { player, yraSeals } = scene;
  if (player.character !== "yra" || isLocked("yraSeals")) return null;

  const { menu, usable, toggle, options, pick } = yraSeals;

  abilitySlotsRef.current.push({
    click: toggle,
    disabled: controlsDisabled || !usable,
    hold: false,
    abilityId: "yraSeals",
  });
  for (const { option, remaining, usable: ready, reason } of options) {
    abilitySlotsRef.current.push({
      click: () => pick(option),
      disabled: controlsDisabled || !ready,
      hold: false,
      abilityId: option.spell ?? undefined,
      label: option.spell ? undefined : option.label,
      remaining,
      reason,
    });
  }

  return (
    <>
      <YraSealButton
        label={menu ? "Fechar" : "Preparar"}
        title={menu ? "Fechar os selos" : "Preparar os selos"}
        image={yraStampPath("preparing")}
        open={menu !== null}
        disabled={controlsDisabled || !usable}
        onClick={toggle}
      />
      {options.map(({ option, remaining, usable: ready }) => (
        <YraSealButton
          key={option.id}
          label={option.label}
          title={
            option.spell
              ? (getActiveAbility("yra", option.spell)?.name ?? option.label)
              : "Misturar: abre Portal, Vórtice e Clone de Sombra"
          }
          image={
            option.spell ? SPELL_IMAGES[option.spell] : yraStampPath("mix")
          }
          remaining={remaining}
          disabled={controlsDisabled || !ready}
          onClick={() => pick(option)}
        />
      ))}
    </>
  );
}
