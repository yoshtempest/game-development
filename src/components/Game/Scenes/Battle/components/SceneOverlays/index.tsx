import type { ComponentProps } from "react";
import { TransformationAura } from "@/components/Game/Battle/Effects/TransformationAura";
import { ComboAction } from "@/components/Game/Battle/Buttons/ComboAction";
import { BabidiMachineGama } from "@/components/Game/Battle/Entities/Babidi/MachineGama";
import { TrainingOverlay } from "@/components/Game/Battle/Overlay/Training";
import Talking from "@/components/Game/Interactions/Talking";
import { MageElementPanel } from "@/components/Game/Battle/MageElementPanel";
import { YvelArsenal } from "@/components/Game/Battle/YvelArsenal";
import { SigiloSelector } from "@/components/Game/Battle/SigiloSelector";
import { RemoteResultOverlay } from "@/components/Game/Battle/Overlay/RemoteResult";
import { CoopSpectatorOverlay } from "@/components/Game/Battle/Overlay/CoopSpectator";
import { ConnectionOverlay } from "@/components/Game/Battle/Overlay/Connection";
import { OnlineBattleOverlay } from "@/components/Game/Battle/Overlay/OnlineBattle";
import { DomainClashOverlay } from "@/components/Game/Battle/Overlay/DomainClash";
import { PvpMatchOverlay } from "@/components/Game/Battle/Overlay/PvpMatch";
import { BattleModals } from "../Modals";
import { BattleAbilities } from "../Abilities";

type CutsceneDialogue = {
  name: string;
  message: string;
  src?: string;
  soundSrc?: string;
  onNext?: () => void;
};

type Props = {
  vastolordActive: boolean;
  battlePaused: boolean;
  battleModalsProps: ComponentProps<typeof BattleModals>;
  abilitiesProps: ComponentProps<typeof BattleAbilities>;
  babidiMachineGama: ComponentProps<typeof BabidiMachineGama>["machineGama"];
  isTraining: boolean;
  navigate: (n: number) => void;
  cutsceneOpen: boolean;
  cutsceneDialogue: CutsceneDialogue | null;
  yvelArsenalProps: ComponentProps<typeof YvelArsenal>;
  mageElementPanelProps: ComponentProps<typeof MageElementPanel>;
  sigiloSelectorProps: ComponentProps<typeof SigiloSelector>;
  remoteResultVisible: boolean;
  remoteResult: ComponentProps<typeof RemoteResultOverlay>["result"];
  coopSpectatorVisible: boolean;
  connectionVisible: boolean;
  reconnecting: boolean;
  isBattleGuest: boolean;
  guestHasSnapshot: boolean;
  domainClashVisible: boolean;
  domainClashProps: ComponentProps<typeof DomainClashOverlay>;
  pvpMatchVisible: boolean;
  pvpMatchProps: ComponentProps<typeof PvpMatchOverlay>;
};

/**
 * Overlays da batalha que ficam depois da camada do mundo: modais de fim,
 * painel de habilidades, seletores e avisos online. A ordem dos filhos é a
 * mesma do JSX original; o `BattleScene` só monta os props.
 */
export function BattleSceneOverlays({
  vastolordActive,
  battlePaused,
  battleModalsProps,
  abilitiesProps,
  babidiMachineGama,
  isTraining,
  navigate,
  cutsceneOpen,
  cutsceneDialogue,
  yvelArsenalProps,
  mageElementPanelProps,
  sigiloSelectorProps,
  remoteResultVisible,
  remoteResult,
  coopSpectatorVisible,
  connectionVisible,
  reconnecting,
  isBattleGuest,
  guestHasSnapshot,
  domainClashVisible,
  domainClashProps,
  pvpMatchVisible,
  pvpMatchProps,
}: Props) {
  return (
    <>
      <TransformationAura active={vastolordActive} paused={battlePaused} />
      <BattleModals {...battleModalsProps} />

      <ComboAction />

      <BattleAbilities {...abilitiesProps} />

      <BabidiMachineGama machineGama={babidiMachineGama} />
      {isTraining && <TrainingOverlay onLeave={() => navigate(-1)} />}

      {cutsceneOpen && cutsceneDialogue && (
        <Talking
          name={cutsceneDialogue.name}
          message={cutsceneDialogue.message}
          src={cutsceneDialogue.src}
          soundSrc={cutsceneDialogue.soundSrc}
          onNext={cutsceneDialogue.onNext}
        />
      )}

      <YvelArsenal {...yvelArsenalProps} />
      <MageElementPanel {...mageElementPanelProps} />

      <SigiloSelector {...sigiloSelectorProps} />

      <RemoteResultOverlay
        visible={remoteResultVisible}
        result={remoteResult}
      />

      <CoopSpectatorOverlay visible={coopSpectatorVisible} />

      <ConnectionOverlay
        visible={connectionVisible}
        reconnecting={reconnecting}
      />

      <OnlineBattleOverlay
        isBattleGuest={isBattleGuest}
        guestHasSnapshot={guestHasSnapshot}
      />

      {domainClashVisible && <DomainClashOverlay {...domainClashProps} />}

      {pvpMatchVisible && <PvpMatchOverlay {...pvpMatchProps} />}
    </>
  );
}
