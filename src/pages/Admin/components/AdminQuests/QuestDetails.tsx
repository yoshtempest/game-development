import type { AdminQuestEntry } from "../../questCatalog";
import styles from "./styles.module.css";

type Props = {
  quest: AdminQuestEntry | null;
};

function kindLabel(kind: AdminQuestEntry["kind"]): string {
  if (kind === "history") return "História";
  if (kind === "sidequest") return "Sidequest";
  if (kind === "daily") return "Diária";
  return "Semanal";
}

function rewardLabel(quest: AdminQuestEntry): string {
  if (!quest.rewardsType) return "—";
  if (quest.rewardsType === "item") {
    return `Item: ${quest.rewardItemId ?? "?"} x${quest.rewards ?? 1}`;
  }
  const type =
    quest.rewardsType === "xp"
      ? "XP"
      : quest.rewardsType === "coin"
        ? "Moedas"
        : "HyperCoins";
  return `${type}: ${quest.rewards ?? 0}`;
}

export function QuestDetails({ quest }: Props) {
  if (!quest) {
    return <p className={styles.empty}>Selecione uma missão para ver os detalhes.</p>;
  }

  return (
    <>
      <div className={styles.detailsHeader}>
        {quest.image ? (
          <img
            className={styles.detailsImage}
            src={quest.image}
            alt={quest.name}
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <h3 className={styles.detailsTitle}>{quest.name}</h3>
      </div>
      <p className={styles.detailLine}>
        <strong>ID:</strong> {quest.id}
      </p>
      <p className={styles.detailLine}>
        <strong>Tipo:</strong> {kindLabel(quest.kind)}
      </p>
      <p className={styles.detailLine}>
        <strong>Descrição:</strong> {quest.description}
      </p>
      <p className={styles.detailLine}>
        <strong>Objetivo:</strong>{" "}
        {quest.progressType
          ? `${quest.progressType} (contador: ${quest.counter})`
          : `Contador: ${quest.counter}`}
      </p>
      <p className={styles.detailLine}>
        <strong>Recompensa:</strong> {rewardLabel(quest)}
      </p>
      <div className={styles.conditions}>
        <p className={styles.conditionsTitle}>Condições</p>
        <p className={styles.detailLine}>
          <strong>Como obter:</strong>{" "}
          {quest.kind === "daily" || quest.kind === "weekly"
            ? "Gerada automaticamente no pool de missões " +
              (quest.kind === "daily" ? "diárias" : "semanais") +
              " (sorteio/rotação do sistema)."
            : "Obtida por evento/diálogo no mapa (giveQuest) quando os pré-requisitos da cena/flag/quest forem atendidos."}
        </p>
        <p className={styles.detailLine}>
          <strong>Como completar:</strong>{" "}
          {quest.progressType
            ? `Progredir em "${quest.progressType}" até ${quest.counter}.`
            : `Atingir contador ${quest.counter}.`}
        </p>
        {quest.kind === "history" && (
          <p className={styles.detailLine}>
            <strong>Observação:</strong> Missão de história; normalmente depende da progressão da campanha e pode ter pré-requisitos de cena/flags.
          </p>
        )}
        {quest.kind === "sidequest" && (
          <p className={styles.detailLine}>
            <strong>Observação:</strong> Sidequest; pode depender de NPC/local específico e estado de outras quests/flags.
          </p>
        )}
      </div>
    </>
  );
}
