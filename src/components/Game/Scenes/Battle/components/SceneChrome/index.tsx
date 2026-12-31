import type { ComponentProps, RefObject } from "react";
import { memo } from "react";
import { BattleHUD } from "@/components/Game/Battle/HUD";
import { ComboDisplay } from "@/components/Game/Battle/Effects/ComboDisplay";
import { StatusEffects } from "@/components/Game/Battle/Effects/StatusEffects";
import { BattleIntro } from "@/components/Game/Battle/Modal/Intro";
import { TimeRewindOverlay } from "@/components/Game/Battle/Effects/SrGuaxinim/TimeRewindOverlay";
import { DomainBurstOverlay } from "@/components/Game/Battle/Effects/Domain/DomainBurstOverlay";
import { DomainExpansionBackground } from "@/components/Game/Battle/Effects/Domain/DomainExpansionBackground";
import { KartDomainFlash } from "@/components/Game/Battle/Effects/Domain/KartDomainFlash";
import { MotionLines } from "@/components/Game/Battle/Effects/MotionLines";
import { SpecialIntro } from "@/components/Game/Battle/Effects/SpecialIntro";
import { DomainExpansionIntro } from "@/components/Game/Battle/Effects/Domain/DomainExpansionIntro";
import { BerserkerCutIn } from "@/components/Game/Battle/Effects/BerserkerCutIn";
import { AlfaAbility } from "@/components/Game/Battle/Effects/Ability/AlfaAbility";
import {
  RemoteDomainBackground,
  RemoteScreenOverlays,
} from "@/components/Game/Battle/RemoteVisuals";
import type { RemoteBattleVisuals } from "@/components/Game/Battle/RemoteVisuals/types";
import type { KartDomainPhase } from "@/gameRules/battle/characters/srGuaxinim/kartDomain";
import { BattleBackground } from "../Background";

const MemoBattleHUD = memo(BattleHUD);

type Props = {
  effectiveBackground: string | undefined;
  zoom: number;
  adjustedBgX: number;
  adjustedBgY: number;
  shakeRef: RefObject<HTMLDivElement | null>;
  tvFlash: boolean;
  /** Batalha fora do chão: única em que os traços de movimento aparecem. */
  airborne: boolean;
  domainBackgroundActive: boolean;
  domainExpansionArt: string | undefined;
  domainShattering: boolean;
  /** Domínio do srGuaxinim, do jogador local ou do outro da sala. */
  kartDomainPhase: KartDomainPhase | null;
  battlePaused: boolean;
  remoteVisuals: RemoteBattleVisuals | null;
  battleHudProps: ComponentProps<typeof BattleHUD>;
  hudPartner: ComponentProps<typeof BattleHUD>["partner"];
  comboCount: number;
  comboRank: ComponentProps<typeof ComboDisplay>["rank"];
  comboProgress: number;
  nextRank: ComponentProps<typeof ComboDisplay>["nextRank"];
  showIntro: boolean;
  isTraining: boolean | undefined;
  playerCharacter: ComponentProps<typeof BattleIntro>["playerCharacter"];
  npcType: string;
  introAudioSrc: string | undefined;
  skipIntro: () => void;
  navigate: (delta: number) => void;
  isAlfa: boolean;
  rewinding: boolean;
  timePoliceVisible: boolean;
  domainBurstActive: boolean;
  domainName: string;
  domainAccent: string;
  specialIntroAbility: ComponentProps<typeof SpecialIntro>["ability"];
  specialIntroActive: boolean;
  specialIntroCharacter: ComponentProps<typeof SpecialIntro>["character"];
  specialIntroForm: ComponentProps<typeof SpecialIntro>["form"];
  specialIntroBackgroundFile?: ComponentProps<
    typeof SpecialIntro
  >["backgroundFile"];
  alfaDigActive: boolean;
  /** Jogador local, de onde saem os status em vigor. */
  player: Player;
};

/**
 * Camadas que ficam acima do fundo e abaixo/ao lado do mapa: HUD, intro da
 * batalha, domínio e efeitos de tela. A ordem dos filhos é a ordem de z-index
 * da cena, então o `BattleScene` só monta os props e delega o JSX aqui.
 */
export function BattleSceneChrome({
  effectiveBackground,
  zoom,
  adjustedBgX,
  adjustedBgY,
  shakeRef,
  tvFlash,
  airborne,
  domainBackgroundActive,
  domainExpansionArt,
  domainShattering,
  kartDomainPhase,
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
  playerCharacter,
  npcType,
  introAudioSrc,
  skipIntro,
  navigate,
  isAlfa,
  rewinding,
  timePoliceVisible,
  domainBurstActive,
  domainName,
  domainAccent,
  specialIntroAbility,
  specialIntroActive,
  specialIntroCharacter,
  specialIntroForm,
  specialIntroBackgroundFile,
  alfaDigActive,
  player,
}: Props) {
  return (
    <>
      <BattleBackground
        effectiveBackground={effectiveBackground}
        zoom={zoom}
        adjustedBgX={adjustedBgX}
        adjustedBgY={adjustedBgY}
        shakeRef={shakeRef}
        tvFlash={tvFlash}
        monochrome={kartDomainPhase === "monochrome"}
      />
      {kartDomainPhase === "flashing" && (
        <KartDomainFlash paused={battlePaused} />
      )}
      {/* O domínio já traz as próprias linhas de energia. */}
      {airborne && !domainBackgroundActive && (
        <MotionLines variant="streaks" paused={battlePaused} />
      )}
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
      <StatusEffects player={player} />
      {showIntro && !isTraining && (
        <BattleIntro
          playerCharacter={playerCharacter}
          npcType={npcType}
          introAudioSrc={introAudioSrc}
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
        name={domainName}
        accent={domainAccent}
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
          backgroundFile={specialIntroBackgroundFile}
          paused={battlePaused}
        />
      )}

      <RemoteScreenOverlays visuals={remoteVisuals} paused={battlePaused} />
      <BerserkerCutIn active={battleHudProps.berserker?.active ?? false} />
      <AlfaAbility active={alfaDigActive} npcType={npcType} />
    </>
  );
}
