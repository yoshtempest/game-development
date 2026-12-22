import type { Dispatch, SetStateAction } from "react";

import { api, type FriendInfo, type FriendRequest } from "@/utils/api";
import { playerPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Props = {
  username?: string;
  tag?: string | null;
  friendQuery: string;
  setFriendQuery: Dispatch<SetStateAction<string>>;
  sendFriendRequest: () => Promise<void>;
  busy: boolean;
  friendRequests: FriendRequest[];
  sortedFriends: FriendInfo[];
  run: (action: () => Promise<void>) => Promise<void>;
  onOpenProfile: (playerId: number) => void;
};

/** Aba Amigos do painel Multiplayer. */
export function FriendsPanel({
  username,
  tag,
  friendQuery,
  setFriendQuery,
  sendFriendRequest,
  busy,
  friendRequests,
  sortedFriends,
  run,
  onOpenProfile,
}: Props) {
  return (
    <div className={styles.list}>
      <p className={styles.meta}>
        Seu ID: {username}#{tag ?? "------"}
      </p>
      <div className={styles.rowInline}>
        <input
          className={styles.input}
          value={friendQuery}
          onChange={(e) => setFriendQuery(e.target.value)}
          placeholder="Nickname#123456"
        />
        <button
          type="button"
          className={styles.button}
          disabled={busy}
          onClick={() => void sendFriendRequest()}
        >
          Enviar pedido
        </button>
      </div>
      {friendRequests.length > 0 && (
        <p className={styles.label}>Pedidos recebidos</p>
      )}
      {friendRequests.map((r) => (
        <div key={r.id} className={styles.row}>
          <span className={styles.name}>
            {r.username}#{r.tag}
          </span>
          <div className={styles.rowInline}>
            <button
              type="button"
              className={styles.button}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.acceptFriendRequest(r.id);
                })
              }
            >
              Aceitar
            </button>
            <button
              type="button"
              className={styles.sortBtn}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.declineFriendRequest(r.id);
                })
              }
            >
              Recusar
            </button>
          </div>
        </div>
      ))}
      {sortedFriends.length === 0 ? (
        <p className={styles.muted}>Nenhum amigo.</p>
      ) : (
        sortedFriends.map((f) => (
          <div key={f.id} className={styles.row}>
            <div className={styles.left}>
              <button
                type="button"
                className={styles.faceButton}
                onClick={() => onOpenProfile(f.id)}
                aria-label={`Ver perfil de ${f.username}`}
              >
                <img
                  className={styles.face}
                  src={playerPath(
                    `${f.character ?? "drika"}/expressions/default.webp`,
                  )}
                  alt=""
                />
              </button>
              <div>
                <p className={styles.name}>
                  {f.username}#{f.tag}
                </p>
                <p className={styles.meta}>
                  {f.online
                    ? `Online${f.scene ? ` • ${f.scene}` : ""}`
                    : "Offline"}
                </p>
              </div>
            </div>
            <span className={styles.level}>Nv. {f.maxLevel ?? 0}</span>
          </div>
        ))
      )}
    </div>
  );
}
