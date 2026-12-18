import styles from "./styles.module.css";

/** Estado sem replays: mantém a dica fora do componente de lista. */
export function ReplayEmptyState() {
  return (
    <div className={styles.empty}>
      <p>Nenhum replay salvo.</p>
      <p className={styles.hint}>Salve um replay após vencer uma batalha!</p>
    </div>
  );
}

type ConfirmProps = {
  onConfirm: () => void;
  onCancel: () => void;
};

/** Confirmação separada para não misturar navegação com exclusão. */
export function ReplayDeleteConfirm({ onConfirm, onCancel }: ConfirmProps) {
  return (
    <div className={styles.confirmBox}>
      <p>Excluir replay?</p>
      <div className={styles.confirmActions}>
        <button
          className={`${styles.confirmBtn} ${styles.confirmDanger}`}
          onClick={onConfirm}
        >
          Sim, excluir
        </button>
        <button className={styles.confirmBtn} onClick={onCancel}>
          Não, voltar
        </button>
      </div>
    </div>
  );
}
