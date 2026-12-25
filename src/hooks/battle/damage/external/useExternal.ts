import type { Props } from "./types";
import { useCallback } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { PARRY_TEXT, type ParryGrade } from "@/gameRules/battle/parry";
import { readParry } from "@/hooks/battle/npc/readParry";
import { capHitDamage } from "@/gameRules/battle/damage/hitCap";
import { combatService } from "@/services/combat";
import { getShieldSide } from "@/gameRules/battle/characters/babidi/babidiShield";
import type { DamageKind } from "@/utils/types/battle/damageKind";

export function useExternalDamage({
  playerX,
  playerY,
  player,
  totalArmor,
  blockGauge,
  playerShield,
  playerHP,
  playerMaxHp,
  setPlayerHP,
  setPlayerShield,
  setBlockGauge,
  setPlayer,
  spawnDamageRef,
  onBlockRef,
  oneHitShieldRef,
  parryTapsRef,
  onParry,
  onDamageTaken,
  surviveLethalHitRef,
  lethalProtectionRef,
  machineGamaShieldRef,
  onMachineGamaHit,
  onMachineGamaBreak,
  absorbDamageRef,
}: Props) {
  const playerShieldRef = useLatestRef(playerShield);
  const playerHPRef = useLatestRef(playerHP);
  const onDamageTakenRef = useLatestRef(onDamageTaken);

  const damagePlayerHp = useCallback(
    (rawDamage: number, options?: { uncapped?: boolean }): boolean => {
      const damage = options?.uncapped
        ? rawDamage
        : capHitDamage(rawDamage, playerMaxHp);
      // A passiva que salvou o jogador mantém a invulnerabilidade até o fim da
      // própria coreografia. O gatilho é ligado por quem chamou o
      // `surviveLethalHitRef`; sem isso, o próximo pacote de dano do combo PvP
      // encontrava a vida em 1 e vencia o round no meio da passiva.
      if (lethalProtectionRef?.current) return false;
      if (absorbDamageRef?.current(damage)) return false;
      onDamageTakenRef.current?.();
      const shield = machineGamaShieldRef?.current ?? 0;
      if (shield > 0) {
        const newShield = Math.max(0, shield - damage);
        if (machineGamaShieldRef) machineGamaShieldRef.current = newShield;
        onMachineGamaHit?.(newShield);
        if (newShield <= 0) {
          onMachineGamaBreak?.();
        }
        return false;
      }
      if (oneHitShieldRef?.current) {
        oneHitShieldRef.current = false;
        spawnDamageRef.current?.(0, playerX, playerY - 40, "blocked");
        return false;
      }
      const playerShieldVal = playerShieldRef.current;
      if (playerShieldVal >= damage) {
        setPlayerShield((s) => s - damage);
        return false;
      }
      setPlayerShield(0);
      const remaining = damage - playerShieldVal;
      if (
        playerHPRef.current - remaining <= 0 &&
        surviveLethalHitRef?.current?.()
      ) {
        // A passiva abriu a coreografia: liga a proteção antes do próximo
        // pacote. Sem isso a vida ficaria em 1 e o golpe seguinte do mesmo
        // combo encerraria a luta no meio da passiva.
        if (lethalProtectionRef) lethalProtectionRef.current = true;
        setPlayerHP(1);
        return true;
      }
      // Espelha a vida no ref já neste tick: vários pacotes do mesmo combo
      // podem chegar antes do próximo render e, com o ref antigo, o segundo
      // pulava a checagem de golpe letal e zerava a vida sem a passiva.
      playerHPRef.current = Math.max(0, playerHPRef.current - remaining);
      setPlayerHP((hp) => Math.max(0, hp - remaining));
      return false;
    },
    [
      setPlayerHP,
      setPlayerShield,
      playerShieldRef,
      playerHPRef,
      oneHitShieldRef,
      spawnDamageRef,
      playerX,
      playerY,
      onDamageTakenRef,
      surviveLethalHitRef,
      lethalProtectionRef,
      machineGamaShieldRef,
      onMachineGamaHit,
      onMachineGamaBreak,
      absorbDamageRef,
      playerMaxHp,
    ],
  );

  /**
   * Dano vindo de fora do NPC principal (summons inimigos). Reduz pela coluna
   * de armadura que a natureza do golpe dictate — pela MESMA função que o melee
   * do NPC usa, que era a diferença entre os dois caminhos. Devolve o parry,
   * para que quem bateu saiba que deve ficar travado.
   */
  const damagePlayer = useCallback(
    (
      damage: number,
      damageKind: DamageKind = "physical",
      attackerX?: number,
    ): ParryGrade | null => {
      if (lethalProtectionRef?.current) return null;
      // Dano verdadeiro é o do duelo, que já chega com a conta fechada.
      const uncapped = damageKind === "true";
      const cap = (value: number) =>
        uncapped ? value : capHitDamage(value, playerMaxHp);

      const shieldSide =
        attackerX === undefined ? undefined : getShieldSide(attackerX, playerX);

      // Só o duelo manda dano verdadeiro.
      const parry = readParry({
        taps: parryTapsRef?.current,
        playerX,
        attackerX,
        isPvp: uncapped,
      });
      if (parry) {
        onParry?.(parry, attackerX);
        onBlockRef?.current?.(shieldSide);
        spawnDamageRef.current?.(0, playerX, playerY - 40, PARRY_TEXT[parry]);
        return parry;
      }

      // O block consome o golpe **bruto**, como já fazia antes da divisão da
      // armadura: o medidor não sabe de coluna, então a redução acontece
      // depois que o block decide o que sobra (igual ao melee do NPC).
      if (player.state === "blocked") {
        onBlockRef?.current?.(shieldSide);
        if (blockGauge > 0) {
          if (damage <= blockGauge) {
            setBlockGauge((g) => Math.max(0, g - damage));
            spawnDamageRef.current?.(0, playerX, playerY - 40, "blocked");
            return null;
          }
          const remaining = cap(damage - blockGauge);
          setBlockGauge(0);
          const survived = damagePlayerHp(remaining, { uncapped });
          if (!survived) {
            setPlayer((p) => ({ ...p, state: "stun" }));
          }
          spawnDamageRef.current?.(remaining, playerX, playerY, "summon");
          return null;
        }

        const halved = cap(Math.max(1, Math.round(damage / 2)));
        damagePlayerHp(halved, { uncapped });
        spawnDamageRef.current?.(halved, playerX, playerY, "summon");
        return null;
      }

      const reduced = cap(
        combatService.applyArmor(damage, damageKind, totalArmor),
      );
      damagePlayerHp(reduced, { uncapped });
      spawnDamageRef.current?.(reduced, playerX, playerY, "summon");
      return null;
    },
    [
      player.state,
      blockGauge,
      playerX,
      playerY,
      totalArmor,
      setBlockGauge,
      setPlayer,
      damagePlayerHp,
      playerMaxHp,
      spawnDamageRef,
      onBlockRef,
      onParry,
      parryTapsRef,
      lethalProtectionRef,
    ],
  );

  return { damagePlayerHp, damagePlayer };
}
