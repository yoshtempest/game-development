import type { Dispatch, SetStateAction } from "react";

import {
  api,
  type GuildInvite,
  type GuildMember,
  type GuildMessage,
} from "@/utils/api";

import styles from "./styles.module.css";

type Props = {
  guildName: string | null;
  guildNameInput: string;
  setGuildNameInput: Dispatch<SetStateAction<string>>;
  guildInviteInput: string;
  setGuildInviteInput: Dispatch<SetStateAction<string>>;
  chatText: string;
  setChatText: Dispatch<SetStateAction<string>>;
  sortedMembers: GuildMember[];
  guildInvites: GuildInvite[];
  guildMessages: GuildMessage[];
  busy: boolean;
  run: (action: () => Promise<void>) => Promise<void>;
  onOpenProfile: (playerId: number) => void;
};

/** Aba Guilda do painel Multiplayer. */
export function GuildPanel({
  guildName,
  guildNameInput,
  setGuildNameInput,
  guildInviteInput,
  setGuildInviteInput,
  chatText,
  setChatText,
  sortedMembers,
  guildInvites,
  guildMessages,
  busy,
  run,
  onOpenProfile,
}: Props) {
  return (
    <div className={styles.list}>
      <p className={styles.meta}>
        {guildName ? `Guilda: ${guildName}` : "Você não está em uma guilda."}
      </p>
      {!guildName ? (
        <div className={styles.rowInline}>
          <input
            className={styles.input}
            value={guildNameInput}
            onChange={(e) => setGuildNameInput(e.target.value)}
            placeholder="Nome da guilda"
          />
          <button
            type="button"
            className={styles.button}
            disabled={busy || guildNameInput.trim().length < 2}
            onClick={() =>
              void run(async () => {
                await api.createGuild(guildNameInput.trim());
                setGuildNameInput("");
              })
            }
          >
            Criar
          </button>
        </div>
      ) : (
        <>
          <div className={styles.rowInline}>
            <input
              className={styles.input}
              value={guildInviteInput}
              onChange={(e) => setGuildInviteInput(e.target.value)}
              placeholder="Convidar por username"
            />
            <button
              type="button"
              className={styles.button}
              disabled={busy || !guildInviteInput.trim()}
              onClick={() =>
                void run(async () => {
                  await api.inviteToGuild(guildInviteInput.trim());
                  setGuildInviteInput("");
                })
              }
            >
              Convidar
            </button>
            <button
              type="button"
              className={styles.sortBtn}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.leaveGuild();
                })
              }
            >
              Sair da guilda
            </button>
          </div>
          {sortedMembers.map((m) => (
            <div key={m.id} className={styles.row}>
              <button
                type="button"
                className={styles.nameButton}
                onClick={() => onOpenProfile(m.id)}
              >
                {m.username} {m.role === "owner" ? "(Líder)" : ""}
              </button>
              <span className={styles.level}>Nv. {m.max_level ?? 0}</span>
            </div>
          ))}
          <p className={styles.label}>Chat</p>
          <div className={styles.chat}>
            {guildMessages.map((msg) => (
              <div key={msg.id} className={styles.msg}>
                <span className={styles.msgAuthor}>{msg.username}:</span>
                <span>{msg.text}</span>
              </div>
            ))}
          </div>
          <div className={styles.rowInline}>
            <input
              className={styles.input}
              value={chatText}
              onChange={(e) => setChatText(e.target.value)}
              placeholder="Mensagem"
              onKeyDown={(e) => {
                if (e.key === "Enter" && chatText.trim())
                  void run(async () => {
                    await api.sendGuildMessage(chatText.trim());
                    setChatText("");
                  });
              }}
            />
            <button
              type="button"
              className={styles.button}
              disabled={busy || !chatText.trim()}
              onClick={() =>
                void run(async () => {
                  await api.sendGuildMessage(chatText.trim());
                  setChatText("");
                })
              }
            >
              Enviar
            </button>
          </div>
        </>
      )}
      {guildInvites.length > 0 && (
        <p className={styles.label}>Convites de guilda</p>
      )}
      {guildInvites.map((inv) => (
        <div key={inv.id} className={styles.row}>
          <span className={styles.name}>
            {inv.guild_name} (por {inv.inviter_name})
          </span>
          <div className={styles.rowInline}>
            <button
              type="button"
              className={styles.button}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.acceptGuildInvite(inv.id);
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
                  await api.declineGuildInvite(inv.id);
                })
              }
            >
              Recusar
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
