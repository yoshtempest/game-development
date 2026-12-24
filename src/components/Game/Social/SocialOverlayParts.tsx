import type { OnlinePlayer } from "@/contexts/onlineTypes";

import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";

import {
  PVP_BEST_OF_OPTIONS,
  type PvpBestOf,
} from "@/hooks/battle/pvp/usePvpMatch";
import { playerPath } from "@/utils/paths";

import { useKeyHints } from "@/utils/keyBindings";
import styles from "./styles.module.css";
import type {
  ChoiceState,
  PendingFriendInvite,
  PendingInvite,
  PendingPvp,
} from "./useSocialInvites";

type GuildHudProps = {
  guildMate: OnlinePlayer;
  playerName: string;
};

/** HUD de guilda (canto inferior esquerdo). */
export function GuildMateHud({ guildMate, playerName }: GuildHudProps) {
  return (
    <div className={styles.guildOverlay}>
      <img
        src={playerPath(
          `${guildMate.character ?? "drika"}/expressions/default.webp`,
        )}
        alt={guildMate.name}
        width={32}
        height={32}
        style={{ borderRadius: "50%" }}
      />
      <div className={styles.guildInfo}>
        <p>Você</p>
        <p>{playerName}</p>
        <p>{guildMate.name}</p>
      </div>
    </div>
  );
}

export function RemoteInteractHint({ name }: { name: string }) {
  const { bracket } = useKeyHints();
  return (
    <div className={`hint ${styles.interactHint}`}>
      {bracket("[L]")} Interagir com {name}
    </div>
  );
}

type ModalsProps = {
  choice: ChoiceState;
  pendingInvite: PendingInvite | null;
  pendingPvp: PendingPvp | null;
  pendingFriendInvite: PendingFriendInvite | null;
  onInteractSelect: (idx: number) => void;
  onPvpBestOfSelect: (bestOf: PvpBestOf) => void;
  onPendingInviteSelect: (idx: number) => void;
  onPendingPvpSelect: (idx: number) => void;
  onPendingFriendSelect: (idx: number) => void;
};

/** ChoiceBoxes de interação social e convites pendentes. */
export function SocialChoiceModals({
  choice,
  pendingInvite,
  pendingPvp,
  pendingFriendInvite,
  onInteractSelect,
  onPvpBestOfSelect,
  onPendingInviteSelect,
  onPendingPvpSelect,
  onPendingFriendSelect,
}: ModalsProps) {
  return (
    <>
      {choice?.kind === "interact" && (
        <ChoiceBox
          prompt={`Interagir com ${choice.targetName}`}
          options={[
            "Convidar para guilda",
            "Adicionar amigo",
            "Chamar pro x1",
            "Luta amistosa",
          ]}
          onSelect={onInteractSelect}
        />
      )}

      {choice?.kind === "pvpBestOf" && (
        <ChoiceBox
          prompt={`${choice.friendly ? "Luta amistosa" : "x1"} contra ${choice.targetName}`}
          options={PVP_BEST_OF_OPTIONS.map((n) =>
            n === 1 ? "Melhor de 1" : `Melhor de ${n}`,
          )}
          onSelect={(idx) =>
            onPvpBestOfSelect(PVP_BEST_OF_OPTIONS[idx] ?? 1)
          }
        />
      )}

      {pendingInvite && (
        <ChoiceBox
          prompt={`${pendingInvite.fromName} convidou você para a guilda`}
          options={["Entrar para guilda", "Recusar"]}
          onSelect={onPendingInviteSelect}
        />
      )}

      {pendingPvp && (
        <ChoiceBox
          prompt={`${pendingPvp.fromName} chamou você para ${
            pendingPvp.friendly ? "uma luta amistosa" : "um x1"
          } (${
            pendingPvp.bestOf === 1
              ? "melhor de 1"
              : `melhor de ${pendingPvp.bestOf}`
          })`}
          options={["Aceitar", "Recusar"]}
          onSelect={onPendingPvpSelect}
        />
      )}

      {pendingFriendInvite && (
        <ChoiceBox
          prompt={`${pendingFriendInvite.fromName} enviou um pedido de amizade`}
          options={["Aceitar", "Recusar"]}
          onSelect={onPendingFriendSelect}
        />
      )}
    </>
  );
}
