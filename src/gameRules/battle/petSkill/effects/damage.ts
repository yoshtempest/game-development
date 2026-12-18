import { PET_STAR_MULTIPLIER } from "@/data/characters/pets/petProgress";
import { getPetBaseDamage } from "@/data/characters/pets/petProgress";
import { NO_ARMOR } from "@/gameRules/battle/damage/armor";
import type { PetSkillDefinition } from "@/data/characters/pets/petSkills";
import type { DamageArmor } from "@/utils/types/battle/damageKind";
import type { PetSkillRunDeps } from "@/gameRules/battle/petSkill/types";
import { calcPetDamage } from "@/gameRules/battle/petSkill/calcPetDamage";

/** Dano por tick quando o efeito de sangramento não declara um valor próprio. */
const BASE_BLEED_TICK_DAMAGE = 2;

type DamageEffect = Extract<PetSkillDefinition["skillEffect"], { kind: "damage" | "jumpAttack" | "teleportBite" }>;

/** Efeitos que reduzem HP: básico, golpe aéreo e mordida com teleporte. */
export function runDamageEffect(
  def: PetSkillDefinition,
  effect: DamageEffect,
  deps: PetSkillRunDeps,
): void {
  const {
    petLevel,
    petStars,
    affinityMultiplier,
    npcType,
    battle,
    spawnDamageRef,
    npc,
    triggerJumpAttack,
    triggerTeleportBite,
    applyNpcBleed,
    summons,
    setSummons,
    summonsBleedUntilRef,
    npcRootedUntilRef,
    rootedSummonsUntilRef,
    rootDurationMs,
  } = deps;

  const baseDamage = getPetBaseDamage(petLevel, petStars) * affinityMultiplier;
  const dmg = calcPetDamage({
    baseDamage,
    multiplier: effect.multiplier,
    damageType: effect.damageType,
    armor: battle.npcArmor,
    petNpcType: def.npcType,
    targetNpcType: npcType,
  });

  if (effect.kind === "damage") {
    battle.setNpcHP((hp) => Math.max(0, hp - dmg));
    spawnDamageRef.current?.(dmg, npc.x, npc.y, "pet");
    return;
  }

  if (effect.kind === "jumpAttack") {
    triggerJumpAttack(npc.y, () => {
      battle.setNpcHP((hp) => Math.max(0, hp - dmg));
      spawnDamageRef.current?.(dmg, npc.x, npc.y, "pet");
    });
    return;
  }

  // teleportBite: escolhe o alvo com mais HP entre NPC principal e summons.
  const enemies: {
    id: string;
    npcType: string;
    x: number;
    y: number;
    maxHp: number;
  }[] = [];
  if (battle.npcHP > 0) {
    enemies.push({
      id: "main",
      npcType,
      x: npc.x,
      y: npc.y,
      maxHp: battle.npcMaxHp,
    });
  }
  for (const s of summons) {
    if (s.isDying || s.hp <= 0) continue;
    enemies.push({
      id: s.id,
      npcType: s.npcType,
      x: s.x,
      y: s.y,
      maxHp: s.maxHp,
    });
  }
  if (enemies.length === 0) return;

  const target = enemies.reduce((best, e) =>
    e.maxHp > best.maxHp ? e : best,
  );

  // O alvo pode ser um summon: a armadura é a resolvida no spawn.
  const targetArmor = (
    target.id === "main"
      ? battle.npcArmor
      : (summons.find((s) => s.id === target.id)?.armor ?? NO_ARMOR)
  ) as DamageArmor;

  const targetDmg = calcPetDamage({
    baseDamage,
    multiplier: effect.multiplier,
    damageType: effect.damageType,
    armor: targetArmor,
    petNpcType: def.npcType,
    targetNpcType: target.npcType,
  });

  const bleedTickDamage = effect.bleedTickDamage ?? BASE_BLEED_TICK_DAMAGE;
  const bleedTick = Math.max(
    1,
    Math.round(bleedTickDamage * PET_STAR_MULTIPLIER ** (petStars - 1)),
  );

  triggerTeleportBite(target.x, target.y, () => {
    if (target.id === "main") {
      battle.setNpcHP((hp) => Math.max(0, hp - targetDmg));
      applyNpcBleed(effect.bleedMs, bleedTick);
      npcRootedUntilRef.current = Date.now() + rootDurationMs;
      spawnDamageRef.current?.(targetDmg, target.x, target.y, "pet");
      return;
    }
    setSummons((prev) =>
      prev.map((s) =>
        s.id === target.id
          ? {
              ...s,
              hp: Math.max(0, s.hp - targetDmg),
              bleedTickDamage: Math.max(s.bleedTickDamage ?? 0, bleedTick),
            }
          : s,
      ),
    );
    summonsBleedUntilRef.current = {
      ...summonsBleedUntilRef.current,
      [target.id]: Math.max(
        summonsBleedUntilRef.current[target.id] ?? 0,
        Date.now() + effect.bleedMs,
      ),
    };
    rootedSummonsUntilRef.current = {
      ...rootedSummonsUntilRef.current,
      [target.id]: Math.max(
        rootedSummonsUntilRef.current[target.id] ?? 0,
        Date.now() + rootDurationMs,
      ),
    };
    spawnDamageRef.current?.(targetDmg, target.x, target.y, "pet");
  });
}
