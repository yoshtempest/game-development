import { useState } from "react";

import type { AdminQuestEntry, AdminQuestKind } from "../../questCatalog";
import { QUEST_KIND_LABELS } from "../../questCatalog";
import styles from "./styles.module.css";

type Props = {
  quests: AdminQuestEntry[];
  kind: AdminQuestKind;
  kindOptions: AdminQuestKind[];
  onKindChange: (kind: AdminQuestKind) => void;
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

export function AdminQuests({ quests, kind, kindOptions, onKindChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = quests.find((q) => q.id === selectedId) ?? null;

  return (
    <section className={styles.section}>
      <div className={styles.filters}>
        <span className={styles.filterLabel}>Tipo:</span>
        <select
          className={styles.select}
          value={kind}
          onChange={(e) => onKindChange(e.target.value as AdminQuestKind)}
        >
          {kindOptions.map((option) => (
            <option key={option} value={option}>
              {QUEST_KIND_LABELS[option]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.layout}>
        <div className={styles.list}>
          {quests.map((quest) => (
            <button
              key={quest.id}
              type="button"
              className={`${styles.row} ${selectedId === quest.id ? styles.rowActive : ""}`}
              onClick={() =>
                setSelectedId((prev) => (prev === quest.id ? null : quest.id))
              }
            >
              <div className={styles.left}>
                {quest.image ? (
                  <img
                    className={styles.thumb}
                    src={quest.image}
                    alt={quest.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className={styles.thumbPlaceholder} aria-hidden="true" />
                )}
                <div className={styles.nameBlock}>
                  <span className={styles.name}>{quest.name}</span>
                  <span className={styles.id}>{quest.id}</span>
                </div>
              </div>
              <span className={styles.kindBadge}>{kindLabel(quest.kind)}</span>
            </button>
          ))}
        </div>

        <div className={styles.details}>
          {selected ? (
            <>
              <div className={styles.detailsHeader}>
                {selected.image ? (
                  <img
                    className={styles.detailsImage}
                    src={selected.image}
                    alt={selected.name}
                    loading="lazy"
                    decoding="async"
                  />
                ) : null}
                <h3 className={styles.detailsTitle}>{selected.name}</h3>
              </div>
              <p className={styles.detailLine}>
                <strong>ID:</strong> {selected.id}
              </p>
              <p className={styles.detailLine}>
                <strong>Tipo:</strong> {kindLabel(selected.kind)}
              </p>
              <p className={styles.detailLine}>
                <strong>Descrição:</strong> {selected.description}
              </p>
              <p className={styles.detailLine}>
                <strong>Objetivo:</strong>{" "}
                {selected.progressType
                  ? `${selected.progressType} (contador: ${selected.counter})`
                  : `Contador: ${selected.counter}`}
              </p>
              <p className={styles.detailLine}>
                <strong>Recompensa:</strong> {rewardLabel(selected)}
              </p>
              <div className={styles.conditions}>
                <p className={styles.conditionsTitle}>Condições</p>
                <p className={styles.detailLine}>
                  <strong>Como obter:</strong>{" "}
                  {selected.kind === "daily" || selected.kind === "weekly"
                    ? "Gerada automaticamente no pool de missões " +
                      (selected.kind === "daily" ? "diárias" : "semanais") +
                      " (sorteio/rotação do sistema)."
                    : "Obtida por evento/diálogo no mapa (giveQuest) quando os pré-requisitos da cena/flag/quest forem atendidos."}
                </p>
                <p className={styles.detailLine}>
                  <strong>Como completar:</strong>{" "}
                  {selected.progressType
                    ? `Progredir em "${selected.progressType}" até ${selected.counter}.`
                    : `Atingir contador ${selected.counter}.`}
                </p>
                {selected.kind === "history" && (
                  <p className={styles.detailLine}>
                    <strong>Observação:</strong> Missão de história; normalmente depende da progressão da campanha e pode ter pré-requisitos de cena/flags.
                  </p>
                )}
                {selected.kind === "sidequest" && (
                  <p className={styles.detailLine}>
                    <strong>Observação:</strong> Sidequest; pode depender de NPC/local específico e estado de outras quests/flags.
                  </p>
                )}
              </div>
            </>
          ) : (
            <p className={styles.empty}>Selecione uma missão para ver os detalhes.</p>
          )}
        </div>
      </div>
    </section>
  );
}
