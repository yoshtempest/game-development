import type { GuildInfo, GuildInvite, GuildMember } from "@/utils/api";
import { InviteList } from "./InviteList";
import styles from "./styles.module.css";

type Props = {
  guild: GuildInfo;
  members: GuildMember[];
  invites: GuildInvite[];
  busy: boolean;
  inviteName: string;
  onLeave: () => void;
  onInviteNameChange: (name: string) => void;
  onInvite: () => void;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;
};

export function MembersPanel({
  guild,
  members,
  invites,
  busy,
  inviteName,
  onLeave,
  onInviteNameChange,
  onInvite,
  onAccept,
  onDecline,
}: Props) {
  return (
    <div className={styles.block}>
      <div className={styles.headerRow}>
        <h3 className={styles.subtitle}>{guild.name}</h3>
        <button
          className={styles.buttonDanger}
          type="button"
          disabled={busy}
          onClick={onLeave}
        >
          Sair
        </button>
      </div>
      <p className={styles.muted}>{members.length}/20 integrantes</p>

      <div className={styles.list}>
        {members.map((m) => (
          <div key={m.id} className={styles.memberRow}>
            <span className={styles.text}>{m.username}</span>
            <span className={styles.badge}>
              {m.role === "owner" ? "Líder" : "Membro"}
            </span>
          </div>
        ))}
      </div>

      <h3 className={styles.subtitle}>Convidar jogador</h3>
      <div className={styles.row}>
        <input
          className={styles.input}
          value={inviteName}
          onChange={(e) => onInviteNameChange(e.target.value)}
          placeholder="Nome do usuário"
        />
        <button
          className={styles.button}
          type="button"
          disabled={busy || !inviteName.trim()}
          onClick={onInvite}
        >
          Convidar
        </button>
      </div>

      <InviteList
        invites={invites}
        busy={busy}
        onAccept={onAccept}
        onDecline={onDecline}
      />
    </div>
  );
}
