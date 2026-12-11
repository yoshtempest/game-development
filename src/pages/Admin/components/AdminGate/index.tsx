import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";

import { AdminButton } from "../AdminButton";
import styles from "./styles.module.css";

type Props = {
  onUnlock: (password: string) => boolean;
  onBack: () => void;
};

/**
 * Portão de senha do painel. O formulário guarda a senha digitada e o erro
 * localmente; a sessão (sessionStorage) e a comparação com a senha ficam no
 * hook da página, expostas por `onUnlock`.
 */
export function AdminGate({ onUnlock, onBack }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onUnlock(password)) {
      setError("Senha incorreta.");
      return;
    }
    setError(null);
  }

  return (
    <form className={styles.gate} onSubmit={handleSubmit}>
      <span className={styles.gateIcon}>
        <Lock size="1em" aria-hidden="true" />
      </span>
      <h1 className={styles.gateTitle}>Painel administrativo</h1>
      <p className={styles.gateText}>
        Informe a senha para liberar o painel de testes.
      </p>

      <input
        className={styles.gateInput}
        type="password"
        value={password}
        onChange={(event) => {
          setPassword(event.target.value);
          setError(null);
        }}
        placeholder="Senha"
        aria-label="Senha do painel administrativo"
        autoFocus
      />

      {error && (
        <p className={styles.gateError} role="alert">
          {error}
        </p>
      )}

      <div className={styles.gateActions}>
        <AdminButton variant="primary" type="submit">
          Entrar
        </AdminButton>
        <AdminButton onClick={onBack}>Voltar</AdminButton>
      </div>
    </form>
  );
}
