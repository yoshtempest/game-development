import { type Request, type Response } from "express";
import express from "express";
import { db } from "../db.js";
import { authMiddleware, type AuthPayload } from "../middleware/auth.js";

const router = express.Router();

function authUserId(req: Request): number {
  return (req as Request & { user: AuthPayload }).user.userId;
}

const findUserByNameTag = db.prepare(
  "SELECT id, username, tag FROM users WHERE username = ? COLLATE NOCASE AND tag = ? LIMIT 1",
);
const getFriendship = db.prepare(
  "SELECT 1 FROM friendships WHERE user_id = ? AND friend_id = ? LIMIT 1",
);
const getPendingRequest = db.prepare(
  "SELECT id FROM friend_requests WHERE from_user_id = ? AND to_user_id = ? AND status = 'pending' LIMIT 1",
);
const insertFriendRequest = db.prepare(
  `INSERT INTO friend_requests (from_user_id, to_user_id, status)
   VALUES (?, ?, 'pending')
   ON CONFLICT(from_user_id, to_user_id) DO UPDATE SET status='pending', created_at=datetime('now')`,
);
const listIncomingRequests = db.prepare(`
  SELECT fr.id, fr.created_at, u.username, u.tag
  FROM friend_requests fr
  JOIN users u ON u.id = fr.from_user_id
  WHERE fr.to_user_id = ? AND fr.status = 'pending'
  ORDER BY fr.created_at DESC
`);
const getRequestById = db.prepare("SELECT * FROM friend_requests WHERE id = ?");
const setRequestStatus = db.prepare("UPDATE friend_requests SET status = ? WHERE id = ?");
const insertFriendship = db.prepare(
  "INSERT OR IGNORE INTO friendships (user_id, friend_id) VALUES (?, ?)",
);
const listFriends = db.prepare(`
  SELECT u.id, u.username, u.tag, p.scene, p.character, p.max_level, p.updated_at as presence_at
  FROM friendships f
  JOIN users u ON u.id = f.friend_id
  LEFT JOIN presence p ON p.user_id = u.id
  WHERE f.user_id = ?
  ORDER BY u.username COLLATE NOCASE ASC
`);
const upsertPresence = db.prepare(`
  INSERT INTO presence (user_id, scene, character, max_level, updated_at)
  VALUES (?, ?, ?, ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET
    scene = excluded.scene,
    character = excluded.character,
    max_level = excluded.max_level,
    updated_at = excluded.updated_at
`);

router.get("/", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const friends = (listFriends.all(userId) as Array<{
    id: number;
    username: string;
    tag: string | null;
    scene: string | null;
    character: string | null;
    max_level: number | null;
    presence_at: string | null;
  }>).map((f) => {
    const presenceMs = f.presence_at ? Date.parse(f.presence_at + "Z") : 0;
    const online = presenceMs > 0 && Date.now() - presenceMs < 60_000;
    return {
      id: f.id,
      username: f.username,
      tag: f.tag,
      online,
      scene: online ? f.scene : null,
      character: online ? f.character : null,
      maxLevel: f.max_level ?? 0,
    };
  });
  const requests = listIncomingRequests.all(userId);
  res.json({ friends, requests });
});

router.post("/request", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const username = String(req.body?.username ?? "").trim();
  const tag = String(req.body?.tag ?? "").trim();
  if (!username || !/^\d{6}$/.test(tag)) {
    res.status(400).json({ error: "Nickname e hashtag (6 dígitos) são obrigatórios" });
    return;
  }
  const target = findUserByNameTag.get(username, tag) as
    | { id: number; username: string; tag: string }
    | undefined;
  if (!target) {
    res.status(404).json({ error: "Um jogador com esse nickname e hashtag não existe." });
    return;
  }
  if (target.id === userId) {
    res.status(400).json({ error: "Você não pode adicionar a si mesmo." });
    return;
  }
  if (getFriendship.get(userId, target.id)) {
    res.status(409).json({ error: "Vocês já são amigos." });
    return;
  }
  const reversePending = getPendingRequest.get(target.id, userId) as { id: number } | undefined;
  if (reversePending) {
    // auto-aceita se o outro já pediu
    const tx = db.transaction(() => {
      setRequestStatus.run("accepted", reversePending.id);
      insertFriendship.run(userId, target.id);
      insertFriendship.run(target.id, userId);
    });
    tx();
    res.json({ ok: true, accepted: true });
    return;
  }
  insertFriendRequest.run(userId, target.id);
  res.json({ ok: true });
});

router.post("/requests/:id/accept", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const id = Number(req.params.id);
  const reqRow = getRequestById.get(id) as
    | { id: number; from_user_id: number; to_user_id: number; status: string }
    | undefined;
  if (!reqRow || reqRow.to_user_id !== userId || reqRow.status !== "pending") {
    res.status(404).json({ error: "Pedido não encontrado" });
    return;
  }
  const tx = db.transaction(() => {
    setRequestStatus.run("accepted", id);
    insertFriendship.run(reqRow.from_user_id, reqRow.to_user_id);
    insertFriendship.run(reqRow.to_user_id, reqRow.from_user_id);
  });
  tx();
  res.json({ ok: true });
});

router.post("/requests/:id/decline", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const id = Number(req.params.id);
  const reqRow = getRequestById.get(id) as
    | { id: number; to_user_id: number; status: string }
    | undefined;
  if (!reqRow || reqRow.to_user_id !== userId || reqRow.status !== "pending") {
    res.status(404).json({ error: "Pedido não encontrado" });
    return;
  }
  setRequestStatus.run("declined", id);
  res.json({ ok: true });
});

router.post("/presence", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const scene = typeof req.body?.scene === "string" ? req.body.scene.slice(0, 120) : null;
  const character = typeof req.body?.character === "string" ? req.body.character.slice(0, 60) : null;
  const maxLevel = typeof req.body?.maxLevel === "number" && Number.isFinite(req.body.maxLevel) ? Math.max(0, Math.floor(req.body.maxLevel)) : 0;
  upsertPresence.run(userId, scene, character, maxLevel);
  res.json({ ok: true });
});

// Aceite direto (usado pelo fluxo em tempo real após os dois confirmarem).
router.post("/accept-direct", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const username = String(req.body?.username ?? "").trim();
  const tag = String(req.body?.tag ?? "").trim();
  if (!username || !/^\d{6}$/.test(tag)) {
    res.status(400).json({ error: "Nickname e hashtag inválidos" });
    return;
  }
  const target = findUserByNameTag.get(username, tag) as { id: number } | undefined;
  if (!target) {
    res.status(404).json({ error: "Um jogador com esse nickname e hashtag não existe." });
    return;
  }
  if (target.id === userId) {
    res.status(400).json({ error: "Inválido" });
    return;
  }
  const tx = db.transaction(() => {
    insertFriendship.run(userId, target.id);
    insertFriendship.run(target.id, userId);
    // limpa pedidos pendentes entre os dois
    db.prepare("UPDATE friend_requests SET status='accepted' WHERE ((from_user_id=? AND to_user_id=?) OR (from_user_id=? AND to_user_id=?)) AND status='pending'")
      .run(userId, target.id, target.id, userId);
  });
  tx();
  res.json({ ok: true });
});

export default router;
