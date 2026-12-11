import type { Feedback } from "../../catalog";
import styles from "./styles.module.css";

type Props = {
  feedback: Feedback | null;
};

/** Faixa de retorno da última ação (item/pet adicionado ou mochila cheia). */
export function AdminFeedback({ feedback }: Props) {
  if (!feedback) return null;

  return (
    <p
      className={`${styles.feedback} ${
        feedback.kind === "success"
          ? styles.feedbackSuccess
          : styles.feedbackError
      }`}
      role="status"
    >
      {feedback.text}
    </p>
  );
}
