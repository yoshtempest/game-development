import { useCallback, useEffect, useMemo } from "react";
import type { Dispatch, SetStateAction } from "react";

import type { SpawnDamageFn } from "@/utils/types/battle/spawnDamageFn";
import {
  PLAYER_BASIC_COOLDOWN,
  PLAYER_SPECIAL_COOLDOWN,
} from "@/data/cooldowns";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { resetCooldownRef } from "@/utils/battle/cooldown";
import { getProjectileCenter } from "@/gameRules/npc/projectile/projectileDamage";
import { shiftProjectileClock } from "@/gameRules/npc/projectile/shiftProjectileClock";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useMenuPause } from "@/hooks/battle/utilities/useMenuPause";
import { useMenuPauseShift } from "@/hooks/battle/utilities/useMenuPauseShift";
import { applyPlayerStrike } from "./apply/applyPlayerStrike";
import { handleGroundProjectile } from "./handle/handleGroundProjectile";
import { handleLinearProjectile } from "./handle/handleLinearProjectile";
import { handleCut } from "./handle/handleCut";
import { handleRain } from "./handle/handleRain";
import type {
  ProjectileHitDamageFn,
  ProjectileHitResolveOptions,
  ProjectileStrike,
} from "@/utils/types/battle/projectileHit";
import { getTime } from "@/gameRules/battle/time";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import { atLeastMinDamage } from "@/gameRules/battle/damage/minDamage";
import type { NewPlayerStatus } from "@/utils/types/battle/status";
import { clearGameInterval, setGameInterval } from "@/utils/gameTicker";
import { keepIfUnchanged } from "@/gameRules/battle/mergeTick";

