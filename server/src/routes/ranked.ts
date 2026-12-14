import { type Request, type Response } from "express";
import express from "express";
import { db } from "../db.js";
import { authMiddleware, type AuthPayload } from "../middleware/auth.js";

const router = express.Router();

function authUserId(req: Request): number {
  return (req as Request & { user: AuthPayload }).user.userId;
}

type League = { id: number; name: string; min: number; max: number | null };

const LEAGUES: League[] = [
  { id: 1, name: "Madeira", min: 0, max: 100 },
  { id: 2, name: "Ferro", min: 100, max: 250 },
  { id: 3, name: "Ouro", min: 250, max: 500 },
  { id: 4, name: "Diamante", min: 500, max: 750 },
  { id: 5, name: "Mestre", min: 750, max: 1000 },
  { id: 6, name: "Grão-Mestre", min: 1000, max: 1250 },
  { id: 7, name: "Desafiante", min: 1250, max: 1500 },
  { id: 8, name: "πk Lendária", min: 1500, max: null },
];

function getLeague(pdd: number): League {
  for (let i = LEAGUES.length - 1; i >= 0; i--) {
    const l = LEAGUES[i]!;
    if (pdd >= l.min) return l;
  }
  return LEAGUES[0]!;
}

const getUserPdd = db.prepare("SELECT id, username, tag, pdd FROM users WHERE id = ?");
const upsertQueue = db.prepare(`
  INSERT INTO ranked_queue (user_id, pdd, league, queued_at)
  VALUES (?, ?, ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET pdd=excluded.pdd, league=excluded.league, queued_at=datetime('now')
`);
const deleteQueue = db.prepare("DELETE FROM ranked_queue WHERE user_id = ?");
const getQueue = db.prepare("SELECT * FROM ranked_queue WHERE user_id = ?");
const findOpponent = db.prepare(`
  SELECT q.user_id, q.pdd, q.league, u.username, u.tag
  FROM ranked_queue q
  JOIN users u ON u.id = q.user_id
  WHERE q.user_id != ? AND ABS(q.league - ?) <= 1
  ORDER BY ABS(q.pdd - ?) ASC, q.queued_at ASC
  LIMIT 1
`);
const insertMatch = db.prepare(`
  INSERT INTO ranked_matches (player_a, player_b, status) VALUES (?, ?, 'pending')
`);
const getPendingMatchForUser = db.prepare(`
  SELECT m.*, a.username as a_name, a.tag as a_tag, b.username as b_name, b.tag as b_tag
  FROM ranked_matches m
  JOIN users a ON a.id = m.player_a
  JOIN users b ON b.id = m.player_b
  WHERE (m.player_a = ? OR m.player_b = ?) AND m.status = 'pending'
  ORDER BY m.id DESC LIMIT 1
`);
const getMatchById = db.prepare("SELECT * FROM ranked_matches WHERE id = ?");
const setMatchWinner = db.prepare("UPDATE ranked_matches SET winner_id = ?, status = 'done' WHERE id = ?");
const addPdd = db.prepare("UPDATE users SET pdd = MAX(0, COALESCE(pdd,0) + ?) WHERE id = ?");
const listLeaguePlayers = db.prepare(`
  SELECT u.id, u.username, u.tag, COALESCE(u.pdd,0) as pdd, COALESCE(p.max_level, 0) as max_level
  FROM users u
  LEFT JOIN presence p ON p.user_id = u.id
  WHERE COALESCE(u.pdd,0) >= ? AND (? IS NULL OR COALESCE(u.pdd,0) < ?)
  ORDER BY COALESCE(u.pdd,0) DESC, u.username ASC
  LIMIT 50
`);
const leaderboard = db.prepare(`
  SELECT id, username, tag, COALESCE(pdd,0) as pdd
  FROM users
  ORDER BY COALESCE(pdd,0) DESC, id ASC
  LIMIT 20
`);

router.get("/me", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const user = getUserPdd.get(userId) as { id:number; username:string; tag:string|null; pdd:number } | undefined;
  const pdd = user?.pdd ?? 0;
  const league = getLeague(pdd);
  const queue = getQueue.get(userId);
  const match = getPendingMatchForUser.get(userId, userId);
  res.json({ pdd, league, inQueue: Boolean(queue), match: match ?? null });
});

router.get("/league", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const user = getUserPdd.get(userId) as { pdd:number } | undefined;
  const pdd = user?.pdd ?? 0;
  const league = getLeague(pdd);
  const players = listLeaguePlayers.all(league.min, league.max, league.max);
  res.json({ league, players });
});

router.get("/leaderboard", authMiddleware, (_req: Request, res: Response) => {
  const players = leaderboard.all();
  res.json({ players });
});

router.post("/queue/join", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const user = getUserPdd.get(userId) as { pdd:number } | undefined;
  const pdd = user?.pdd ?? 0;
  const league = getLeague(pdd);

  const result = db.transaction(() => {
    // já tem match pendente?
    const existingMatch = getPendingMatchForUser.get(userId, userId);
    if (existingMatch) return { match: existingMatch, queued: false };

    upsertQueue.run(userId, pdd, league.id);
    const opp = findOpponent.get(userId, league.id, pdd) as
      | { user_id:number; username:string; tag:string|null; pdd:number }
      | undefined;
    if (!opp) return { match: null, queued: true };

    // cria match e remove ambos da fila
    const info = insertMatch.run(userId, opp.user_id);
    deleteQueue.run(userId);
    deleteQueue.run(opp.user_id);
    const match = db.prepare(`
      SELECT m.*, a.username as a_name, a.tag as a_tag, b.username as b_name, b.tag as b_tag
      FROM ranked_matches m
      JOIN users a ON a.id = m.player_a
      JOIN users b ON b.id = m.player_b
      WHERE m.id = ?
    `).get(Number(info.lastInsertRowid));
    return { match, queued: false };
  })();

  res.json(result);
});

router.post("/queue/leave", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  deleteQueue.run(userId);
  res.json({ ok: true });
});

router.get("/queue/status", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const match = getPendingMatchForUser.get(userId, userId);
  const queue = getQueue.get(userId);
  res.json({ inQueue: Boolean(queue), match: match ?? null });
});

router.post("/match/:id/result", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const matchId = Number(req.params.id);
  const won = Boolean(req.body?.won);
  const match = getMatchById.get(matchId) as
    | { id:number; player_a:number; player_b:number; winner_id:number|null; status:string }
    | undefined;
  if (!match || match.status !== "pending" || (match.player_a !== userId && match.player_b !== userId)) {
    res.status(404).json({ error: "Partida não encontrada" });
    return;
  }

  // simples: primeiro report define vencedor; idempotente
  const tx = db.transaction(() => {
    const fresh = getMatchById.get(matchId) as typeof match;
    if (fresh.status !== "pending") return;
    const winnerId = won ? userId : (userId === match.player_a ? match.player_b : match.player_a);
    const loserId = winnerId === match.player_a ? match.player_b : match.player_a;
    setMatchWinner.run(winnerId, matchId);
    addPdd.run(10, winnerId);
    addPdd.run(-10, loserId);
  });
  tx();
  res.json({ ok: true });
});

export default router;
