import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "@/contexts/AuthContext";
import { useStableCallback } from "@/hooks/useStableCallback";
import { api, type RankedLeague, type RankedMatch, type RankedPlayer } from "@/utils/api";
import styles from "./styles.module.css";

type Props = { onClose: () => void };

function leagueLabel(league: RankedLeague): string {
  const max = league.max == null ? "+" : `-${league.max}`;
  return `${league.name} (${league.min}${max})`;
}

export function RankedPanel({ onClose }: Props) {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [pdd, setPdd] = useState(0);
  const [league, setLeague] = useState<RankedLeague | null>(null);
  const [players, setPlayers] = useState<RankedPlayer[]>([]);
  const [inQueue, setInQueue] = useState(false);
  const [match, setMatch] = useState<RankedMatch | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useStableCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const [me, lg] = await Promise.all([api.getRankedMe(), api.getRankedLeague()]);
      setPdd(me.pdd);
      setLeague(me.league);
      setInQueue(me.inQueue);
      setMatch(me.match);
      setPlayers(lg.players ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar rankeada");
    }
  });

  useEffect(() => { void refresh(); }, [isAuthenticated, refresh]);
  useEffect(() => {
    if (!isAuthenticated) return;
    const id = window.setInterval(() => { void refresh(); }, 4000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, refresh]);

  async function join() {
    setBusy(true); setError(null);
    try {
      const res = await api.joinRankedQueue();
      setInQueue(res.queued);
      setMatch(res.match);
      await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
    finally { setBusy(false); }
  }

  async function leave() {
    setBusy(true); setError(null);
    try { await api.leaveRankedQueue(); setInQueue(false); await refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
    finally { setBusy(false); }
  }

  async function report(won: boolean) {
    if (!match) return;
    setBusy(true); setError(null);
    try { await api.reportRankedResult(match.id, won); setMatch(null); setInQueue(false); await refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
    finally { setBusy(false); }
  }

  return (
    <div className={styles.friendPanel}>
      <div className={styles.friendHeader}>
        <h3 className={styles.friendTitle}>Rankeada</h3>
        <button type="button" className={styles.friendClose} onClick={onClose}>X</button>
      </div>

      {!isAuthenticated ? (
        <div className={styles.friendSection}>
          <p className={styles.friendMuted}>Faça login para usar a rankeada.</p>
          <button type="button" className={styles.friendBtn} onClick={() => void navigate("/login")}>Ir para Login</button>
        </div>
      ) : (
        <>
          <p className={styles.friendMuted}>
            {user?.username ?? "Jogador"} — {pdd} PDD {league ? `• ${leagueLabel(league)}` : ""}
          </p>
          {error && <p className={styles.friendFeedback}>{error}</p>}

          {match ? (
            <div className={styles.friendSection}>
              <p className={styles.friendSectionTitle}>Partida encontrada</p>
              <p className={styles.friendName}>{match.a_name}#{match.a_tag} vs {match.b_name}#{match.b_tag}</p>
              <p className={styles.friendMuted}>Modos suportados: 1v1 (2v2/3v3 em breve). Inicie o PvP com o oponente e depois registre o resultado.</p>
              <div className={styles.friendActions}>
                <button type="button" className={styles.friendBtn} disabled={busy} onClick={() => void report(true)}>Venci (+10 PDD)</button>
                <button type="button" className={styles.friendBtnSecondary} disabled={busy} onClick={() => void report(false)}>Perdi (-10 PDD)</button>
              </div>
            </div>
          ) : (
            <div className={styles.friendActions}>
              {!inQueue ? (
                <button type="button" className={styles.friendBtn} disabled={busy} onClick={() => void join()}>Entrar na Fila</button>
              ) : (
                <button type="button" className={styles.friendBtnSecondary} disabled={busy} onClick={() => void leave()}>Sair da Fila (aguardando...)</button>
              )}
            </div>
          )}

          <div className={styles.friendSection}>
            <p className={styles.friendSectionTitle}>Jogadores na sua liga</p>
            {players.length === 0 ? <p className={styles.friendMuted}>Ninguém na sua liga ainda.</p> : players.map((p) => (
              <div key={p.id} className={styles.friendRow}>
                <span className={styles.friendName}>{p.username}#{p.tag}</span>
                <span className={styles.friendMeta}>{p.pdd} PDD</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
