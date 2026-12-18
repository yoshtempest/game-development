import type { GuildInvite } from "@/utils/api";
import styles from "./styles.module.css";

type Props = {
  invites: GuildInvite[];
  busy: boolean;
  onAccept: (id: number) => void;
  onDecline: (id: number) => void;
};

/** Convites aparecem em dois estados (com e sem guilda), então são reutilizados. */
export function InviteList({ invites, busy, onAccept, onDecline }: Props) {
  return (
    <>
      <h3 className={styles.subtitle}>Convites pendentes</h3>
      {invites.length === 0 ? (
        <p className={styles.muted}>Nenhum convite.</p>
      ) : (
        <div className={styles.list}>
          {invites.map((inv) => (
            <div key={inv.id} className={styles.inviteRow}>
              <span className={styles.text}>
                <strong>{inv.guild_name}</strong> (por {inv.inviter_name})
              </span>
              <div className={styles.row}>
                <button
                  className={styles.button}
                  type="button"
                  disabled={busy}
                  onClick={() => onAccept(inv.id)}
                >
                  Aceitar
                </button>
                <button
                  className={styles.buttonSecondary}
                  type="button"
                  disabled={busy}
                  onClick={() => onDecline(inv.id)}
                >
                  Recusar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
