import { useControlsHint } from "@/hooks/tutorial/useControlsHint";
import styles from "./styles.module.css";

type Props = {
  gridX: number;
  gridY: number;
};

export function ControlsHint({ gridX, gridY }: Props) {
  const text = useControlsHint({ gridX, gridY });
  if (!text) return null;

  return (
    <div className={styles.container} role="status">
      {text}
    </div>
  );
}
