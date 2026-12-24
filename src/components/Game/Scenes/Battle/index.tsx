import { useOnline } from "@/contexts/OnlineContext";
import { useBattleNet } from "@/hooks/battle/useBattleNet";
import { useOnlineBattle } from "@/hooks/battle/useOnlineBattle";
import { useTrueVandinhaCutscene } from "@/hooks/battle/useTrueVandinhaCutscene";
import type { TrueVandinhaCutsceneApi } from "@/hooks/battle/useTrueVandinhaCutscene";
import { useGameLayout } from "@/hooks/game/useGameLayout";
import { useBattleScene } from "@/hooks/battle/main/battleScene/useScene";
import { useBattleCamera } from "@/hooks/battle/camera/useBattleCamera";
import { useBattleNavbar } from "@/contexts/Battle/BattleNavbarContext";
import { useBattleAudio } from "@/hooks/battle/useBattleAudio";
import { useBattleViewport } from "@/hooks/battle/useBattleViewport";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import {
  BERSERKER_SPRITE_SET,
  toSamuelSummonPose,
} from "@/data/characters/samurion/battleSprites";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import {
  getDomainExpansion,
  getDomainExpansionForm,
} from "@/data/characters/domainExpansions";
import { getSamuelDomainArt } from "@/utils/paths/characters/samurion/samuelDomainArt";
import type { RemoteBattleVisuals } from "@/components/Game/Battle/RemoteVisuals/types";
import { useBattleVisualsSync } from "@/hooks/battle/visuals/useBattleVisualsSync";
import {
  usePvpOpponentStats,
  usePvpProxy,
} from "@/hooks/battle/pvp/usePvpProxy";
import { usePvpMatch } from "@/hooks/battle/pvp/usePvpMatch";
import { useHealPulse } from "@/hooks/battle/player/useHealPulse";
import { usePvpDomainClash } from "@/hooks/battle/pvp/usePvpDomainClash";
import { CHARACTERS } from "@/data/characters/list";
import { getBossSizeMultiplier } from "@/utils/npc/getSpritePath";
import { getOpponentOutroResult } from "@/gameRules/battle/outro";
import { playerAbilityPath } from "@/utils/paths";

import type { Props } from "./types";
import type { BattleCoop, NpcHitIntent } from "@/hooks/battle/coop/types";
import { buildRemoteBattleVisuals } from "./components/visuals";
import { BattleWorld } from "./components/World";
import { BattleSceneChrome } from "./components/SceneChrome";
import { BattleSceneOverlays } from "./components/SceneOverlays";
import { useBattleEntitiesProps } from "./hooks/useBattleEntitiesProps";
import { reportBattleRenderCost } from "@/utils/battlePerformance";

