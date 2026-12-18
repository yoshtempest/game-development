import styles from "./styles.module.css";

type Props = {
  onLogin: () => void;
};

export function GuildLoginPrompt({ onLogin }: Props) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Guilda</h2>
      <p className={styles.muted}>Faça login para usar o sistema de guildas.</p>
      <button type="button" className={styles.button} onClick={onLogin}>
        Ir para Login
      </button>
    </div>
  );
}
