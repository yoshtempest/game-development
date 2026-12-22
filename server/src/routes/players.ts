import { type Request, type Response } from "express";
import express from "express";
import { db } from "../db.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

const getPublicUser = db.prepare(
  "SELECT id, username, tag, COALESCE(pdd, 0) AS pdd FROM users WHERE id = ?",
);
const getUserSave = db.prepare("SELECT data FROM saves WHERE user_id = ?");
/** Empatados dividem a posição: conta só quem tem PDD estritamente maior. */
const countAbove = db.prepare(
  "SELECT COUNT(*) AS above FROM users WHERE COALESCE(pdd, 0) > ?",
);

type PublicStats = { levels: Record<string, number>; playTime: number | null };

/**
 * O save é um JSON escrito pelo cliente, então cada campo é conferido antes de
 * sair daqui. Só níveis e tempo de jogo são públicos: inventário, missões e o
 * resto do save nunca entram na resposta.
 */
function readPublicStats(raw: string | undefined): PublicStats {
  const empty: PublicStats = { levels: {}, playTime: null };
  if (!raw) return empty;
  try {
    const save = JSON.parse(raw) as { profile?: unknown };
    const profile = save?.profile;
    if (typeof profile !== "object" || profile === null) return empty;
    const { levels, playTime } = profile as Record<string, unknown>;
    const safeLevels =
      typeof levels === "object" && levels !== null
        ? Object.fromEntries(
            Object.entries(levels)
              .filter(
                (entry): entry is [string, number] =>
                  typeof entry[1] === "number" && Number.isFinite(entry[1]),
              )
              .slice(0, 100),
          )
        : {};
    return {
      levels: safeLevels,
      playTime:
        typeof playTime === "number" && Number.isFinite(playTime)
          ? playTime
          : null,
    };
  } catch {
    return empty;
  }
}

/** Perfil público de outro jogador (issue #617). */
router.get("/:id/profile", authMiddleware, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const user = Number.isInteger(id)
    ? (getPublicUser.get(id) as
        | { id: number; username: string; tag: string | null; pdd: number }
        | undefined)
    : undefined;
  if (!user) {
    res.status(404).json({ error: "Jogador não encontrado" });
    return;
  }

  const save = getUserSave.get(user.id) as { data: string } | undefined;
  const { above } = countAbove.get(user.pdd) as { above: number };
  res.json({ ...user, rank: above + 1, ...readPublicStats(save?.data) });
});

export default router;
