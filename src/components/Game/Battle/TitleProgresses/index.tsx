import styles from "./styles.module.css";
import { useTitles } from "@/contexts/Navbar/TitleContext";
import { TITLES, type TitleId } from "@/data/titles";
import type { TitleDef, TitlesData } from "@/utils/types/player/titles";

type Props = {
  /** Progresso capturado no início da batalha: exibe só o que subiu desde então. */
  titleProgressSnapshot?: TitlesData["progress"];
};

export function TitleProgresses({ titleProgressSnapshot }: Props) {
  const { titlesData } = useTitles();

  const activeTitles = (Object.entries(TITLES) as [TitleId, TitleDef][]).filter(
    ([id]) => {
      const p = titlesData.progress[id];
      if (!p || p.current <= 0) return false;
      if (!titleProgressSnapshot) return true;
      return p.current > (titleProgressSnapshot[id]?.current ?? 0);
    },
  );

  return (
    <div className="section">
      <h2 className="sectionTitle">
        Progresso de Títulos
        <span className={styles.totalKills}>
          Total de inimigos mortos: {titlesData.totalKills}
        </span>
      </h2>
      <div className={styles.list}>
        {activeTitles.length === 0 && (
          <span className={styles.noProgress}>
            {titleProgressSnapshot
              ? "Nenhum título progrediu nesta batalha"
              : "Nenhum título em progresso ainda"}
          </span>
        )}
        {activeTitles.slice(0, 4).map(([id, def]) => {
          const prog = titlesData.progress[id];
          if (!prog) return null;
          const levelDef = def.levels[prog.level];
          if (!levelDef) return null;
          return (
            <div key={id} className={styles.progress}>
              <span className={styles.name}>{def.name}</span>
              <div className={styles.bar}>
                <div
                  className={styles.barFill}
                  style={{
                    width: `${Math.min(100, (prog.current / levelDef.count) * 100)}%`,
                  }}
                />
              </div>
              <span className={styles.count}>
                {prog.current}/{levelDef.count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
