import { useEffect, useState } from "react";
import { useGameControls } from "@/contexts/GameControlsContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import styles from "./styles.module.css";

interface Props {
  prompt: string;
  options: string[];
  onSelect: (index: number) => void;
  /** Dentro de um menu: centraliza no painel, sem o recuo dos controles. */
  inMenu?: boolean;
}

export function ChoiceBox({ prompt, options, onSelect, inMenu }: Props) {
  const [selected, setSelected] = useState(0);
  const { pushControls } = useGameControls();
  const onSelectRef = useLatestRef(onSelect);

  // Clique/toque escolhe a opção na hora. Não passa pela seleção intermediária
  // porque o mouse não tem estado de cursor: um clique é intenção final.
  const handleOptionClick = (index: number) => {
    setSelected(index);
    onSelectRef.current(index);
  };

  useEffect(() => {
    const controls = {
      onUp: () => {
        setSelected((prev) => (prev > 0 ? prev - 1 : options.length - 1));
        return true;
      },
      onDown: () => {
        setSelected((prev) => (prev < options.length - 1 ? prev + 1 : 0));
        return true;
      },
      onLeft: () => true,
      onRight: () => true,
      onConfirm: () => {
        onSelectRef.current(selected);
        return true;
      },
    };

    const remove = pushControls(controls);
    return remove;
  }, [pushControls, options.length, selected, onSelectRef]);

  return (
    <div className={`overlay ${styles.overlay} ${inMenu ? styles.inMenu : ""}`}>
      <div className={styles.box}>
        <p className={styles.prompt}>{prompt}</p>
        <ul className={styles.options}>
          {options.map((opt, i) => (
            <li
              key={opt}
              className={`${styles.option} ${i === selected ? styles.optionSelected : ""}`}
              onClick={() => handleOptionClick(i)}
            >
              {i === selected ? "▶ " : "  "}
              {opt}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
