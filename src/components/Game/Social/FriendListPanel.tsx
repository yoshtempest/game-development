import { useState } from "react";
import { useNavigate } from "react-router";

import { useFriends } from "@/hooks/social/useFriends";
import { playerPath } from "@/utils/paths";
import styles from "./styles.module.css";

type Props = {
  onClose: () => void;
};

export function FriendListPanel({ onClose }: Props) {
  const navigate = useNavigate();
  const { isAuthenticated, user, friends, requests, error, setError, sendRequest, accept, decline } = useFriends();
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSend() {
    setError(null);
    setFeedback(null);
    const match = query.trim().match(/^(.+)#(\d{6})$/);
    if (!match) {
      setFeedback("Use o formato Nome#123456.");
      return;
    }
    const nickname = match[1]!.trim();
    const tag = match[2]!;
    if (!nickname) {
      setFeedback("Use o formato Nome#123456.");
      return;
    }
    setBusy(true);
    try {
      await sendRequest(nickname, tag);
      setFeedback("Pedido de amizade enviado");
      setQuery("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro";
      if (msg.includes("não existe")) setFeedback("Um jogador com esse nickname e hashtag não existe.");
      else setFeedback(msg);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={styles.friendPanel}>
      <div className={styles.friendHeader}>
        <h3 className={styles.friendTitle}>Amigos</h3>
        <button type="button" className={styles.friendClose} onClick={onClose}>X</button>
      </div>

      {!isAuthenticated ? (
        <div className={styles.friendSection}>
          <p className={styles.friendMuted}>Faça login para usar a lista de amigos.</p>
          <button type="button" className={styles.friendBtn} onClick={() => void navigate("/login")}>Ir para Login</button>
        </div>
      ) : (
        <>
          <p className={styles.friendMuted}>Seu ID: {user?.username ?? "Jogador"}#{user?.tag ?? "------"}</p>

          <div className={styles.friendSearchRow}>
            <input
              className={styles.friendInput}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nickname#123456"
              onKeyDown={(e) => { if (e.key === "Enter") void handleSend(); }}
            />
            <button type="button" className={styles.friendBtn} disabled={busy} onClick={() => void handleSend()}>
              Enviar pedido de amizade
            </button>
          </div>

          {(feedback || error) && <p className={styles.friendFeedback}>{feedback ?? error}</p>}

          {requests.length > 0 && (
            <div className={styles.friendSection}>
              <p className={styles.friendSectionTitle}>Pedidos recebidos</p>
              {requests.map((r) => (
                <div key={r.id} className={styles.friendRow}>
                  <span className={styles.friendName}>{r.username}#{r.tag}</span>
                  <div className={styles.friendActions}>
                    <button type="button" className={styles.friendBtn} onClick={() => void accept(r.id)}>Aceitar</button>
                    <button type="button" className={styles.friendBtnSecondary} onClick={() => void decline(r.id)}>Recusar</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className={styles.friendSection}>
            <p className={styles.friendSectionTitle}>Sua lista</p>
            {friends.length === 0 ? (
              <p className={styles.friendMuted}>Nenhum amigo ainda.</p>
            ) : (
              friends.map((f) => (
                <div key={f.id} className={styles.friendRow}>
                  <div className={styles.friendInfo}>
                    <img
                      className={styles.friendFace}
                      src={playerPath(`${f.character ?? "drika"}/expressions/default.webp`)}
                      alt=""
                    />
                    <div>
                      <p className={styles.friendName}>{f.username}#{f.tag}</p>
                      <p className={styles.friendMeta}>
                        {f.online ? `Online${f.scene ? ` • ${f.scene}` : ""}` : "Offline"}
                      </p>
                    </div>
                  </div>
                  <span className={f.online ? styles.onlineDot : styles.offlineDot} />
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
