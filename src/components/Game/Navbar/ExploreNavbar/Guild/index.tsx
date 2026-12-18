import { useState } from "react";
import { useNavigate } from "react-router";

import { useGuild } from "@/hooks/guild/useGuild";
import { GuildLoginPrompt } from "./LoginPrompt";
import { CreateGuildPanel } from "./CreateGuildPanel";
import { GuildPanel } from "./GuildPanel";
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

  // Uma única robustez para todas as ações: o erro aparece no topo e o botão
  // volta a ficar disponível mesmo quando a API do servidor opcional falha.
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

  function accept(id: number) {
    void run(() => acceptInvite(id));
  }

  function decline(id: number) {
    void run(() => declineInvite(id));
  }

  function invitePlayer() {
    void run(async () => {
      await invite(inviteName.trim());
      setInviteName("");
    });
  }

  function sendChat() {
    void run(async () => {
      await sendMessage(chatText.trim());
      setChatText("");
    });
  }

  if (!isAuthenticated) {
    return <GuildLoginPrompt onLogin={() => void navigate("/login")} />;
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Guilda</h2>
      {error && <p className={styles.error}>{error}</p>}
      {loading && <p className={styles.muted}>Carregando...</p>}

      {!guild ? (
        <CreateGuildPanel
          name={name}
          busy={busy}
          invites={invites}
          onNameChange={setName}
          onCreate={() => {
            void run(async () => {
              await createGuild(name.trim());
              setName("");
            });
          }}
          onAccept={accept}
          onDecline={decline}
        />
      ) : (
        <GuildPanel
          guild={guild}
          members={members}
          invites={invites}
          messages={messages}
          busy={busy}
          inviteName={inviteName}
          chatText={chatText}
          onLeave={() => void run(leaveGuild)}
          onInviteNameChange={setInviteName}
          onInvite={invitePlayer}
          onAccept={accept}
          onDecline={decline}
          onChatTextChange={setChatText}
          onSend={sendChat}
        />
      )}
    </div>
  );
}