export function BattleScene(props: Props) {
  const renderStartedAt = performance.now();
  useLayoutEffect(() => {
    reportBattleRenderCost(performance.now() - renderStartedAt);
  });

  const {
    npcType,
    className,
    background,
    map,
    isAlfa = false,
    battleLeaderId,
    isPvp = false,
    pvpOpponentId,
    pvpSide = "left",
    pvpBestOf = 1,
    pvpFriendly = false,
  } = props;

  // A cutscene da TrueVandinha fornece o `dialogueOpen` que o `useBattleScene`
  // consome como entrada, mas só conhece `player`/`npc`/`battle` depois que a
  // API da cena é montada — daí o ref preenchido logo após o destructure.
  const cutsceneApiRef = useRef<TrueVandinhaCutsceneApi | null>(null);
  const {
    flash: tvFlash,
    background: tvBackground,
    dialogueOpen: tvDialogueOpen,
    cutsceneOpen: tvCutsceneOpen,
    cutscene: tvCutscene,
  } = useTrueVandinhaCutscene({ npcType, apiRef: cutsceneApiRef });

  const { titlesData } = useTitles();

  // progresso de títulos no início da batalha (capturado uma única vez)
  const titleProgressSnapshotRef = useRef(titlesData.progress);

  const { TILE_SIZE, PLAYER_SIZE, MAP_COLS, MAP_ROWS } = useGameLayout();

  // A camada de rede precisa existir ANTES de `useBattleScene`: a IA do NPC no
  // líder enxerga o parceiro como alvo, e o guest precisa saber que não tem
  // autoridade já no primeiro tick.
  const online = useOnline();
  const battleNet = useBattleNet({ battleLeaderId, isPvp, pvpOpponentId });
  const battleSocketSend = battleNet.send;

  const sendNpcHit = useCallback(
    (hit: NpcHitIntent) => {
      battleSocketSend({ type: "battleNpcHit", ...hit });
    },
    [battleSocketSend],
  );

  // Contrato da cena com a IA: só o líder simula; o guest espelha o NPC e
  // resolve localmente os golpes endereçados a ele.
  const coopActive = online.connected && !isPvp && (props.playerCount ?? 1) > 1;
  const pvpOpponent = usePvpOpponentStats(
    isPvp ? battleNet.remotePlayer : null,
  );
  const pvpDownRef = useRef<() => void>(() => {});
  const coop = useMemo<BattleCoop>(
    () => ({
      active: coopActive,
      authoritative: !battleNet.isGuest && !isPvp,
      localPlayerId: online.playerId,
      remoteTarget: battleNet.remoteTarget,
      remoteAlive: battleNet.remoteAlive,
      sendNpcHit,
      pvp: isPvp,
      pvpFriendly: isPvp && pvpFriendly,
      pvpSide,
      pvpOpponent,
      pvpDownRef,
    }),
    [
      isPvp,
      pvpFriendly,
      pvpSide,
      pvpOpponent,
      coopActive,
      battleNet.isGuest,
      battleNet.remoteTarget,
      battleNet.remoteAlive,
      online.playerId,
      sendNpcHit,
    ],
  );

  const {
    player,
    npc,
    battle,
    npcLevel,
    summons,
    allies,
    coffins,
    pet,
    petSkill,
    petSkillVisual,
    xpReward,
    lastRewards,
    showVictory: _showVictory,
    showDefeat: _showDefeat,
    showOutro,
    showNpcOutro,
    hasBattleOutro,
    showClear,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    handleCloseOutro,
    handleCloseNpcOutro,
    handleRetry,
    handleContinue,
    coopSpectator,
    runCoopDefeat,
    navigate,
    showIntro,
    skipIntro,
    skipVictoryDelay,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    charge,
    defeatElapsed,
    defeatCoinLoss,
    victoryElapsed,
    bestTime,
    defeatProgress,
    grabFlipped,
    getReplayData,
    training: isTraining,
    controlsDisabled: _controlsDisabled,
    battlePaused,
    showRetry,
    playerProjectile,
    rewindResurrection,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    extraPunches,
    extraPunchSprite,
    yvelWeapon,
    switchWeapon,
    samuelWeapon,
    samuelSummoning,
    grimoirePress,
    grimoireRemaining,
    yvelBladeWorks,
    mageElements,
    yvelThrow,
    yvelFalling,
    mageSpells,
    yraSeals,
    gutsSkills,
    samuelWeaponSkills,
    escanorDomain,
    drikaArm,
    sigiloPhase,
    sigiloOpen,
    pentagramVisible,
    selectedArmIcon,
    openSigilo,
    closeSigilo,
    selectSigiloArm,
    convertCursedEnergy,
    blink,
    blinkVisual,
    divergentFistActive,
    activateDivergentFist,
    divergentFistFrame,
    honoredOneActive,
    honoredSequence,
    skipHonoredOne,
    skipVastolordTransform,
    kokusenActive,
    kokusenFrame,
    blackFlashActive,
    blackFlashVariant,
    cameraFocus,
    triggerAbilityCameraFocus,
    vastolordActive,
    vastolordRemainingMs,
    vastolordTransformationFrame: transformationFrame,
    specialIntroActive,
    specialIntroCharacter,
    lootBags,
    lootNotifications,
    npcClass,
    ematronClone,
    babidiClones,
    hakai,
    clonePress,
    cloneRelease,
    cloneUsable,
    genkiDamaVisual,
    genkiDamaPress,
    genkiDamaRelease,
    genkiDamaUsable,
    vastolordLaser,
    vastolordLaserPress,
    vastolordLaserUsable,
    vastolordLaserStacks,
    kamehameha,
    kamehamehaPress,
    kamehamehaUsable,
    specialIntroAbility,
    specialIntroForm,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    atomicPress,
    atomicUsable,
    atomicRemaining,
    activeAbilityPress,
    laricell,
    bombKart,
    kartDomain,
    activeAbilityUsable,
    activeAbilityRemaining,
    mugetsuSweep,
    domainExpansionActive,
    babidiMachineGama,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
    babidiMachineGamaThrustersPress,
    babidiMachineGamaLaser,
    babidiMachineGamaShield,
    mugetsuBlink,
    disintegrating,
    domainExpansionPress,
    domainExpansionUsable,
    domainBurstActive,
    domainBackgroundActive,
    domainShattering,
    granReyCeroEffect,
    granReyCeroPress,
    granReyCeroUsable,
    granReyCeroRemaining,
    bankaiPress,
    bankaiUsable,
    bankaiRemaining,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    fishingNet,
    fishingNetPress,
    fishingNetUsable,
    fishingNetRemaining,
    babidiBombDrop,
    babidiBombDropPress,
    babidiBombDropUsable,
    babidiBombDropRemaining,
    babidiToxicFormActive,
    babidiToxicFormPress,
    babidiToxicFormUsable,
    babidiToxicFormRemaining,
    babidiAttackVariant,
    babidiShieldSides,
    onBabidiShieldEnd,
    sphere,
    sphereFocus,
    castActive,
    purpleHole,
    bluePress,
    blueUsable,
    redPress,
    redUsable,
    purplePress,
    purpleUsable,
    rewinding,
    timePoliceVisible,
  } = useBattleScene({
    ...props,
    isAlfa,
    PLAYER_SIZE,
    dialogueOpen: tvDialogueOpen,
    coop,
  });

  cutsceneApiRef.current = { player, npc, battle };

  let controlsDisabled = _controlsDisabled;

  const onlineBattle = useOnlineBattle({
    player,
    npc,
    battle,
    handleRetry,
    handleContinue,
    showVictoryBase: _showVictory,
    showDefeatBase: _showDefeat,
    xpReward,
    lastRewards,
    battleLeaderId,
    isPvp,
    net: battleNet,
    coopActive,
    runCoopDefeat,
    honoredSequence,
  });

  const {
    isBattleHost,
    isBattleGuest,
    battleSocketConnected,
    battleSocketReconnecting,
    remotePlayerState,
    interpRemotePlayer,
    guestHasSnapshot,
    remoteResult,
    remoteRewards,
    handleRetrySync,
    handleContinueSync,
    showVictory,
    showDefeat,
    remoteBattleSnapshot,
    interpolatedRemoteSnapshot,
  } = onlineBattle;

  // ── Duelo PvP ──────────────────────────────────────────────────────────
  // Cada jogador controla o próprio avatar; o NPC local é o proxy do oponente.
  const pvpOpponentLabel =
    battleNet.remotePlayer?.name ??
    online.room?.players.find((p) => p.id === pvpOpponentId)?.name ??
    "Oponente";
  const pvpMatch = usePvpMatch({
    enabled: isPvp,
    bestOf: pvpBestOf,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    opponentSeen: battleNet.remotePlayer != null,
    opponentFresh: battleNet.remoteFresh,
    resetRound: handleRetry,
    onLeave: () => void navigate(-1),
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
  });
  pvpDownRef.current = pvpMatch.reportLocalDown;

  // Domínio atual (também usado pelo clash PvP).
  const domainConfig = getDomainExpansion(
    player.character,
    getDomainExpansionForm(vastolordActive, samuelWeapon),
  );
  const domainExpansionArt =
    getSamuelDomainArt(domainConfig.kind) ??
    (domainConfig.hasBackgroundArt
      ? playerAbilityPath(player.character, "domainExpansion", "expansion.webp")
      : undefined);

  const domainClash = usePvpDomainClash({
    enabled: isPvp,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    round: pvpMatch.round,
    matchPhase: pvpMatch.phase,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
    charges: battle.delicia,
    maxCharges: battle.hitsToSpecial,
    setCharges: battle.setDelicia,
    rawPress: domainExpansionPress,
    rawUsable: domainExpansionUsable,
    local: {
      character: player.character,
      art: domainExpansionArt ?? null,
      name: domainConfig.name,
      accent: domainConfig.accent,
    },
    paused: battlePaused,
  });

  usePvpProxy({
    enabled: isPvp,
    playerId: online.playerId,
    opponentId: pvpOpponentId ?? null,
    remote: battleNet.remotePlayer,
    interp: battleNet.interpRemotePlayer,
    npc,
    battle,
    playerX: player.x,
    acceptingDamage: pvpMatch.phase === "fighting" && !domainClash.clashActive,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
  });

  // PvP: a intro "jogador × NPC" mostraria o dummy que ocupa o slot do
  // oponente. Guest do co-op: o líder já está lutando e o NPC dele bate no
  // guest — com a intro local aberta o guest apanhava sem poder agir.
  const skipIntroRef = useLatestRef(skipIntro);
  const skipsIntro = isPvp || (coopActive && battleNet.isGuest);
  useEffect(() => {
    if (skipsIntro) skipIntroRef.current();
  }, [skipsIntro, skipIntroRef]);

  if (isPvp && pvpMatch.phase !== "fighting") {
    controlsDisabled = true;
  }
  // Clash de domínios: arena congela; só o mash do domínio fica ativo.
  if (domainClash.clashActive) {
    controlsDisabled = true;
  }
  // Espectador do co-op: caído, sem agir até a dupla vencer ou cair.
  if (coopSpectator) {
    controlsDisabled = true;
  }

  // domainConfig/domainExpansionArt calculados acima (também usados pelo clash PvP).

  // Especial do alfa: enquanto ele usa a habilidade (ex: special dig do
  // hungryDog, quando a gauge enche), o overlay `alfa/background.webp` aparece.
  const alfaDigActive =
    isAlfa && npcType === "hungryDog" && npc.ai?.hungryDog?.phase === "dig";

  // O NPC entra em cena antes do player: o sprite dele usa o resultado assim
  // que a batalha termina, independente da fase do outro do player. A regra do
  // outro (classe alfa/boss, fora do treino) é a mesma dos dois lados.
  // `battle.isNpcDying` entra junto para a troca acontecer no instante em que o
  // NPC morre, sem passar pelo fade-out da morte (o `onNpcDeath` que liga
  // `showVictory` só roda 300ms depois).
  const arenaResult: "victory" | "defeat" | null = showDefeat
    ? "defeat"
    : showVictory || battle.isNpcDying
      ? "victory"
      : null;

  // Troca a sprite do player assim que o resultado é conhecido, mesmo antes
  // da fase de outro dele (o NPC entra primeiro; o player só "atua" depois).
  const outroExpression: "victory" | "defeat" | null =
    isTraining || !hasBattleOutro || arenaResult == null ? null : arenaResult;
  const npcOutroResult =
    isTraining || isPvp || !hasBattleOutro || arenaResult == null
      ? null
      : getOpponentOutroResult(arenaResult);

  const { setBattleCollision } = usePlayerActions();

  const healPulse = useHealPulse({
    playerHP: battle.playerHP,
    playerMaxHp: battle.playerMaxHp,
    state: player.state,
  });

  const {
    screenWidth,
    containerWidth,
    containerHeight,
    initialBgPosRef,
    battleScaleX,
    battleScaleY,
    effectiveBackground,
  } = useBattleViewport({ background, cutsceneBackground: tvBackground });

  const groundShakeActive = npc.projectiles.some(
    (p) =>
      p.variant === "ground" &&
      p.detonatesOnHit === true &&
      !p.impacted &&
      (p.dirX > 0 ? p.x < player.x : p.x > player.x),
  );

  // Caído no co-op: a câmera passa a seguir quem ainda está de pé. O líder lê
  // o parceiro direto; o guest, do snapshot do líder.
  const partnerPosition =
    interpRemotePlayer ??
    remotePlayerState ??
    interpolatedRemoteSnapshot?.player ??
    null;
  const spectatorFocus = coopSpectator ? partnerPosition : null;

  const camera = useBattleCamera({
    containerWidth,
    containerHeight,
    screenWidth,
    initialBgPosRef,
    player,
    npc: npc as unknown as {
      x: number;
      y: number;
      projectiles: Array<{
        variant?: string;
        detonatesOnHit?: boolean;
        impacted?: boolean;
        dirX: number;
        x: number;
      }>;
    },
    spectatorFocus,
    cameraFocus,
    sphereFocus,
    mugetsuSweep,
    domainExpansionActive,
    damageNumbers: battle.damageNumbers,
    groundShakeActive,
    castActive,
    transformationFrame,
  });

  const { worldOffsetX, worldOffsetY, zoom, adjustedBgX, adjustedBgY } = camera;

  const damageTargets = [
    {
      x: player.x,
      y: player.y,
      h: PLAYER_SIZE / PLAYER_SPRITE_DIVISOR,
    },
    {
      x: npc.x,
      y: npc.y,
      h: TILE_SIZE * getBossSizeMultiplier(npcType, battle.npcPhase, isAlfa),
    },
    ...summons.map((s) => ({
      x: s.x,
      y: s.y,
      h: TILE_SIZE * getBossSizeMultiplier(s.npcType),
    })),
  ];

  useEffect(() => {
    setBattleCollision({
      map: map ?? null,
      TILE_SIZE,
    });
  }, [map, TILE_SIZE, setBattleCollision]);

  useEffect(() => {
    return () => {
      setBattleCollision({ map: null, TILE_SIZE: 0 });
    };
  }, [setBattleCollision]);

  const { isBattleNavOpen } = useBattleNavbar();

  useBattleAudio({
    src: props.audioSrc,
    showIntro,
    showVictory,
    showDefeat,
    showHighlight,
    isBattleNavOpen,
  });

  // Grupos de props memoizados: estabilizam a identidade dos objetos passados aos
  // filhos pesados, evitando re-render quando apenas estado não relacionado muda.
  const battleEntitiesProps = useBattleEntitiesProps({
    hideMainNpc: isPvp,
    npc,
    player,
    battle,
    npcType,
    summons,
    allies,
    coffins,
    pet,
    TILE_SIZE,
    PLAYER_SIZE,
    grabFlipped,
    isAlfa,
    playerProjectile,
    killerQueen,
    bombTargets,
    killerQueenSprite,
    bombSprite,
    explosionSprite,
    extraPunches,
    extraPunchSprite,
    drikaArm,
    healPulse,
    yvelThrownWeapon: yvelThrow.thrown,
    yvelFallingWeapons: yvelFalling.weapons,
    yvelWeapon,
    samuelWeapon: battle.berserker.active
      ? BERSERKER_SPRITE_SET
      : samuelWeapon && samuelSummoning
        ? toSamuelSummonPose(samuelWeapon)
        : samuelWeapon,
    sigiloPhase,
    vastolordActive,
    transformationFrame,
    blinkVisual,
    lootBags,
    npcClass,
    ematronClone,
    babidiClones,
    genkiDamaVisual,
    vastolordLaser,
    kamehameha,
    machineGamaLaser: babidiMachineGamaLaser.beam,
    granReyCeroEffect,
    specialIntroActive,
    outroExpression,
    npcOutroResult,
    hidePlayer: rewindResurrection != null,
    atomicHalo,
    atomicExplosion,
    atomicCuts,
    atomicFlash,
    mugetsuSweep,
    mugetsuBlink,
    disintegrating,
    babidiEnergyProjectiles,
    babidiMissileProjectiles,
    fishingNet,
    laricellVisual: laricell.visual,
    bombKartVisual: bombKart.kart,
    domainKarts: kartDomain.karts,
    mageVisual: mageSpells.visual,
    yraVisual: yraSeals.visual,
    gutsSlashes: gutsSkills.slashes,
    samuelWeaponVisual: samuelWeaponSkills.visual,
    escanorSun: escanorDomain.sun,
    npcAshes: escanorDomain.ashes,
    petSkillVisual,
    babidiBombDrop,
    babidiAttackVariant,
    babidiMachineGamaControl,
    babidiMachineGama,
    babidiToxicFormActive,
    babidiShieldSides,
    onBabidiShieldEnd,
    sphere,
    purpleHole,
    hakai,
    divergentFistActive,
  });

  const opponentName = pvpOpponentLabel;
  const opponentCharacterRaw = battleNet.remotePlayer?.character;
  const opponentCharacter = CHARACTERS.find((c) => c === opponentCharacterRaw);
  const opponentLevel = battleNet.remotePlayer?.level ?? 1;
  const opponentMaxHp = pvpOpponent?.maxHp;
  const hudOpponent = useMemo(
    () =>
      isPvp && opponentCharacter && opponentMaxHp
        ? {
            name: opponentName,
            character: opponentCharacter,
            level: opponentLevel,
            maxHp: opponentMaxHp,
          }
        : null,
    [isPvp, opponentName, opponentCharacter, opponentLevel, opponentMaxHp],
  );

  const battleHudProps = useMemo(
    () => ({
      opponent: hudOpponent,
      battle,
      npcType,
      npcLevel,
      summons,
      allies,
      isAlfa,
      playerForm: vastolordActive ? ("vastolordForm" as const) : undefined,
      berserker: samuelWeapon === "gutsSword" ? battle.berserker : undefined,
      machineGamaShield: babidiMachineGamaShield,
      machineGamaShieldMax:
        battle.playerMaxHp * BabidiDomainConstants.MACHINE_GAMA_HP_MULTIPLIER,
      npcSpecialGauge:
        isAlfa && npcType === "hungryDog"
          ? npc.ai?.hungryDog?.specialGauge
          : undefined,
      pvpFriendly,
    }),
    [
      hudOpponent,
      battle,
      npcType,
      npcLevel,
      summons,
      allies,
      isAlfa,
      vastolordActive,
      babidiMachineGamaShield,
      samuelWeapon,
      pvpFriendly,
      npc,
    ],
  );

  // Quem é o "outro" jogador: no PvP é o oponente do convite; no co-op de
  // guilda é quem iniciou a batalha (o líder), não necessariamente o host.
  const remotePlayerId = isPvp ? pvpOpponentId : battleLeaderId;
  const remoteCharacter =
    online.room?.players.find((p) => p.id === remotePlayerId)?.character ??
    online.room?.players.find((p) => p.id !== online.playerId)?.character ??
    "drika";

  // ── Visuais de habilidade entre os dois clientes ─────────────────────────
  // Cada cliente publica o que as habilidades do próprio jogador geram e
  // desenha o que chega do outro. Só a imagem atravessa a rede: dano e regra
  // continuam nos caminhos de cada modo (snapshot/hit no co-op, proxy no PvP).
  const npcHeight =
    TILE_SIZE * getBossSizeMultiplier(npcType, battle.npcPhase, isAlfa);
  const remoteVisuals = useBattleVisualsSync<RemoteBattleVisuals>({
    enabled:
      online.connected && (coopActive || isPvp) && battleNet.remoteId != null,
    remoteId: battleNet.remoteId,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
    build: () =>
      buildRemoteBattleVisuals({
        battleEntitiesProps,
        battle,
        killerQueen,
        killerQueenSprite,
        npc,
        npcHeight,
        specialIntroActive,
        specialIntroCharacter,
        specialIntroAbility,
        specialIntroForm,
        domainBurstActive,
        domainBackgroundActive,
        domainShattering,
        domainExpansionArt,
        kartDomainPhase: kartDomain.phase,
        kokusenActive,
        kokusenFrame,
        divergentFistFrame,
        blackFlashActive,
        blackFlashVariant,
        pentagramVisible,
        selectedArmIcon,
        charge,
        playerName: online.playerName,
        coopActive,
      }),
  });

  const remoteVitals = remoteVisuals?.scene.vitals ?? null;
  const remoteName =
    remoteVitals?.name ??
    battleNet.remotePlayer?.name ??
    online.room?.players.find((p) => p.id === battleNet.remoteId)?.name ??
    "Jogador";
  const partnerCharacter = CHARACTERS.find(
    (c) => c === remoteVisuals?.entities.player.character,
  );
  const hudPartner = useMemo(
    () =>
      coopActive && remoteVitals && partnerCharacter
        ? {
            name: remoteVitals.name,
            character: partnerCharacter,
            hp: remoteVitals.hp,
            maxHp: remoteVitals.maxHp,
          }
        : null,
    [coopActive, remoteVitals, partnerCharacter],
  );

  // Líder do co-op e os dois lados do duelo recebem o estado do outro jogador
  // direto (`battlePlayerState`); o guest do co-op o lê do snapshot do líder.
  const secondPlayer =
    isBattleHost || isPvp
      ? remotePlayerState
        ? {
            ...remotePlayerState,
            x: interpRemotePlayer?.x ?? remotePlayerState.x,
            y: interpRemotePlayer?.y ?? remotePlayerState.y,
          }
        : null
      : interpolatedRemoteSnapshot?.player
        ? {
            x: interpolatedRemoteSnapshot.player.x,
            y: interpolatedRemoteSnapshot.player.y,
            hp: remoteBattleSnapshot?.player?.hp ?? 0,
            state: interpolatedRemoteSnapshot.player.state,
            direction: interpolatedRemoteSnapshot.player.direction,
            character:
              interpolatedRemoteSnapshot.player.character ?? remoteCharacter,
          }
        : null;

  const worldProps = {
    map,
    TILE_SIZE,
    MAP_COLS,
    MAP_ROWS,
    PLAYER_SIZE,
    worldOffsetX,
    worldOffsetY,
    zoom,
    shakeRef: camera.shakeWorldRef,
    cameraFocus: camera.focus,
    battleScaleX,
    battleScaleY,
    battleEntitiesProps,
    remoteVisuals,
    secondPlayer,
    onlineConnected: online.connected,
    remoteName,
    npc,
    npcType,
    battle,
    isAlfa,
    player,
    damageTargets,
    pentagramVisible,
    selectedArmIcon,
    charge,
    kokusenActive,
    kokusenFrame,
    divergentFistFrame,
    blackFlashActive,
    blackFlashVariant,
    rewindResurrection,
    lootNotifications,
    vastolordActive,
    vastolordRemainingMs,
    transformationFrame,
    skipVastolordTransform,
    honoredSequence,
    skipHonoredOne,
  };

  const chromeProps = {
    effectiveBackground,
    zoom,
    adjustedBgX,
    adjustedBgY,
    shakeRef: camera.shakeBackgroundRef,
    tvFlash,
    airborne: props.airborne ?? false,
    domainBackgroundActive,
    domainExpansionArt,
    domainShattering,
    kartDomainPhase:
      kartDomain.phase ?? remoteVisuals?.scene.domain.kartPhase ?? null,
    battlePaused,
    remoteVisuals,
    battleHudProps,
    hudPartner,
    comboCount,
    comboRank,
    comboProgress,
    nextRank,
    showIntro,
    isTraining,
    playerCharacter: player.character,
    npcType,
    introAudioSrc: props.introAudioSrc,
    skipIntro,
    navigate,
    isAlfa,
    rewinding,
    timePoliceVisible,
    domainBurstActive,
    domainName: domainConfig.name,
    domainAccent: domainConfig.accent,
    specialIntroAbility,
    specialIntroActive,
    specialIntroCharacter,
    specialIntroForm,
    alfaDigActive,
  };

  const battleModalsProps = {
    showClear,
    isTraining: isTraining ?? false,
    showOutro,
    showNpcOutro,
    hasBattleOutro,
    handleCloseOutro,
    handleCloseNpcOutro,
    isPvp,
    playerCharacter: player.character,
    showHighlight,
    highlightData,
    handleCloseHighlight,
    showVictory,
    npcType,
    npcLevel,
    xpReward: isBattleGuest ? (remoteRewards?.xpReward ?? xpReward) : xpReward,
    lastRewards: isBattleGuest
      ? ((remoteRewards?.lastRewards as typeof lastRewards) ?? lastRewards)
      : lastRewards,
    handleContinue: handleContinueSync,
    skipVictoryDelay,
    victoryElapsed,
    bestTime,
    getReplayData,
    isAlfa,
    titleProgressSnapshot: titleProgressSnapshotRef.current,
    showDefeat,
    handleRetry: handleRetrySync,
    navigate,
    defeatProgress,
    defeatElapsed,
    defeatCoinLoss,
    showRetry,
  };

  const abilitiesProps = {
    scene: {
      player,
      battle,
      triggerAbilityCameraFocus,
      petSkill,
      pet,
      switchWeapon,
      yvelWeapon,
      samuelWeapon,
      grimoirePress,
      grimoireRemaining,
      yvelBladeWorks,
      mageElements,
      yvelThrow,
      yvelFalling,
      mageSpells,
      yraSeals,
      gutsSkills,
      samuelWeaponSkills,
      openSigilo,
      sphere,
      bluePress,
      blueUsable,
      redPress,
      redUsable,
      purplePress,
      purpleUsable,
      activateDivergentFist,
      divergentFistActive,
      blink,
      convertCursedEnergy,
      honoredOneActive,
      atomicPress,
      atomicUsable,
      atomicRemaining,
      granReyCeroPress,
      granReyCeroUsable,
      granReyCeroRemaining,
      bankaiPress,
      bankaiUsable,
      bankaiRemaining,
      vastolordActive,
      vastolordLaserPress,
      vastolordLaserUsable,
      vastolordLaserStacks,
      activeAbilityPress,
      laricell,
      bombKart,
      activeAbilityUsable,
      activeAbilityRemaining,
      babidiBombDropPress,
      babidiBombDropUsable,
      babidiBombDropRemaining,
      babidiToxicFormPress,
      babidiToxicFormUsable,
      babidiToxicFormRemaining,
      fishingNetPress,
      fishingNetUsable,
      fishingNetRemaining,
      babidiMachineGamaControl,
      babidiMachineGamaSelfDestruct,
      babidiMachineGamaThrustersPress,
      babidiMachineGamaLaser,
      domainExpansionPress: isPvp
        ? domainClash.domainPress
        : domainExpansionPress,
      domainExpansionUsable: isPvp
        ? domainClash.domainUsable
        : domainExpansionUsable,
      clonePress,
      cloneRelease,
      cloneUsable,
      genkiDamaPress,
      genkiDamaRelease,
      genkiDamaUsable,
      kamehamehaPress,
      kamehamehaUsable,
    },
    controlsDisabled,
    isBattleNavOpen,
    isPvp,
    pvpFriendly,
    domainClashActive: domainClash.clashActive,
    onDomainClashPress: domainClash.mash,
  };

  const overlaysProps = {
    vastolordActive,
    battlePaused,
    battleModalsProps,
    abilitiesProps,
    isTraining: isTraining ?? false,
    navigate,
    cutsceneOpen: tvCutsceneOpen,
    cutsceneDialogue: tvCutscene.dialogue
      ? {
          name: tvCutscene.dialogue.name,
          message: tvCutscene.dialogue.message,
          src: tvCutscene.dialogue.src,
          soundSrc: tvCutscene.dialogue.soundSrc,
          onNext: tvCutscene.next,
        }
      : null,
    yvelArsenalProps: {
      open: yvelBladeWorks.selectorOpen,
      currentWeapon: yvelWeapon,
      accent: domainConfig.accent,
      title: domainConfig.name,
      onSelect: yvelBladeWorks.selectWeapon,
      onClose: yvelBladeWorks.closeSelector,
    },
    mageElementPanelProps: {
      open: mageElements.selectorOpen,
      current: mageElements.elements,
      onConfirm: mageElements.confirm,
      onClose: mageElements.closeSelector,
    },
    sigiloSelectorProps: {
      open: !!sigiloOpen,
      currentArm: drikaArm,
      onSelect: (arm: Parameters<typeof selectSigiloArm>[0]) =>
        selectSigiloArm?.(arm),
      onClose: () => closeSigilo?.(),
    },
    remoteResultVisible: !isBattleHost && !!remoteResult,
    remoteResult,
    coopSpectatorVisible: coopSpectator && !showVictory && !showDefeat,
    connectionVisible:
      online.connected && !isBattleHost && !battleSocketConnected,
    reconnecting: battleSocketReconnecting,
    isBattleGuest,
    guestHasSnapshot,
    domainClashVisible:
      isPvp &&
      (domainClash.state.phase !== "idle" || !!domainClash.pendingIncoming),
    domainClashProps: {
      clash: domainClash.state,
      playerId: online.playerId,
      pendingIncoming: domainClash.pendingIncoming,
      canAcceptPending: domainClash.canAcceptPending,
      onMash: domainClash.mash,
      onAccept: domainClash.domainPress,
    },
    pvpMatchVisible: isPvp,
    pvpMatchProps: {
      match: pvpMatch,
      opponentName: pvpOpponentLabel,
    },
  };

  return (
    <div className={`Master ${className ?? ""}`}>
      <BattleSceneChrome {...chromeProps} />

      <BattleWorld {...worldProps} />
      <BattleSceneOverlays {...overlaysProps} />

      {props.children}
    </div>
  );
}
