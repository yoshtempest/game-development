import { BattleHUD } from "@/components/Game/Battle/HUD";
import { GameMap } from "@/components/Game/Map/Game";
import { useOnline } from "@/contexts/OnlineContext";
import { useBattleNet } from "@/hooks/battle/useBattleNet";
import { useOnlineBattle } from "@/hooks/battle/useOnlineBattle";
import Talking from "@/components/Game/Interactions/Talking";
import { useTrueVandinhaCutscene } from "@/hooks/battle/useTrueVandinhaCutscene";
import type { TrueVandinhaCutsceneApi } from "@/hooks/battle/useTrueVandinhaCutscene";
import { useGameLayout } from "@/hooks/game/useGameLayout";
import { useBattleScene } from "@/hooks/battle/main/battleScene/useScene";
import { useBattleCamera } from "@/hooks/battle/camera/useBattleCamera";
import { BattleBackground } from "./components/Background";
import { BattleAbilities } from "./components/Abilities";
import { BattleModals } from "./components/Modals";
import { BattleEntities } from "@/components/Game/Battle/Entities";
import { PlayerBattle } from "@/components/Game/Entities/Player/Battle";
import type { CharacterId } from "@/data/characters/list";
import { BattleMap } from "@/components/Game/Map/Battle";
import { DamageNumbers } from "@/components/Game/Battle/Effects/DamageNumbers";
import { LootPickup } from "@/components/Game/Battle/Effects/LootPickup";
import { ComboDisplay } from "@/components/Game/Battle/Effects/ComboDisplay";
import { StatusEffects } from "@/components/Game/Battle/Effects/StatusEffects";
import { BattleIntro } from "@/components/Game/Battle/Modal/Intro";
import { ChargeParticles } from "@/components/Game/Battle/Effects/ChargeParticles";
import { KokusenAnimation } from "@/components/Game/Battle/Effects/Natsuki/KokusenAnimation";
import { DivergentFistAnimation } from "@/components/Game/Battle/Effects/Natsuki/DivergentFistAnimation";
import { BlackFlashAnimation } from "@/components/Game/Battle/Effects/Natsuki/BlackFlashAnimation";
import { RewindResurrectionAnimation } from "@/components/Game/Battle/Effects/SrGuaxinim/RewindResurrection";
import { VastolordTimer } from "@/components/Game/Battle/Effects/Marshadow/VastolordTimer";
import { SkipAnimationButton } from "@/components/Game/Battle/SkipAnimationButton";
import { SpecialIntro } from "@/components/Game/Battle/Effects/SpecialIntro";
import { DomainExpansionIntro } from "@/components/Game/Battle/Effects/Domain/DomainExpansionIntro";
import { DomainExpansionBackground } from "@/components/Game/Battle/Effects/Domain/DomainExpansionBackground";
import { TimeRewindOverlay } from "@/components/Game/Battle/Effects/SrGuaxinim/TimeRewindOverlay";
import { DomainBurstOverlay } from "@/components/Game/Battle/Effects/Domain/DomainBurstOverlay";
import { AlfaAbility } from "@/components/Game/Battle/Effects/Ability/AlfaAbility";
import { TransformationAura } from "@/components/Game/Battle/Effects/TransformationAura";
import { JumpIndicator } from "@/components/Game/Battle/Jump/indicator";
import { JumpDangerZone } from "@/components/Game/Battle/Jump/dangerZone";
import { ComboAction } from "@/components/Game/Battle/Buttons/ComboAction";
import { useBattleNavbar } from "@/contexts/BattleNavbarContext";
import { useBattleAudio } from "@/hooks/battle/useBattleAudio";
import {
  useBattleViewport,
  getBattleBackgroundStyle,
} from "@/hooks/battle/useBattleViewport";
import { usePlayerActions } from "@/contexts/PlayerContext";
import { useTitles } from "@/contexts/TitleContext";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import { TrainingOverlay } from "@/components/Game/Battle/Overlay/Training";
import { PLAYER_SPRITE_DIVISOR } from "@/data/grid";
import { getDomainExpansion } from "@/data/characters/domainExpansions";
import { SigiloSelector } from "@/components/Game/Battle/SigiloSelector";
import { YvelArsenal } from "@/components/Game/Battle/YvelArsenal";
import { BabidiMachineGama } from "@/components/Game/Battle/Entities/Babidi/MachineGama";
import { RemoteResultOverlay } from "@/components/Game/Battle/Overlay/RemoteResult";
import { ConnectionOverlay } from "@/components/Game/Battle/Overlay/Connection";
import { OnlineBattleOverlay } from "@/components/Game/Battle/Overlay/OnlineBattle";
import { CoopSpectatorOverlay } from "@/components/Game/Battle/Overlay/CoopSpectator";
import { PvpMatchOverlay } from "@/components/Game/Battle/Overlay/PvpMatch";
import { DomainClashOverlay } from "@/components/Game/Battle/Overlay/DomainClash";
import {
  RemoteDomainBackground,
  RemoteScreenOverlays,
  RemoteWorldEffects,
} from "@/components/Game/Battle/RemoteVisuals";
import type { RemoteBattleVisuals } from "@/components/Game/Battle/RemoteVisuals/types";
import { useBattleVisualsSync } from "@/hooks/battle/visuals/useBattleVisualsSync";
import { omitKeys } from "@/utils/omitKeys";
import {
  usePvpOpponentStats,
  usePvpProxy,
} from "@/hooks/battle/pvp/usePvpProxy";
import { usePvpMatch } from "@/hooks/battle/pvp/usePvpMatch";
import { usePvpDomainClash } from "@/hooks/battle/pvp/usePvpDomainClash";
import { CHARACTERS } from "@/data/characters/list";
import { DrikaSigiloOverlay } from "@/components/Game/Battle/Overlay/DrikaSigilo";
import { getBossSizeMultiplier } from "@/utils/npc/getSpritePath";
import { getOpponentOutroResult } from "@/gameRules/battle/outro";
import { playerAbilityPath } from "@/utils/paths";

