import { PET_STAR_MULTIPLIER } from "@/data/characters/pets/petProgress";
import { ONE_THOUSAND_MS } from "@/data/ms";
import type { PetSkillDefinition } from "@/data/characters/pets/petSkills";
import type { PetSkillRunDeps } from "@/gameRules/battle/petSkill/types";
import { runRaparigaCat } from "@/gameRules/battle/petSkill/runRaparigaCat";

/** Quanto o hungryKing fica em `invoking` antes do caixão abrir. */
const HUNGRY_KING_INVOKE_MS = ONE_THOUSAND_MS;

type SupportEffect = Extract<
  PetSkillDefinition["skillEffect"],
  { kind: "blindTornado" | "summon" | "summonCat" | "shield" | "heal" | "healPercent" }
>;

/** Efeitos de suporte: cegueira, invocação, escudo e cura. */
export function runSupportEffect(
  def: PetSkillDefinition,
  effect: SupportEffect,
  deps: PetSkillRunDeps,
): void {
  const {
    petStars,
    affinityMultiplier,
    playerLevel,
    playerX,
    playerY,
    groundY,
    battle,
    spawnDamageRef,
    npc,
    summonAlly,
    triggerPetInvoke,
    beginCoffinSequence,
    summons,
  } = deps;

  switch (effect.kind) {
    case "blindTornado": {
      const now = Date.now();
      const blind = {
        until: now + effect.durationMs,
        missChance: effect.missChance,
      };
      if (battle.npcHP > 0) {
        deps.npcPetBlindRef.current = blind;
        spawnDamageRef.current?.(0, npc.x, npc.y, "blind");
      }
      const next = { ...deps.summonsPetBlindRef.current };
      for (const s of summons) {
        if (s.isDying || s.hp <= 0) continue;
        next[s.id] = blind;
        spawnDamageRef.current?.(0, s.x, s.y, "blind");
      }
      deps.summonsPetBlindRef.current = next;
      deps.onVisual?.({
        kind: "tornado",
        fromX: playerX, dir: 1
      });
      break;
    }
    case "summon": {
      if (def.petId === "pet_hungryKing") {
        const starMultiplier =
          PET_STAR_MULTIPLIER ** (petStars - 1) * affinityMultiplier;
        triggerPetInvoke(HUNGRY_KING_INVOKE_MS);
        beginCoffinSequence(
          [playerX + 200],
          groundY,
          effect.npcType,
          (_npcType: string, x: number) =>
            summonAlly(effect.npcType, x, {
              level: playerLevel,
              statMultiplier: starMultiplier,
            }),
        );
      } else {
        summonAlly(effect.npcType, undefined, {
          statMultiplier: affinityMultiplier,
        });
      }
      break;
    }
    case "summonCat": {
      const catId = runRaparigaCat(def.npcType, deps);
      deps.onVisual?.({ kind: "cat", catId });
      break;
    }
    case "shield":
      battle.setPlayerShield((shield) => shield + effect.amount);
      break;
    case "heal": {
      const healAmount = Math.round(effect.amount * affinityMultiplier);
      battle.setPlayerHP((hp) => Math.min(battle.playerMaxHp, hp + healAmount));
      spawnDamageRef.current?.(healAmount, playerX, playerY - 40, "heal");
      break;
    }
    case "healPercent": {
      const pct = effect.perStar[petStars - 1] ?? effect.perStar[0] ?? 0;
      const heal = Math.round(
        ((battle.playerMaxHp * pct) / 100) * affinityMultiplier,
      );
      battle.setPlayerHP((hp) => Math.min(battle.playerMaxHp, hp + heal));
      spawnDamageRef.current?.(heal, playerX, playerY - 40, "heal");
      break;
    }
  }
}
