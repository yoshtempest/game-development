import {
  api,
  type RankedLeague,
  type RankedMatch,
  type RankedPlayer,
} from "@/utils/api";

import styles from "./styles.module.css";

type Props = {
  league: RankedLeague | null;
  myPdd: number;
  match: RankedMatch | null;
  inQueue: boolean;
  busy: boolean;
  sortedRanked: RankedPlayer[];
  run: (action: () => Promise<void>) => Promise<void>;
  onOpenProfile: (playerId: number) => void;
};

/** Aba Ranking do painel Multiplayer. */
export function RankingPanel({
  league,
  myPdd,
  match,
  inQueue,
  busy,
  sortedRanked,
  run,
  onOpenProfile,
}: Props) {
  return (
    <div className={styles.list}>
      <p className={styles.meta}>
        {league
          ? `Liga: ${league.name} • Seu PDD: ${myPdd}`
          : "Carregando..."}
      </p>
      {match ? (
        <div className={styles.rowInline}>
          <span className={styles.name}>
            Partida: {match.a_name}#{match.a_tag} vs {match.b_name}#
            {match.b_tag}
          </span>
          <button
            type="button"
            className={styles.button}
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await api.reportRankedResult(match.id, true);
              })
            }
          >
            Venci (+10)
          </button>
          <button
            type="button"
            className={styles.sortBtn}
            disabled={busy}
            onClick={() =>
              void run(async () => {
                await api.reportRankedResult(match.id, false);
              })
            }
          >
            Perdi (-10)
          </button>
        </div>
      ) : (
        <div className={styles.rowInline}>
          {!inQueue ? (
            <button
              type="button"
              className={styles.button}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.joinRankedQueue();
                })
              }
            >
              Entrar na Fila
            </button>
          ) : (
            <button
              type="button"
              className={styles.sortBtn}
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await api.leaveRankedQueue();
                })
              }
            >
              Sair da Fila (aguardando...)
            </button>
          )}
        </div>
      )}
      {sortedRanked.map((p) => (
        <div key={p.id} className={styles.row}>
          <button
            type="button"
            className={styles.nameButton}
            onClick={() => onOpenProfile(p.id)}
          >
            {p.username}#{p.tag}
          </button>
          <span className={styles.metaRight}>
            Nv. {p.max_level ?? 0} • {p.pdd} PDD
          </span>
        </div>
      ))}
    </div>
  );
}
