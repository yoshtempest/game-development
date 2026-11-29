import { useEffect, useState } from "react";

import styles from "./styles.module.css";

type Props = {
  roomId: string;
};

/**
 * Código da sala para o anfitrião compartilhar. As salas vivem no gameroom
 * (`gameroom.buscar.app.br`), então o amigo entra de qualquer rede só com o
 * código — não há mais IP da rede local para mostrar (#539 era do `server/`
 * rodando na máquina do anfitrião).
 */
export function RoomShareInfo({ roomId }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(id);
  }, [copied]);

  const copy = () => {
    void navigator.clipboard
      ?.writeText(roomId)
      .then(() => setCopied(true))
      .catch(() => setCopied(false));
  };

  return (
    <section className={styles.box} aria-label="Compartilhar sala">
      <div className={styles.row}>
        <span className={styles.label}>Código da sala</span>
        <code className={styles.value}>{roomId}</code>
        <button type="button" onClick={copy}>
          {copied ? "Copiado!" : "Copiar"}
        </button>
      </div>
      <p className={styles.hint}>
        Mande o código para o seu amigo: ele abre o jogo, vai em Multiplayer e
        entra com o código, de qualquer lugar.
      </p>
    </section>
  );
}
