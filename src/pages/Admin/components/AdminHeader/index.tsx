import { ArrowLeft, Lock } from "lucide-react";

import { AdminButton } from "../AdminButton";
import styles from "./styles.module.css";

type Props = {
  bagCount: number;
  maxSlots: number;
  onLock: () => void;
  onBack: () => void;
};

/** Cabeçalho do painel: identificação, ocupação da mochila e ações de sessão. */
export function AdminHeader({ bagCount, maxSlots, onLock, onBack }: Props) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>Painel administrativo</h1>
        <p className={styles.subtitle}>
          Clique para adicionar 1 unidade à mochila ou à coleção do personagem.
        </p>
      </div>

      <div className={styles.headerActions}>
        <span className={styles.bagCount}>
          {bagCount}/{maxSlots} slots
        </span>
        <AdminButton onClick={onLock}>
          <Lock size="1em" aria-hidden="true" />
          Bloquear
        </AdminButton>
        <AdminButton variant="primary" onClick={onBack}>
          <ArrowLeft size="1em" aria-hidden="true" />
          Voltar ao jogo
        </AdminButton>
      </div>
    </header>
  );
}
