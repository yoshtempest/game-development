import { clampX } from "@/gameRules/movement/clampX";
import {
  getTsunamiFreezeMs,
  getTsunamiPushX,
} from "@/gameRules/battle/petSkill/leviathan/tsunami";
import type { PetSkillDefinition } from "@/data/characters/pets/petSkills/types";
import type { PetSkillRunDeps } from "@/gameRules/battle/petSkill/types";
import { getPetBaseDamage } from "@/data/characters/pets/petProgress";

import type { DamageArmor } from "@/utils/types/battle/damageKind";
import { calcPetDamage } from "@/gameRules/battle/petSkill/calcPetDamage";

type TsunamiEffect = Extract<
  PetSkillDefinition["skillEffect"],
  { kind: "tsunami" }
>;

/**
 * Tsunami do Leviathan (issue #179): acerta o NPC principal e todo summon
 * inimigo vivo de uma vez. Para cada alvo, na ordem: empurra para longe do
 * player (clamp na arena), aplica o dano pelo funil do pet (`calcPetDamage`,
 * armadura do próprio alvo antes do elemento) e rola o congelamento, cuja
 * duração cai com a vida máxima do alvo (`getTsunamiFreezeMs`).
 *
 * O congelamento do NPC principal é o mesmo `freeze` do encantamento de arma
 * (`npcEnchantUntilRef` + `npcStaggerRef`); summon não tem stagger, então o
 * congelamento dele é a raiz (`rootedSummonsUntilRef`), que já para a IA.
 */
export function runTsunami(
  def: PetSkillDefinition,
  effect: TsunamiEffect,
  deps: PetSkillRunDeps,
): void {
  const {
    petLevel,
    petStars,
    npcType,
    playerX,
    battle,
    spawnDamageRef,
    npc,
    summons,
    setSummons,
    rootedSummonsUntilRef,
    npcEnchantUntilRef,
    npcStaggerRef,
  } = deps;
  const baseDamage = getPetBaseDamage(petLevel, petStars);
  const now = Date.now();

  // A onda nasce no jogador e varre para o lado do inimigo mais próximo que
  // ainda está de pé. Emitir antes do dano garante que o visual apareça mesmo
  // quando o golpe mata o alvo (o evento é só apresentação).
  const liveSummon = summons.find((s) => !s.isDying && s.hp > 0);
  const anchorX = battle.npcHP > 0 ? npc.x : (liveSummon?.x ?? playerX);
  const dir: 1 | -1 = anchorX >= playerX ? 1 : -1;
  if (battle.npcHP > 0 || liveSummon) {
    deps.onVisual?.({ kind: "tsunami", fromX: playerX, dir });
  }

  if (battle.npcHP > 0) {
    const dmg = calcPetDamage({
      baseDamage,
      multiplier: effect.multiplier,
      damageType: effect.damageType,
      armor: battle.npcArmor,
      petNpcType: def.npcType,
      targetNpcType: npcType,
    });
    const pushedX = clampX(
      getTsunamiPushX(npc.x, playerX, effect.pushDistance),
    );
    npc.updateNpc({ x: pushedX });
    battle.setNpcHP((hp) => Math.max(0, hp - dmg));
    spawnDamageRef.current?.(dmg, pushedX, npc.y, "pet");

    if (Math.random() < effect.freezeChance) {
      const until = now + getTsunamiFreezeMs(battle.npcMaxHp);
      npcEnchantUntilRef.current.freeze = Math.max(
        npcEnchantUntilRef.current.freeze,
        until,
      );
      npcStaggerRef.current = Math.max(npcStaggerRef.current, until);
      spawnDamageRef.current?.(0, pushedX, npc.y, "freeze");
    }
  }

  const hits: { id: string; dmg: number; x: number; frozenMs: number }[] = [];
  for (const s of summons) {
    if (s.isDying || s.hp <= 0) continue;
    const dmg = calcPetDamage({
      baseDamage,
      multiplier: effect.multiplier,
      damageType: effect.damageType,
      armor: s.armor as DamageArmor,
      petNpcType: def.npcType,
      targetNpcType: s.npcType,
    });
    const frozenMs =
      Math.random() < effect.freezeChance ? getTsunamiFreezeMs(s.maxHp) : 0;
    const x = clampX(getTsunamiPushX(s.x, playerX, effect.pushDistance));
    hits.push({ id: s.id, dmg, x, frozenMs });
    spawnDamageRef.current?.(dmg, x, s.y, "pet");
    if (frozenMs > 0) spawnDamageRef.current?.(0, x, s.y, "freeze");
  }
  if (hits.length === 0) return;

  const nextRooted = { ...rootedSummonsUntilRef.current };
  for (const hit of hits) {
    if (hit.frozenMs <= 0) continue;
    nextRooted[hit.id] = Math.max(nextRooted[hit.id] ?? 0, now + hit.frozenMs);
  }
  rootedSummonsUntilRef.current = nextRooted;

  const byId = new Map(hits.map((hit) => [hit.id, hit]));
  setSummons((prev) =>
    prev.map((s) => {
      const hit = byId.get(s.id);
      return hit ? { ...s, x: hit.x, hp: Math.max(0, s.hp - hit.dmg) } : s;
    }),
  );
}