
import { Plus, LogIn } from "lucide-react";
import styles from "./styles.module.css";

interface RoomSelectionProps {
  name: string;
  code: string;
  error: string | null;
  busy: boolean;
  onNameChange: (value: string) => void;
  onCodeChange: (value: string) => void;
  onCreate: () => void | Promise<void>;
  onJoinByCode: () => void | Promise<void>;
}

export function RoomSelection({
  name,
  code,
  error,
  busy,
  onNameChange,
  onCodeChange,
  onCreate,
  onJoinByCode,
}: RoomSelectionProps) {
  return (
    <div className={styles.container}>
      <section className={styles.section}>
        <h2>Criar uma sala</h2>

        <div className={styles.inputGroup}>
          <input
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Nome da sala"
            maxLength={30}
          />

          <button
            type="button"
            onClick={() => void onCreate()}
            disabled={busy || !name.trim()}
          >
            <Plus size={18} />
            Criar sala
          </button>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Entrar em uma sala</h2>

        <div className={styles.inputGroup}>
          <input
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            placeholder="Código da sala"
            autoCapitalize="characters"
            maxLength={12}
          />

          <button
            type="button"
            onClick={() => void onJoinByCode()}
            disabled={busy || !code.trim()}
          >
            <LogIn size={18} />
            Entrar
          </button>
        </div>

      </section>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

    </div>
  );
}
