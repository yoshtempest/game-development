import { useKeyHints } from "@/utils/keyBindings";
import styles from "./styles.module.css";

type Props = {
  text: string;
};

export function InteractionPrompt({ text }: Props) {
  const { bracket } = useKeyHints();
  return (
    <div className={styles.container}>
      <span className={styles.hint}>{bracket(text)}</span>
    </div>
  );
}