import type { Props } from "./types";
import type { BattleCoop, NpcHitIntent } from "@/hooks/battle/coop/types";

const MemoBattleEntities = memo(BattleEntities);

/**
 * Props do `BattleEntities` que pertencem à cena local (NPC, inimigos, loot,
 * layout, callbacks). O resto é o que as habilidades do jogador geram e vai
 * para o outro cliente.
 */
const LOCAL_SCENE_ENTITY_KEYS = [
  "npc",
  "player",
  "battle",
  "npcType",
  "summons",
  "coffins",
  "lootBags",
  "npcClass",
  "TILE_SIZE",
  "PLAYER_SIZE",
  "isAlfa",
  "killerQueenSprite",
  "onBabidiShieldEnd",
  "hideMainNpc",
  "npcBleeding",
  "purpleHole",
  "npcOutroResult",
] as const;
const MemoBattleHUD = memo(BattleHUD);

export function BattleScene(props: Props) {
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
      pvpSide,
      pvpOpponent,
      pvpDownRef,
    }),
    [
      isPvp,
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
    npcStats,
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
    grimoirePress,
    yvelBladeWorks,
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
    kiChargePress,
    kiChargeRelease,
    kiChargeUsable,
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
    activeAbilityUsable,
    activeAbilityRemaining,
    mugetsuSweep,
    domainExpansionActive,
    babidiMachineGama,
    babidiMachineGamaControl,
    babidiMachineGamaSelfDestruct,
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
    vastolordActive ? "vastolord" : null,
  );
  const domainExpansionArt = domainConfig.hasBackgroundArt
    ? playerAbilityPath(player.character, "domainExpansion", "expansion.webp")
    : undefined;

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

  // Resultado do ponto de vista do player, definido no mesmo instante em que a
  // batalha termina. O NPC usa o inverso já na arena; o player só troca para o
  // retrato de vitória/derrota quando a fase de outro dele começa (`showOutro`),
  // depois do lead do NPC — os dois nunca disparam no mesmo frame.
  const outroResult: "victory" | "defeat" | null = showDefeat
    ? "defeat"
    : showVictory
      ? "victory"
      : null;

  // O convidado do co-op não monta o BattleOutro local (`showOutro` pertence à
  // cena local): espelha o resultado na hora, como antes. Uma vez iniciado, o
  // retrato do player permanece até o retry/ida embora.
  const [playerOutroPlayed, setPlayerOutroPlayed] = useState(false);
  useEffect(() => {
    if (showOutro != null || (isBattleGuest && outroResult != null)) {
      setPlayerOutroPlayed(true);
    }
    if (outroResult == null) setPlayerOutroPlayed(false);
  }, [showOutro, isBattleGuest, outroResult]);

  const outroExpression: "victory" | "defeat" | null =
    isTraining || !hasBattleOutro || !playerOutroPlayed ? null : outroResult;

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
  const npcOutroResult =
    isTraining || isPvp || !hasBattleOutro || arenaResult == null
      ? null
      : getOpponentOutroResult(arenaResult);

  const { setBattleCollision } = usePlayerActions();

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
    cameraFocus,
    sphereFocus,
    mugetsuSweep,
    domainExpansionActive,
    damageNumbers: battle.damageNumbers,
    groundShakeActive,
    castActive,
    transformationFrame,
  });

  const { worldOffsetX, worldOffsetY, zoom, shake, adjustedBgX, adjustedBgY } =
    camera;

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
  const battleEntitiesProps = useMemo(
    () => ({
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
      weapon: player.character === "drika" ? drikaArm : yvelWeapon,
      sigiloPhase: player.character === "drika" ? sigiloPhase : undefined,
      playerForm: vastolordActive ? ("vastolordForm" as const) : undefined,
      transformationFrame,
      blinkVisual,
      lootBags,
      npcClass,
      ematronClone,
      babidiClones,
      genkiDamaVisual,
      vastolordLaser,
      kamehameha,
      granReyCeroEffect,
      cutInEnemie: battle.cutInEnemie,
      npcBleeding: battle.npcBleeding,
      preAtomic: specialIntroActive,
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
      petSkillVisual,
      babidiBombDrop,
      babidiAttackVariant,
      babidiMachineGamaControl,
      babidiToxicFormActive,
      babidiShieldSides,
      onBabidiShieldEnd,
      sphere,
      purpleHole,
      hakai,
      divergentFistActive,
    }),
    [
      isPvp,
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
      yvelWeapon,
      drikaArm,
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
      granReyCeroEffect,
      specialIntroActive,
      outroExpression,
      npcOutroResult,
      rewindResurrection,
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
      laricell.visual,
      petSkillVisual,
      babidiBombDrop,
      babidiAttackVariant,
      babidiMachineGamaControl,
      babidiToxicFormActive,
      babidiShieldSides,
      onBabidiShieldEnd,
      sphere,
      purpleHole,
      hakai,
      divergentFistActive,
    ],
  );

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
      npcStats,
      npcType,
      npcLevel,
      summons,
      allies,
      isAlfa,
      playerForm: vastolordActive ? ("vastolordForm" as const) : undefined,
      machineGamaShield: babidiMachineGamaShield,
      machineGamaShieldMax: battle.playerMaxHp * 10,
      npcSpecialGauge:
        isAlfa && npcType === "hungryDog"
          ? npc.ai?.hungryDog?.specialGauge
          : undefined,
    }),
    [
      hudOpponent,
      battle,
      npcStats,
      npcType,
      npcLevel,
      summons,
      allies,
      isAlfa,
      vastolordActive,
      babidiMachineGamaShield,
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
  const buildVisuals = (): RemoteBattleVisuals => {
    const localPlayerProps = battleEntitiesProps.player;
    const effects = omitKeys(battleEntitiesProps, LOCAL_SCENE_ENTITY_KEYS);
    return {
      entities: {
        ...effects,
        player: {
          x: localPlayerProps.x,
          y: localPlayerProps.y,
          state: localPlayerProps.state,
          battleDirection: localPlayerProps.battleDirection,
          character: localPlayerProps.character,
          grabbedUntil: localPlayerProps.grabbedUntil,
        },
        battle: {
          piercings: battle.piercings,
          isExploding: battle.isExploding,
        },
        killerQueenSrc: killerQueen
          ? killerQueenSprite(killerQueen.sprite)
          : null,
      },
      scene: {
        specialIntro: {
          active: specialIntroActive,
          character: specialIntroCharacter,
          ability: specialIntroAbility ?? null,
          form: specialIntroForm,
        },
        domain: {
          burstActive: domainBurstActive,
          backgroundActive: domainBackgroundActive,
          shattering: domainShattering,
          art: domainExpansionArt ?? null,
        },
        kokusen: { active: kokusenActive, frame: kokusenFrame },
        divergentFistFrame,
        blackFlash: { active: blackFlashActive, variant: blackFlashVariant },
        target: { x: npc.x, y: npc.y, height: npcHeight },
        sigilo: { pentagramVisible, selectedArmIcon },
        charge: {
          particles: charge.particles,
          chargeReady: charge.chargeReady,
          isCharging: charge.isCharging,
        },
        machineGama: babidiMachineGama,
        vitals: {
          hp: battle.playerHP,
          maxHp: battle.playerMaxHp,
          name: online.playerName,
        },
        damageNumbers: coopActive ? battle.damageNumbers : [],
      },
    };
  };
  const remoteVisuals = useBattleVisualsSync<RemoteBattleVisuals>({
    enabled:
      online.connected && (coopActive || isPvp) && battleNet.remoteId != null,
    remoteId: battleNet.remoteId,
    send: battleSocketSend,
    subscribe: battleNet.subscribe,
    build: buildVisuals,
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

  return (
    <div
      className={`Master ${className ?? ""}`}
      style={getBattleBackgroundStyle({
        effectiveBackground,
        zoom,
        adjustedBgX,
        adjustedBgY,
        shake,
      })}
    >
      <BattleBackground
        effectiveBackground={effectiveBackground}
        zoom={zoom}
        adjustedBgX={adjustedBgX}
        adjustedBgY={adjustedBgY}
        shake={shake}
        tvFlash={tvFlash}
      />
      {/* Preenchimento do domínio: PRIMEIRO filho do `.Master`, para pintar
          como o `backgroundImage` da batalha — acima do fundo, abaixo de todo
          o resto (HUD do jogador e do NPC, ComboDisplay, SceneMap, intros) por
          ordem de DOM + z-index 0. Posicionado com `inset: 0`. A quebra do
          vidro (quando sobra inimigo) também mora aqui. */}
      <DomainExpansionBackground
        active={domainBackgroundActive}
        src={domainExpansionArt}
        shattering={domainShattering}
        paused={battlePaused}
      />
      <RemoteDomainBackground
        visuals={remoteVisuals}
        localActive={domainBackgroundActive}
        paused={battlePaused}
      />

      <MemoBattleHUD {...battleHudProps} partner={hudPartner} />
      <ComboDisplay
        count={comboCount}
        rank={comboRank}
        progress={comboProgress}
        nextRank={nextRank}
      />
      <StatusEffects />
      {showIntro && !isTraining && (
        <BattleIntro
          playerCharacter={player.character}
          npcType={npcType}
          introAudioSrc={props.introAudioSrc}
          onSkip={skipIntro}
          onFlee={() => navigate(-1)}
          isAlfa={isAlfa}
        />
      )}

      <TimeRewindOverlay
        active={rewinding}
        timePoliceVisible={timePoliceVisible}
      />

      <DomainBurstOverlay
        active={domainBurstActive}
        name={domainConfig.name}
        accent={domainConfig.accent}
        paused={battlePaused}
      />

      {/* Renderizado antes do `.SceneMap`: fica acima do fundo da batalha,
          mas abaixo do jogador/NPCs (que são filhos do SceneMap). A Expansão
          de Domínio é especial: ela tem intro própria (varredura) e o
          SpecialIntro fica restrito às habilidades normais. */}
      {specialIntroAbility === "domainExpansion" ? (
        <DomainExpansionIntro
          active={specialIntroActive}
          character={specialIntroCharacter}
          paused={battlePaused}
        />
      ) : (
        <SpecialIntro
          active={specialIntroActive}
          character={specialIntroCharacter}
          ability={specialIntroAbility}
          form={specialIntroForm}
          paused={battlePaused}
        />
      )}

      <RemoteScreenOverlays visuals={remoteVisuals} paused={battlePaused} />
      <AlfaAbility active={alfaDigActive} npcType={npcType} />

      <div className="SceneMap">
        <GameMap
          TILE_SIZE={TILE_SIZE}
          cols={MAP_COLS}
          rows={MAP_ROWS}
          cameraX={worldOffsetX + shake.x}
          cameraY={worldOffsetY + shake.y}
          zoom={zoom}
          focusX={camera.focus.x}
          focusY={camera.focus.y}
        >
          {map && <BattleMap map={map} />}

          {npcType === "slimita" &&
            (battle.npcPhase ?? 1) >= 2 &&
            npc.jumpLandingX != null && (
              <JumpDangerZone landingX={npc.jumpLandingX} />
            )}

          <MemoBattleEntities {...battleEntitiesProps} />

          <RemoteWorldEffects
            visuals={remoteVisuals}
            position={secondPlayer}
            localPlayer={player}
            npc={npc}
            npcType={npcType}
            npcPhase={battle.npcPhase}
            isNpcDying={battle.isNpcDying}
            TILE_SIZE={TILE_SIZE}
            PLAYER_SIZE={PLAYER_SIZE}
            nameTag={remoteName}
          />
          {online.connected && secondPlayer && !remoteVisuals && (
            <PlayerBattle
              character={(secondPlayer.character as CharacterId) ?? "drika"}
              x={secondPlayer.x}
              y={secondPlayer.y}
              PLAYER_SIZE={PLAYER_SIZE}
              state={(secondPlayer.state as PlayerState) ?? "idle"}
              direction={(secondPlayer.direction as Direction) ?? "down"}
              nameTag={remoteName}
            />
          )}

          <DrikaSigiloOverlay
            character={player.character}
            playerX={player.x}
            playerY={player.y}
            pentagramVisible={pentagramVisible}
            selectedArmIcon={selectedArmIcon}
          />

          <ChargeParticles
            particles={charge.particles}
            playerX={player.x}
            playerY={player.y}
            chargeReady={charge.chargeReady}
            isCharging={charge.isCharging}
          />

          {npc.jumpLandingX != null &&
            !(npcType === "slimita" && (battle.npcPhase ?? 1) >= 2) && (
              <JumpIndicator landingX={npc.jumpLandingX} />
            )}

          <DamageNumbers
            numbers={battle.damageNumbers}
            scaleX={battleScaleX}
            scaleY={battleScaleY}
            targets={damageTargets}
          />
          {remoteVisuals && (
            <DamageNumbers
              numbers={remoteVisuals.scene.damageNumbers}
              scaleX={battleScaleX}
              scaleY={battleScaleY}
              targets={[
                ...damageTargets,
                {
                  x: secondPlayer?.x ?? remoteVisuals.entities.player.x,
                  y: secondPlayer?.y ?? remoteVisuals.entities.player.y,
                  h: PLAYER_SIZE / PLAYER_SPRITE_DIVISOR,
                },
              ]}
            />
          )}

          <LootPickup
            notifications={lootNotifications}
            scaleX={battleScaleX}
            scaleY={battleScaleY}
          />

          <KokusenAnimation
            active={kokusenActive}
            frame={kokusenFrame}
            npcX={npc.x}
            npcY={npc.y}
            npcHeight={
              TILE_SIZE *
              getBossSizeMultiplier(npcType, battle.npcPhase, isAlfa)
            }
          />

          <DivergentFistAnimation
            frame={divergentFistFrame}
            npcX={npc.x}
            npcY={npc.y}
            npcHeight={
              TILE_SIZE *
              getBossSizeMultiplier(npcType, battle.npcPhase, isAlfa)
            }
          />

          <BlackFlashAnimation
            active={blackFlashActive}
            variant={blackFlashVariant}
            playerX={player.x}
            playerY={player.y}
          />

          <RewindResurrectionAnimation
            resurrection={rewindResurrection}
            PLAYER_SIZE={PLAYER_SIZE}
          />

          {vastolordActive && (
            <>
              <VastolordTimer remainingMs={vastolordRemainingMs} />
              {transformationFrame != null && (
                <SkipAnimationButton
                  onSkip={skipVastolordTransform}
                  label="transformação Vastolord"
                />
              )}
            </>
          )}
          {honoredSequence && (
            <SkipAnimationButton
              onSkip={skipHonoredOne}
              label="O mais honrado"
            />
          )}
        </GameMap>
      </div>
      <TransformationAura active={vastolordActive} paused={battlePaused} />
      <BattleModals
        showClear={showClear}
        isTraining={isTraining ?? false}
        showOutro={showOutro}
        showNpcOutro={showNpcOutro}
        hasBattleOutro={hasBattleOutro}
        handleCloseOutro={handleCloseOutro}
        handleCloseNpcOutro={handleCloseNpcOutro}
        isPvp={isPvp}
        playerCharacter={player.character}
        showHighlight={showHighlight}
        highlightData={highlightData}
        handleCloseHighlight={handleCloseHighlight}
        showVictory={showVictory}
        npcType={npcType}
        npcLevel={npcLevel}
        xpReward={
          isBattleGuest ? (remoteRewards?.xpReward ?? xpReward) : xpReward
        }
        lastRewards={
          isBattleGuest
            ? ((remoteRewards?.lastRewards as typeof lastRewards) ??
              lastRewards)
            : lastRewards
        }
        handleContinue={handleContinueSync}
        skipVictoryDelay={skipVictoryDelay}
        victoryElapsed={victoryElapsed}
        bestTime={bestTime}
        getReplayData={getReplayData}
        isAlfa={isAlfa}
        titleProgressSnapshot={titleProgressSnapshotRef.current}
        showDefeat={showDefeat}
        handleRetry={handleRetrySync}
        navigate={navigate}
        defeatProgress={defeatProgress}
        defeatElapsed={defeatElapsed}
        showRetry={showRetry}
      />

      <ComboAction />

      <BattleAbilities
        scene={{
          player,
          battle,
          triggerAbilityCameraFocus,
          petSkill,
          pet,
          switchWeapon,
          yvelWeapon,
          samuelWeapon,
          grimoirePress,
          yvelBladeWorks,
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
          domainExpansionPress: isPvp ? domainClash.domainPress : domainExpansionPress,
          domainExpansionUsable: isPvp ? domainClash.domainUsable : domainExpansionUsable,
          clonePress,
          cloneRelease,
          cloneUsable,
          kiChargePress,
          kiChargeRelease,
          kiChargeUsable,
          genkiDamaPress,
          genkiDamaRelease,
          genkiDamaUsable,
          kamehamehaPress,
          kamehamehaUsable,
        }}
        controlsDisabled={controlsDisabled}
        isBattleNavOpen={isBattleNavOpen}
        isPvp={isPvp}
        domainClashActive={domainClash.clashActive}
        onDomainClashPress={domainClash.mash}
      />

      <BabidiMachineGama machineGama={babidiMachineGama} />
      {isTraining && <TrainingOverlay onLeave={() => navigate(-1)} />}

      {tvCutsceneOpen && tvCutscene.dialogue && (
        <Talking
          name={tvCutscene.dialogue.name}
          message={tvCutscene.dialogue.message}
          src={tvCutscene.dialogue.src}
          soundSrc={tvCutscene.dialogue.soundSrc}
          onNext={tvCutscene.next}
        />
      )}

      <YvelArsenal
        open={yvelBladeWorks.selectorOpen}
        currentWeapon={yvelWeapon}
        accent={domainConfig.accent}
        title={domainConfig.name}
        onSelect={yvelBladeWorks.selectWeapon}
        onClose={yvelBladeWorks.closeSelector}
      />

      <SigiloSelector
        open={!!sigiloOpen}
        currentArm={drikaArm}
        onSelect={(arm) => selectSigiloArm?.(arm)}
        onClose={() => closeSigilo?.()}
      />

      <RemoteResultOverlay
        visible={!isBattleHost && !!remoteResult}
        result={remoteResult}
      />

      <CoopSpectatorOverlay
        visible={coopSpectator && !showVictory && !showDefeat}
      />

      <ConnectionOverlay
        visible={online.connected && !isBattleHost && !battleSocketConnected}
        reconnecting={battleSocketReconnecting}
      />

      <OnlineBattleOverlay
        isBattleGuest={isBattleGuest}
        guestHasSnapshot={guestHasSnapshot}
      />

      {isPvp && domainClash.state.phase !== "idle" && (
        <DomainClashOverlay clash={domainClash.state} playerId={online.playerId} onMash={domainClash.mash} />
      )}

      {isPvp && (
        <PvpMatchOverlay match={pvpMatch} opponentName={pvpOpponentLabel} />
      )}

      {props.children}
    </div>
  );
}
