import styles from "./styles.module.css";

const SPEEDS = [0.5, 1, 2, 4] as const;

type Props = {
  isPlaying: boolean;
  speed: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
  onRestart: () => void;
  onStepBack: () => void;
  onTogglePlay: () => void;
  onStepForward: () => void;
  onClose: () => void;
  onSpeedChange: (s: number) => void;
};

export function ReplayControls({
  isPlaying,
  speed,
  selectedIndex,
  onSelect,
  onRestart,
  onStepBack,
  onTogglePlay,
  onStepForward,
  onClose,
  onSpeedChange,
}: Props) {
  const ctrlBtnCls = (i: number) =>
    `${styles.ctrlBtn} ${selectedIndex === i ? styles.ctrlBtnSelected : ""}`;

  // Clique move o cursor e executa a ação do botão; o teclado continua
  // passando por `triggerAction` no pai.
  const handle = (index: number, action: () => void) => {
    onSelect(index);
    action();
  };

  return (
    <div className={styles.controls}>
      <button className={ctrlBtnCls(0)} onClick={() => handle(0, onRestart)}>
        ⟳
      </button>
      <button className={ctrlBtnCls(1)} onClick={() => handle(1, onStepBack)}>
        ◀◀
      </button>
      <button className={ctrlBtnCls(2)} onClick={() => handle(2, onTogglePlay)}>
        {isPlaying ? "⏸" : "▶"}
      </button>
      <button
        className={ctrlBtnCls(3)}
        onClick={() => handle(3, onStepForward)}
      >
        ▶▶
      </button>
      <div className={styles.speedGroup}>
        {SPEEDS.map((s, i) => (
          <button
            key={s}
            className={`${styles.speedBtn} ${speed === s ? styles.speedActive : ""} ${selectedIndex === 4 + i ? styles.speedBtnSelected : ""}`}
            onClick={() => handle(4 + i, () => onSpeedChange(s))}
          >
            {s}x
          </button>
        ))}
      </div>
      <button className={ctrlBtnCls(8)} onClick={() => handle(8, onClose)}>
        ✕
      </button>
    </div>
  );
}
