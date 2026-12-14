import { useState } from "react";
import { useNavigate } from "react-router";

import { useGuild } from "@/hooks/guild/useGuild";
import styles from "./styles.module.css";

export function Guild() {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    guild,
    members,
    invites,
    messages,
    loading,
    error,
    setError,
    createGuild,
    leaveGuild,
    invite,
    acceptInvite,
    declineInvite,
    sendMessage,
  } = useGuild();

  const [name, setName] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [chatText, setChatText] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro");
    } finally {
      setBusy(false);
    }
  }

  if (!isAuthenticated) {
    return (
      <div className={styles.container}>
        <h2 className={styles.title}>Guilda</h2>
        <p className={styles.muted}>Faça login para usar o sistema de guildas.</p>
        <button type="button" className={styles.button} onClick={() => void navigate("/login")}>
          Ir para Login
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Guilda</h2>
      {error && <p className={styles.error}>{error}</p>}
      {loading && <p className={styles.muted}>Carregando...</p>}

      {!guild ? (
        <div className={styles.block}>
          <h3 className={styles.subtitle}>Criar guilda</h3>
          <div className={styles.row}>
            <input
              className={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nome da guilda"
              maxLength={40}
            />
            <button
              className={styles.button}
              type="button"
              disabled={busy || name.trim().length < 2}
              onClick={() => run(async () => { await createGuild(name.trim()); setName(""); })}
            >
              Criar
            </button>
          </div>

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
                    <button className={styles.button} type="button" disabled={busy} onClick={() => run(() => acceptInvite(inv.id))}>Aceitar</button>
                    <button className={styles.buttonSecondary} type="button" disabled={busy} onClick={() => run(() => declineInvite(inv.id))}>Recusar</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className={styles.columns}>
          <div className={styles.block}>
            <div className={styles.headerRow}>
              <h3 className={styles.subtitle}>{guild.name}</h3>
              <button className={styles.buttonDanger} type="button" disabled={busy} onClick={() => run(leaveGuild)}>Sair</button>
            </div>
            <p className={styles.muted}>{members.length}/20 integrantes</p>

            <div className={styles.list}>
              {members.map((m) => (
                <div key={m.id} className={styles.memberRow}>
                  <span className={styles.text}>{m.username}</span>
                  <span className={styles.badge}>{m.role === "owner" ? "Líder" : "Membro"}</span>
                </div>
              ))}
            </div>

            <h3 className={styles.subtitle}>Convidar jogador</h3>
            <div className={styles.row}>
              <input
                className={styles.input}
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="Nome do usuário"
              />
              <button
                className={styles.button}
                type="button"
                disabled={busy || !inviteName.trim()}
                onClick={() => run(async () => { await invite(inviteName.trim()); setInviteName(""); })}
              >
                Convidar
              </button>
            </div>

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
                      <button className={styles.button} type="button" disabled={busy} onClick={() => run(() => acceptInvite(inv.id))}>Aceitar</button>
                      <button className={styles.buttonSecondary} type="button" disabled={busy} onClick={() => run(() => declineInvite(inv.id))}>Recusar</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={styles.block}>
            <h3 className={styles.subtitle}>Chat da guilda</h3>
            <div className={styles.chat}>
              {messages.length === 0 ? (
                <p className={styles.muted}>Nenhuma mensagem ainda.</p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={styles.msg}>
                    <span className={styles.msgAuthor}>{msg.username}:</span>
                    <span className={styles.msgText}>{msg.text}</span>
                  </div>
                ))
              )}
            </div>
            <div className={styles.row}>
              <input
                className={styles.input}
                value={chatText}
                onChange={(e) => setChatText(e.target.value)}
                placeholder="Mensagem"
                maxLength={500}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && chatText.trim()) {
                    void run(async () => { await sendMessage(chatText.trim()); setChatText(""); });
                  }
                }}
              />
              <button
                className={styles.button}
                type="button"
                disabled={busy || !chatText.trim()}
                onClick={() => run(async () => { await sendMessage(chatText.trim()); setChatText(""); })}
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
