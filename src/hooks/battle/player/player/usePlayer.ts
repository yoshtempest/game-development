import { RIPOSTE_MULTIPLIER } from "@/gameRules/battle/parry";
import type { Props } from "./types";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  PLAYER_BASIC_COOLDOWN,
  PLAYER_SPECIAL_COOLDOWN,
} from "@/data/cooldowns";
import { canPlayerHit } from "@/gameRules/battle/combat";
import { gainDeliciaFromHpLoss } from "@/gameRules/battle/special";
import { evaluateStatusGuards } from "@/gameRules/battle/status/evaluateStatusGuards";
import { ALL_PREDICATES } from "@/gameRules/battle/playerStates";
import { YVEL_WEAPON_RANGES } from "@/data/characters/yvel/yvelWeapons";
import { DIVERGENT_FIST_DELAY_MS } from "@/gameRules/battle/cursedEnergy";
import {
  applyBasicHit,
  applySpecialHit,
  calculateBasicHitDamage,
  calculateSpecialHitDamage,
} from "@/gameRules/battle/applyHit";
import {
  isPlayerBlind,
  isPlayerFrozen,
  isPlayerParalyzed,
} from "@/gameRules/battle/status/statusEffects";
import type { BasicHitOptions } from "@/utils/types/battle/basicHitOptions";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";
import { logPlay } from "@/utils/replay/audioEventLog";
import { runHitPrelude } from "@/hooks/battle/player/runHitPrelude";
import { resetCooldownRef } from "@/utils/battle/cooldown";
import type {
  ProjectileHit,
  ProjectileHitResolveOptions,
} from "@/utils/types/battle/projectileHit";
import type { SpecialHitOptions } from "@/utils/types/battle/specialHitOptions";
import type { DamageKind } from "@/utils/types/battle/damageKind";

/**
 * Setter no-op passado ao `behavior` quando o golpe não rende carga da Expansão
 * (`grantCharge: false`): o comportamento é quem escreve na barra, então negar o
 * setter é o jeito de o dano contínuo das esferas não encher a barra.
 */
const ignoreDelicia = () => {};