export function useProjectile(
  projectiles: Projectile[],
  /** Valor mais novo da lista, já com o que outros ticks do passo gravaram. */
  projectilesRef: React.RefObject<Projectile[]>,
  setProjectiles: Dispatch<SetStateAction<Projectile[]>>,
  playerX: number,
  playerY: number,
  playerState: PlayerState,
  _playerDirection: Direction,
  _npcX: number,
  _npcY: number,
  onHit: (damageKind?: DamageKind, status?: NewPlayerStatus) => void,
  timeRef: React.RefObject<TimeEffect[]>,
  onPullPlayer?: (x: number) => void,
  onMiss?: (x: number) => void,
  onStick?: () => void,
  playerCharacter?: string,
  npcClass: NPCClass = "common",
  onBurstHit?: (pushDir: number) => void,
  playerProjectileRef?: React.RefObject<PlayerSpecialProjectile | null>,
  onProjectileDestroyed?: () => void,
  spawnDamageRef?: React.RefObject<SpawnDamageFn>,
  playerCooldownRef?: React.RefObject<boolean>,
  playerHitDamageRef?: React.RefObject<ProjectileHitDamageFn>,
  /** Guest do co-op não simula projétil: o líder é a autoridade. */
  enabled = true,
  /** Escudo encantado do babidi: devolve o projétil bloqueado (#314). */
  shieldReflectsRef?: React.RefObject<boolean>,
  onReflectedHit?: (damageKind?: DamageKind) => void,
) {
  const onReflectedHitRef = useLatestRef(onReflectedHit);
  const onHitRef = useLatestRef(onHit);
  const onPullPlayerRef = useLatestRef(onPullPlayer);
  const onMissRef = useLatestRef(onMiss);
  const onStickRef = useLatestRef(onStick);
  const onBurstHitRef = useLatestRef(onBurstHit);
  const onProjectileDestroyedRef = useLatestRef(onProjectileDestroyed);
  const playerXRef = useLatestRef(playerX);
  const playerYRef = useLatestRef(playerY);
  const playerStateRef = useLatestRef(playerState);
  const playerCharacterRef = useLatestRef(playerCharacter);
  const playerDirectionRef = useLatestRef(_playerDirection);
  const npcClassRef = useLatestRef(npcClass);
  const npcXRef = useLatestRef(_npcX);
  const npcYRef = useLatestRef(_npcY);

  // Menu aberto para os projéteis no ar; eles seguem do mesmo ponto no
  // fechamento. No guest (`enabled` false) quem conta o tempo é o líder.
  const { isMenuOpen } = useMenuPause();
  useMenuPauseShift(isMenuOpen, ({ pausedMs }) => {
    if (!enabled) return;
    setProjectiles((prev) =>
      prev.length === 0
        ? prev
        : prev.map((p) => shiftProjectileClock(p, pausedMs)),
    );
  });

  const destroy = useCallback(() => {
    onProjectileDestroyedRef.current?.();
  }, [onProjectileDestroyedRef]);

  // 1 instância de dano por golpe: `playerCooldown` é o mesmo token que o
  // `handlePlayerHit` consome ao acertar NPC/summon. Sem este claim o loop
  // de 20ms causaria dano a cada tick enquanto o estado é de golpe (hold do
  // srGuaxinim = dezenas de instâncias e projétil destruído na hora).
  const claimToken = useCallback(
    (state: PlayerState) => {
      if (playerCooldownRef?.current === false) return false;
      if (playerCooldownRef) {
        resetCooldownRef(
          ALL_PREDICATES.isAbilityStrike(state)
            ? PLAYER_SPECIAL_COOLDOWN
            : PLAYER_BASIC_COOLDOWN,
          playerCooldownRef,
        );
      }
      return true;
    },
    [playerCooldownRef],
  );

  const resolveHit = useCallback(
    (playerState: PlayerState, options?: ProjectileHitResolveOptions) =>
      playerHitDamageRef?.current?.(playerState, options) ?? null,
    [playerHitDamageRef],
  );

  const spawnDamage = useCallback(
    (damage: number, x: number, y: number, type: DamageType) => {
      spawnDamageRef?.current?.(damage, x, y, type);
    },
    [spawnDamageRef],
  );

  const strike = useMemo(
    () => ({ claimToken, resolveHit, spawnDamage }),
    [claimToken, resolveHit, spawnDamage],
  );

  /**
   * Golpe de área já disparado contra projéteis instanciados (explosão do
   * Killer Queen): aplica o dano real do special, mostra o damage number e
   * destroi o projétil quando o dano zera o HP.
   *
   * Não consome o token de cooldown: a explosão é UMA instância radial, já
   * paga pelo special ao abrir — o token existe para segurar o loop de 20ms,
   * não para limitar quantos alvos o mesmo golpe pode atingir.
   *
   * `options.strikeState` resolve o dano como se o jogador estivesse nesse
   * estado. A explosão do "I Am Atomic" precisa disso: no instante do boom o
   * jogador está em `finalizatingAtomic`, que não é estado de golpe de
   * habilidade, e o projétil levaria o dano do básico em vez do special que o
   * NPC leva. `options.damageKind` carrega a natureza da habilidade.
   */
  const strikeProjectiles = useCallback(
    (
      strikes: ProjectileStrike[],
      options?: { strikeState?: PlayerState; damageKind?: DamageKind },
    ) => {
      if (strikes.length === 0) return;
      const multiplierById = new Map(strikes.map((s) => [s.id, s.multiplier]));
      const state = options?.strikeState ?? playerStateRef.current;
      // Uma resolução para a explosão inteira: o valor base é o mesmo para
      // todos os projéteis atingidos (o crítico é sorteado uma vez).
      const base = resolveHit(state, {
        bypassCharge: true,
        damageKind: options?.damageKind,
      });
      if (!base || base.damage <= 0) return;

      setProjectiles((prev) =>
        prev.flatMap((p) => {
          const multiplier = multiplierById.get(p.id);
          if (multiplier === undefined) return [p];
          const hit =
            multiplier === 1
              ? base
              : {
                  ...base,
                  damage: atLeastMinDamage(base.damage * multiplier),
                };
          const struck = applyPlayerStrike(p, {
            playerState: state,
            resolveHit: () => hit,
            spawnDamage,
            point: getProjectileCenter(p),
            onDestroyed: destroy,
          });
          return struck.hit
            ? struck.projectile
              ? [struck.projectile]
              : []
            : [p];
        }),
      );
    },
    [destroy, playerStateRef, resolveHit, setProjectiles, spawnDamage],
  );

  // Só a presença entra nas deps: depender da lista recriaria o tick a cada
  // passo de projétil.
  const hasProjectiles = projectiles.length > 0;

  useEffect(() => {
    if (!enabled || isMenuOpen) return;
    if (!hasProjectiles) return;

    const interval = setGameInterval(() => {
      const misses: number[] = [];
      let stick = false;

      // Esfera do Natsuki em voo (phase "fire") destrói projéteis no caminho.
      const sphere =
        playerProjectileRef?.current?.phase === "fire"
          ? playerProjectileRef.current
          : undefined;

      const current = projectilesRef.current;
      const next = current
        .map((p) => {
          // Regra de time da batalha: projétil congelado (hitstop, Killer
          // Queen, Expansão de Domínio, O Mais Honrado) não se move, não
          // colide com o jogador e não toma dano. O id só importa para o
          // `exempt` do efeito.
          const time = getTime(timeRef.current, "projectile", p.id);
          if (time.speed === 0) return p;
          switch (p.variant) {
            case "common":
              return handleLinearProjectile(p, {
                playerX: playerXRef.current,
                playerY: playerYRef.current,
                playerState: playerStateRef.current,
                playerCharacter: playerCharacterRef.current,
                playerDirection: playerDirectionRef.current,
                npcClass: npcClassRef.current,
                sphere,
                onDestroyed: destroy,
                ...strike,
                onHit: onHitRef.current,
                npcX: npcXRef.current,
                npcY: npcYRef.current,
                shieldReflects: shieldReflectsRef?.current ?? false,
                onReflectedHit: onReflectedHitRef.current,
                onMiss: (x) => {
                  misses.push(x);
                },
                onStick: () => {
                  stick = true;
                },
                speedScale: time.speed,
              });
            case "pull":
              return handleLinearProjectile(p, {
                playerX: playerXRef.current,
                playerY: playerYRef.current,
                playerState: playerStateRef.current,
                playerCharacter: playerCharacterRef.current,
                playerDirection: playerDirectionRef.current,
                npcClass: npcClassRef.current,
                sphere,
                onDestroyed: destroy,
                ...strike,
                onHit: onHitRef.current,
                onPullPlayer: onPullPlayerRef.current,
                speedScale: time.speed,
              });
            case "cut":
              return handleCut(p, {
                npcX: npcXRef.current,
                npcY: npcYRef.current,
                onDestroyed: destroy,
              });
            case "rain":
              return handleRain(
                p,
                playerXRef.current,
                playerYRef.current,
                playerStateRef.current,
                onHitRef.current,
                destroy,
                strike,
                time.speed,
              );
            case "ground":
              return handleGroundProjectile(p, {
                playerX: playerXRef.current,
                playerY: playerYRef.current,
                playerState: playerStateRef.current,
                playerCharacter: playerCharacterRef.current,
                npcClass: npcClassRef.current,
                sphere,
                onDestroyed: destroy,
                ...strike,
                onHit: onHitRef.current,
                onBurstHit: onBurstHitRef.current,
                speedScale: time.speed,
              });
          }
        })
        .filter((p): p is Projectile => p !== null);

      if (stick) onStickRef.current?.();
      for (const x of misses) onMissRef.current?.(x);

      setProjectiles(keepIfUnchanged(current, next));
    }, 20);

    return () => clearGameInterval(interval);
  }, [
    hasProjectiles,
    projectilesRef,
    setProjectiles,
    timeRef,
    onHitRef,
    onPullPlayerRef,
    onMissRef,
    onStickRef,
    onBurstHitRef,
    playerXRef,
    playerYRef,
    playerStateRef,
    playerCharacterRef,
    playerDirectionRef,
    npcClassRef,
    npcXRef,
    npcYRef,
    playerProjectileRef,
    strike,
    destroy,
    enabled,
    shieldReflectsRef,
    onReflectedHitRef,
    isMenuOpen,
  ]);

  return { strikeProjectiles };
}
