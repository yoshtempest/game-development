import styles from "./styles.module.css";

export type HomeMenuOption = {
  id: string;
  label: string;
  detail?: string;
  onSelect: () => void;
};

type Props = {
  options: readonly HomeMenuOption[];
  selectedIndex: number;
  onHover: (index: number) => void;
};

/** Opções da tela inicial; o teclado é tratado por quem monta a lista. */
export function HomeMenu({ options, selectedIndex, onHover }: Props) {
  return (
    <nav className={styles.menu} aria-label="Menu inicial">
      {options.map(({ id, label, detail, onSelect }, index) => (
        <button
          key={id}
          type="button"
          className={`${styles.option} ${index === selectedIndex ? styles.selected : ""}`}
          aria-current={index === selectedIndex}
          // O foco do navegador repetiria o Enter que a pilha de controles já trata.
          tabIndex={-1}
          onPointerEnter={() => onHover(index)}
          onClick={onSelect}
        >
          {label}
          {detail && <small>{detail}</small>}
        </button>
      ))}
    </nav>
  );
}
