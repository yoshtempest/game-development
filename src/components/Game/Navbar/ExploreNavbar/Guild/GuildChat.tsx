import type { GuildMessage } from "@/utils/api";
import styles from "./styles.module.css";

type Props = {
  messages: GuildMessage[];
  busy: boolean;
  chatText: string;
  onChatTextChange: (text: string) => void;
  onSend: () => void;
};

export function GuildChat({
  messages,
  busy,
  chatText,
  onChatTextChange,
  onSend,
}: Props) {
  return (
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
          onChange={(e) => onChatTextChange(e.target.value)}
          placeholder="Mensagem"
          maxLength={500}
          onKeyDown={(e) => {
            if (e.key === "Enter" && chatText.trim()) {
              onSend();
            }
          }}
        />
        <button
          className={styles.button}
          type="button"
          disabled={busy || !chatText.trim()}
          onClick={onSend}
        >
          Enviar
        </button>
      </div>
    </div>
  );
}
