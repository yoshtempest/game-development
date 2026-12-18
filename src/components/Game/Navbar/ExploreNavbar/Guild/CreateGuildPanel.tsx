import type { GuildInvite } from "@/utils/api";
import { InviteList } from "./InviteList";
import styles from "./styles.module.css";

type Props = {
  name: string;
  busy: boolean;
  invites: GuildInvite[];
  onNameChange: (name: string) => void;
  onCreate: () => void;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;
};

export function CreateGuildPanel({
  name,
  busy,
  invites,
  onNameChange,
  onCreate,
  onAccept,
  onDecline,
}: Props) {
  return (
    <div className={styles.block}>
      <h3 className={styles.subtitle}>Criar guilda</h3>
      <div className={styles.row}>
        <input
          className={styles.input}
          value={name}
          onChange={(e) => onNameChange(e.target.value)}
          placeholder="Nome da guilda"
          maxLength={40}
        />
        <button
          className={styles.button}
          type="button"
          disabled={busy || name.trim().length < 2}
          onClick={onCreate}
        >
          Criar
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
