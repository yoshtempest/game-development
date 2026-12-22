import { useEffect, useState } from "react";

import { getCharacterName } from "@/data/options/characters";
import { api, type PlayerProfile as Profile } from "@/utils/api";
import { formatTime } from "@/utils/formatDuration";

import styles from "./styles.module.css";

type Props = { playerId: number; onClose: () => void };

/** Perfil público de outro jogador: ranking, tempo de jogo e níveis. */
export function PlayerProfile({ playerId, onClose }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getPlayerProfile(playerId)
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Erro ao carregar");
      });
    return () => {
      cancelled = true;
    };
  }, [playerId]);

  const levels = Object.entries(profile?.levels ?? {}).sort(
    ([, a], [, b]) => b - a,
  );

  return (
    <div className={styles.panel} role="dialog" aria-label="Perfil do jogador">
      <div className={styles.header}>
        <h3 className={styles.title}>
          {profile ? `${profile.username}#${profile.tag ?? "------"}` : "Perfil"}
        </h3>
        <button type="button" className={styles.close} onClick={onClose}>
          Fechar
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {!profile && !error && <p className={styles.muted}>Carregando...</p>}

      {profile && (
        <>
          <p className={styles.line}>
            Ranking no servidor: {profile.rank}º ({profile.pdd} PDD)
          </p>
          <p className={styles.line}>
            Tempo de jogo:{" "}
            {profile.playTime == null
              ? "ainda não sincronizado"
              : formatTime(Math.floor(profile.playTime))}
          </p>
          {levels.length === 0 ? (
            <p className={styles.muted}>
              Os níveis aparecem depois que este jogador salvar na nuvem.
            </p>
          ) : (
            <ul className={styles.levels}>
              {levels.map(([id, level]) => (
                <li key={id} className={styles.level}>
                  <span>{getCharacterName(id as CharacterId)}</span>
                  <span>Nv. {level}</span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
