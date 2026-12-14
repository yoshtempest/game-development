import { useEffect, useState } from "react";

import { subscribeSaveStatus, type SaveStatus } from "@/services/save/saveService";
import styles from "./styles.module.css";

const LABEL: Record<SaveStatus, string> = {
  idle: "",
  saving: "Salvando...",
  saved: "Salvo",
  error: "Erro ao salvar",
};

export function SaveIndicator() {
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return subscribeSaveStatus((next) => {
      setStatus(next);
      if (next === "idle") {
        setVisible(false);
        return;
      }
      setVisible(true);
    });
  }, []);

  useEffect(() => {
    if (status !== "saved" && status !== "error") return;
    const id = window.setTimeout(() => setVisible(false), 1800);
    return () => window.clearTimeout(id);
  }, [status]);

  if (!visible || !LABEL[status]) return null;

  return (
    <div className={styles.indicator} role="status" aria-live="polite">
      <span className={`${styles.dot} ${styles[status] ?? ""}`} />
      <span>{LABEL[status]}</span>
    </div>
  );
}