export function usePlayerBattle({
  player,
  playerClass,
  char,
  behavior,
  HITS_TO_SPECIAL,
  setNpcHP,
  setPlayerHP,
  playerHP,
  playerMaxHp,
  vampirism,
  totalMaxHpDamage,
  totalTrueDamage,
  isPvp = false,
  playerCooldown,
  playerHitDamageRef,
  isEnding,
  playerX,
  playerY,
  npcX,
  npcY,
  playerState,
  npcClass,
  npcElementTypes,
  weapon,
  spawnPiercing,
  triggerExplosion,
  titleDamageBonus,
  elementDamageBonus,
  critRate,
  npcArmor,
  spawnDamageRef,
  timeRef,
  registerHitRef,
  setPlayer,
  srGuaxinimOraMultiplierRef,
  vastolordMultiplierRef,
  riposteUntilRef,
  divergentFistRef,
  onDivergentFistConsumedRef,
  onBeforeNpcHitRef,
  onDamageDealtRef,
  onAttackRef,
  onSpecialRef,
  onKokusenRef,
  onBlackFlashRef,
  onCriticalPushRef,
  onMarshadowDefaultHitRef,
  onHalfHeal,
}: Props) {
  const { playSound } = useSoundEffects();

  // Quem entra na batalha já ferido carrega a diferença: a regra é por HP
  // perdido, e isso não depende de ter causado dano a um inimigo.
  const [delicia, setDelicia] = useState(() =>
    gainDeliciaFromHpLoss(
      0,
      HITS_TO_SPECIAL,
      playerMaxHp - playerHP,
      playerMaxHp,
    ),
  );
  const [stacks, setStacks] = useState(0);

  // Qualquer queda de HP rende delícia, inclusive self-damage, DoTs e dano de
  // arena. Observar o estado evita espalhar a regra por todos os setters — e
  // mantém a soma cumulativa quando o jogador se cura depois.
  const previousPlayerHpRef = useRef(playerHP);
  const previousMaxHpRef = useRef(playerMaxHp);
  useEffect(() => {
    const previousHp = previousPlayerHpRef.current;
    const previousMaxHp = previousMaxHpRef.current;
    previousPlayerHpRef.current = playerHP;
    previousMaxHpRef.current = playerMaxHp;

    // Trocar o HP máximo muda a referência da porcentagem; não é dano sofrido.
    if (playerMaxHp !== previousMaxHp || playerHP >= previousHp) return;
    setDelicia((current) =>
      gainDeliciaFromHpLoss(
        current,
        HITS_TO_SPECIAL,
        previousHp - playerHP,
        playerMaxHp,
      ),
    );
  }, [HITS_TO_SPECIAL, playerHP, playerMaxHp, setDelicia]);

  const playerHit = useCallback(
    (
      damageMultiplier = 1,
      bypassCanPlayerHit = false,
      bypassCooldown = false,
      damageKind: DamageKind = "physical",
      options?: BasicHitOptions,
    ) => {
      if (isEnding.current) return;
      if (!playerCooldown.current && !bypassCooldown) return;

      // Ataque básico do srGuaxinim escala pelo count de extraPunches na tela.
      // Forma Vastolord multiplica o dano do marshadow por 4.
      const vastolordMult = vastolordMultiplierRef?.current?.() ?? 1;
      const isRiposte =
        options?.isBasicAttack === true && riposteUntilRef.current > Date.now();
      const mult =
        (srGuaxinimOraMultiplierRef?.current &&
        player.character === "srGuaxinim" &&
        damageMultiplier === 1
          ? (srGuaxinimOraMultiplierRef.current() ?? damageMultiplier)
          : damageMultiplier) *
        vastolordMult *
        (isRiposte ? RIPOSTE_MULTIPLIER : 1);

      const rawHitCritRate =
        critRate * (options?.critMultiplier ?? 1) + (options?.critBonus ?? 0);
      // Natsuki só realiza acerto crítico em ataques normais (inclui Punho Divergente, #920).
      const hitCritRate =
        player.character === "natsuki" && options?.isBasicAttack !== true
          ? 0
          : rawHitCritRate;

      const guard = evaluateStatusGuards(player);
      if (guard === "frozen") return;

      // CutInEnemie + chance de sangramento: só no ataque básico do marshadow em
      // forma padrão (Forma Vastolord multiplica o dano, então é excluída).
      const isMarshadowDefaultHit =
        player.character === "marshadow" && vastolordMult === 1;
      const notifyMarshadowDefaultHit = () => {
        if (isMarshadowDefaultHit) onMarshadowDefaultHitRef?.current?.();
      };

      if (
        !bypassCanPlayerHit &&
        !canPlayerHit({
          playerX,
          playerY,
          npcX,
          npcY,
          playerState,
          character: player.character,
          direction: player.battleDirection,
          isSpecial: false,
          npcClass,
          rangeOverride: weapon ? YVEL_WEAPON_RANGES[weapon] : undefined,
        })
      ) {
        return;
      }

      // Cegueira, bloqueio e confusão formam a mesma passagem para todo golpe
      // do jogador; o básico só acrescenta o cut-in do marshadow quando bloqueado.
      const outcome = runHitPrelude({
        guard,
        calculateDamage: (targetElements) =>
          calculateBasicHitDamage({
            player,
            playerClass,
            char,
            titleDamageBonus,
            elementDamageBonus,
            critRate: hitCritRate,
            npcArmor,
            npcElementTypes: targetElements,
            playerHP,
            playerMaxHp,
            totalMaxHpDamage,
            totalTrueDamage,
            isPvp,
            damageMultiplier: mult,
            damageKind,
          }),
        npcElements: npcElementTypes,
        cooldownMs: PLAYER_BASIC_COOLDOWN,
        playerCooldown,
        onBlocked: notifyMarshadowDefaultHit,
        onBeforeNpcHitRef,
        setNpcHP,
        setPlayerHP,
        vampirism,
        playerMaxHp,
        source: "basic",
        registerHitRef,
        onDamageDealtRef,
        spawnDamageRef,
        npcX,
        npcY,
        playerX,
        playerY,
      });
      if (outcome.kind !== "proceed") return;
      // Só o golpe que entrou gasta a brecha.
      if (isRiposte) riposteUntilRef.current = 0;

      // Golpe que não rende carga (`grantCharge: false`, o dano contínuo das
      // esferas do natsuki): o `behavior` é quem escreve na barra da Expansão,
      // então entregar a ele o setter no-op desliga só essa parte do golpe.
      const hitSetDelicia =
        options?.grantCharge === false ? ignoreDelicia : setDelicia;

      const runBasicHit = () =>
        applyBasicHit({
          player,
          playerClass,
          char,
          behavior,
          titleDamageBonus,
          elementDamageBonus,
          critRate: hitCritRate,
          npcArmor,
          npcElementTypes,
          playerHP,
          playerMaxHp,
          vampirism,
          totalMaxHpDamage,
          totalTrueDamage,
          isPvp,
          setNpcHP,
          setPlayerHP,
          setPlayer,
          spawnDamageRef,
          registerHitRef,
          timeRef,
          onDamageDealtRef,
          onAttackRef,
          onKokusenRef,
          onBlackFlashRef,
          onCriticalPushRef,
          damageMultiplier: mult,
          damageKind,
          npcX,
          npcY,
          spawnPiercing,
          setDelicia: hitSetDelicia,
          isBasicAttack: options?.isBasicAttack,
          keepPose: options?.keepPose,
          setStacks,
          HITS_TO_SPECIAL,
        });

      // O Punho Divergente só se consome no ataque básico. `playerHit` também
      // recebe dano de habilidades, esferas e efeitos de campo — esses não podem
      // gastar a habilidade nem disparar a animação.
      const isDivergentFist =
        options?.isBasicAttack === true && divergentFistRef?.current === true;
      notifyMarshadowDefaultHit();
      runBasicHit();
      options?.onLanded?.();

      if (isDivergentFist) {
        divergentFistRef.current = false;
        onDivergentFistConsumedRef?.current?.();
        setTimeout(() => {
          if (isEnding.current) return;
          onCriticalPushRef?.current?.();
          runBasicHit();
        }, DIVERGENT_FIST_DELAY_MS);
      }

      if (onHalfHeal) onHalfHeal();

      if (!options?.keepCooldown) {
        resetCooldownRef(PLAYER_BASIC_COOLDOWN, playerCooldown);
      }
    },
    [
      isEnding,
      player,
      playerCooldown,
      playerX,
      playerY,
      npcX,
      npcY,
      playerState,
      behavior,
      char,
      playerClass,
      setNpcHP,
      HITS_TO_SPECIAL,
      spawnPiercing,
      titleDamageBonus,
      elementDamageBonus,
      spawnDamageRef,
      timeRef,
      registerHitRef,
      onDamageDealtRef,
      critRate,
      npcArmor,
      playerHP,
      setPlayerHP,
      playerMaxHp,
      vampirism,
      totalMaxHpDamage,
      totalTrueDamage,
      isPvp,
      onBeforeNpcHitRef,
      setPlayer,
      onAttackRef,
      onKokusenRef,
      onBlackFlashRef,
      onCriticalPushRef,
      onMarshadowDefaultHitRef,
      onHalfHeal,
      npcClass,
      npcElementTypes,
      weapon,
      srGuaxinimOraMultiplierRef,
      riposteUntilRef,
      vastolordMultiplierRef,
      divergentFistRef,
      onDivergentFistConsumedRef,
    ],
  );

  const specialHit = useCallback(
    (
      damageMultiplier = 1,
      bypassRangeCheck = false,
      options?: SpecialHitOptions,
    ) => {
      if (isEnding.current) return;
      // Explosão de área (Killer Queen) é a cauda de um special que já pagou o
      // cooldown: reprovar aqui deixaria a área inteira inerte. A carga não
      // entra mais nesta conta — o especial não consome mais delícia.
      if (!options?.bypassCharge && !playerCooldown.current) return;

      const vastolordMult = vastolordMultiplierRef?.current?.() ?? 1;
      const totalMultiplier = damageMultiplier * vastolordMult;

      const guard = evaluateStatusGuards(player);
      if (guard === "frozen") return;

      if (
        !bypassRangeCheck &&
        !canPlayerHit({
          playerX,
          playerY,
          npcX,
          npcY,
          playerState,
          character: player.character,
          direction: player.battleDirection,
          isSpecial: true,
          npcClass,
          rangeOverride: weapon ? YVEL_WEAPON_RANGES[weapon] : undefined,
        })
      ) {
        return;
      }

      // Mesma passagem do ataque básico (cegueira, bloqueio, confusão). O
      // special zera a delícia nos desfechos que gastaram o combo, mas não
      // avisa o cut-in do marshadow: esse aviso é exclusivo do golpe básico.
      const outcome = runHitPrelude({
        guard,
        calculateDamage: (targetElements) =>
          calculateSpecialHitDamage({
            player,
            playerClass,
            char,
            elementDamageBonus,
            critRate,
            npcArmor,
            npcElementTypes: targetElements,
            playerHP,
            playerMaxHp,
            totalMaxHpDamage,
            totalTrueDamage,
            isPvp,
            damageMultiplier: totalMultiplier,
            damageKind: options?.damageKind ?? "physical",
            stacks,
          }),
        npcElements: npcElementTypes,
        cooldownMs: PLAYER_SPECIAL_COOLDOWN,
        playerCooldown,
        onBlind: () => setDelicia(0),
        onSelfDamage: () => setDelicia(0),
        onBeforeNpcHitRef,
        setNpcHP,
        setPlayerHP,
        vampirism,
        playerMaxHp,
        source: "other",
        registerHitRef,
        onDamageDealtRef,
        spawnDamageRef,
        npcX,
        npcY,
        playerX,
        playerY,
      });
      if (outcome.kind !== "proceed") return;

      if (player.character === "natsuki") {
        playSound("impact");
        logPlay("impact");
      }

      applySpecialHit({
        player,
        playerClass,
        char,
        behavior,
        titleDamageBonus,
        elementDamageBonus,
        critRate,
        npcArmor,
        npcElementTypes,
        playerHP,
        playerMaxHp,
        vampirism,
        totalMaxHpDamage,
        totalTrueDamage,
        isPvp,
        damageKind: options?.damageKind ?? "physical",
        setNpcHP,
        setPlayerHP,
        setPlayer,
        spawnDamageRef,
        registerHitRef,
        timeRef,
        onDamageDealtRef,
        onSpecialRef: options?.bypassCharge ? undefined : onSpecialRef,
        onKokusenRef,
        onBlackFlashRef,
        onCriticalPushRef,
        damageMultiplier: totalMultiplier,
        npcX,
        npcY,
        stacks,
        setStacks,
        triggerExplosion,
        setDelicia,
        hitsToSpecial: HITS_TO_SPECIAL,
      });

      // A cauda do special não cura de novo nem rearma o cooldown: a Queen já
      // congelou o jogador por ~5s, e travar o ataque ao final dela seria um
      // custo invisível.
      if (options?.bypassCharge) return;

      if (onHalfHeal) onHalfHeal();

      resetCooldownRef(PLAYER_SPECIAL_COOLDOWN, playerCooldown);
    },
    [
      isEnding,
      player,
      HITS_TO_SPECIAL,
      playerCooldown,
      playerX,
      playerY,
      npcX,
      npcY,
      playerState,
      behavior,
      char,
      playerClass,
      setNpcHP,
      setPlayerHP,
      playerMaxHp,
      vampirism,
      totalMaxHpDamage,
      totalTrueDamage,
      isPvp,
      stacks,
      triggerExplosion,
      spawnDamageRef,
      timeRef,
      registerHitRef,
      onDamageDealtRef,
      critRate,
      npcArmor,
      playerHP,
      onBeforeNpcHitRef,
      setPlayer,
      onSpecialRef,
      onKokusenRef,
      onBlackFlashRef,
      onCriticalPushRef,
      onHalfHeal,
      playSound,
      titleDamageBonus,
      elementDamageBonus,
      npcClass,
      npcElementTypes,
      weapon,
      vastolordMultiplierRef,
    ],
  );

  /**
   * Dano do golpe ativo para o estado informado, resolvido pelo mesmo pipeline
   * de `playerHit`/`specialHit`. Consumido pelo `useProjectile` para que um
   * projétil levar exatamente o dano que o NPC levaria. `null` = o golpe não
   * causa dano agora (jogador congelado/cego).
   */
  const resolveProjectileHit = useCallback(
    (
      strikeState: PlayerState,
      options?: ProjectileHitResolveOptions,
    ): ProjectileHit | null => {
      // Guardas determinísticos: "confused" fica de fora de propósito (o
      // `evaluateStatusGuards` sorteia 50% e o projétil não deve divergir do
      // que o `playerHit` decide).
      if (
        isPlayerFrozen(player) ||
        isPlayerParalyzed(player) ||
        isPlayerBlind(player)
      ) {
        return null;
      }

      if (ALL_PREDICATES.isAbilityStrike(strikeState)) {
        const { damage } = calculateSpecialHitDamage({
          player,
          playerClass,
          char,
          elementDamageBonus,
          critRate,
          npcArmor,
          npcElementTypes,
          playerHP,
          playerMaxHp,
          totalMaxHpDamage,
          totalTrueDamage,
          isPvp,
          damageMultiplier: vastolordMultiplierRef?.current?.() ?? 1,
          damageKind: options?.damageKind ?? "physical",
          stacks,
        });
        return { damage, type: "projectile" };
      }

      // Escala ORA do srGuaxinim (só no ataque básico com multiplicador 1) e a Forma
      // Vastolord do marshadow — mesma conta do `playerHit`.
      const vastolordMult = vastolordMultiplierRef?.current?.() ?? 1;
      const mult =
        (srGuaxinimOraMultiplierRef?.current &&
        player.character === "srGuaxinim"
          ? srGuaxinimOraMultiplierRef.current()
          : 1) * vastolordMult;

      const { damage } = calculateBasicHitDamage({
        player,
        playerClass,
        char,
        titleDamageBonus,
        elementDamageBonus,
        critRate,
        npcArmor,
        npcElementTypes,
        playerHP,
        playerMaxHp,
        totalMaxHpDamage,
        totalTrueDamage,
        isPvp,
        damageMultiplier: mult,
        damageKind: "physical",
      });
      return { damage, type: "projectile" };
    },
    [
      player,
      playerClass,
      char,
      titleDamageBonus,
      elementDamageBonus,
      critRate,
      npcArmor,
      npcElementTypes,
      playerHP,
      playerMaxHp,
      totalMaxHpDamage,
      totalTrueDamage,
      isPvp,
      stacks,
      srGuaxinimOraMultiplierRef,
      vastolordMultiplierRef,
    ],
  );

  // Escrito a cada render (padrão do battle) para o useProjectile, montado antes
  // deste hook, conseguir ler o dano do golpe vigente.
  playerHitDamageRef.current = resolveProjectileHit;

  return {
    delicia,
    stacks,
    setStacks,
    setDelicia,
    playerHit,
    specialHit,
  };
}
