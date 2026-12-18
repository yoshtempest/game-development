import type {
  GuildInfo,
  GuildInvite,
  GuildMember,
  GuildMessage,
} from "@/utils/api";
import { GuildChat } from "./GuildChat";
import { MembersPanel } from "./MembersPanel";
import styles from "./styles.module.css";

type Props = {
  guild: GuildInfo;
  members: GuildMember[];
  invites: GuildInvite[];
  messages: GuildMessage[];
  busy: boolean;
  inviteName: string;
  chatText: string;
  onLeave: () => void;
  onInviteNameChange: (name: string) => void;
  onInvite: () => void;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;
  onChatTextChange: (text: string) => void;
  onSend: () => void;
};

export function GuildPanel(props: Props) {
  return (
    <div className={styles.columns}>
      <MembersPanel
        guild={props.guild}
        members={props.members}
        invites={props.invites}
        busy={props.busy}
        inviteName={props.inviteName}
        onLeave={props.onLeave}
        onInviteNameChange={props.onInviteNameChange}
        onInvite={props.onInvite}
        onAccept={props.onAccept}
        onDecline={props.onDecline}
      />

      <GuildChat
        messages={props.messages}
        busy={props.busy}
        chatText={props.chatText}
        onChatTextChange={props.onChatTextChange}
        onSend={props.onSend}
      />
    </div>
  );
}
