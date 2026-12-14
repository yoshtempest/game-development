import { type Request, type Response } from "express";
import express from "express";
import {
  addGuildMember,
  countGuildMembers,
  db,
  deleteGuild,
  findUserByUsernameLike,
  getGuildById,
  getGuildForUser,
  getGuildMember,
  getInviteById,
  insertGuild,
  insertGuildInvite,
  insertGuildMessage,
  listGuildMembers,
  listGuildMessages,
  listPendingInvitesForUser,
  removeGuildMember,
  setInviteStatus,
} from "../db.js";
import { authMiddleware, type AuthPayload } from "../middleware/auth.js";

const router = express.Router();
const MAX_MEMBERS = 20;

function authUserId(req: Request): number {
  return (req as Request & { user: AuthPayload }).user.userId;
}

router.get("/me", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const guild = getGuildForUser.get(userId) as
    | { id: number; name: string; owner_id: number; created_at: string }
    | undefined;
  if (!guild) {
    res.json({ guild: null });
    return;
  }
  const members = listGuildMembers.all(guild.id);
  res.json({ guild, members });
});

router.post("/", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const name = String(req.body?.name ?? "").trim();
  if (!name || name.length < 2 || name.length > 40) {
    res.status(400).json({ error: "Nome da guilda deve ter entre 2 e 40 caracteres" });
    return;
  }
  const existing = getGuildMember.get(userId);
  if (existing) {
    res.status(409).json({ error: "Você já está em uma guilda" });
    return;
  }

  const tx = db.transaction(() => {
    const result = insertGuild.run(name, userId);
    const guildId = Number(result.lastInsertRowid);
    addGuildMember.run(guildId, userId, "owner");
    return guildId;
  });
  const guildId = tx();
  const guild = getGuildById.get(guildId);
  const members = listGuildMembers.all(guildId);
  res.status(201).json({ guild, members });
});

router.post("/leave", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const membership = getGuildMember.get(userId) as
    | { guild_id: number; user_id: number; role: string }
    | undefined;
  if (!membership) {
    res.status(400).json({ error: "Você não está em uma guilda" });
    return;
  }

  const tx = db.transaction(() => {
    removeGuildMember.run(userId);
    const remaining = listGuildMembers.all(membership.guild_id) as Array<{
      id: number;
      role: string;
    }>;
    if (remaining.length === 0) {
      deleteGuild.run(membership.guild_id);
      return;
    }
    const ownerStillThere = remaining.some((m) => m.role === "owner");
    if (!ownerStillThere) {
      // promove o membro mais antigo (já ordenado por joined_at)
      db.prepare("UPDATE guild_members SET role='owner' WHERE guild_id = ? AND user_id = ?").run(
        membership.guild_id,
        remaining[0]!.id,
      );
      db.prepare("UPDATE guilds SET owner_id = ? WHERE id = ?").run(
        remaining[0]!.id,
        membership.guild_id,
      );
    }
  });
  tx();
  res.json({ ok: true });
});

router.post("/invite", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const username = String(req.body?.username ?? "").trim();
  if (!username) {
    res.status(400).json({ error: "username é obrigatório" });
    return;
  }
  const membership = getGuildMember.get(userId) as { guild_id: number } | undefined;
  if (!membership) {
    res.status(400).json({ error: "Você não está em uma guilda" });
    return;
  }
  const countRow = countGuildMembers.get(membership.guild_id) as { count: number };
  if (countRow.count >= MAX_MEMBERS) {
    res.status(400).json({ error: "A guilda já tem 20 integrantes" });
    return;
  }
  const invitee = findUserByUsernameLike.get(username) as
    | { id: number; username: string }
    | undefined;
  if (!invitee) {
    res.status(404).json({ error: "Usuário não encontrado" });
    return;
  }
  if (invitee.id === userId) {
    res.status(400).json({ error: "Você não pode convidar a si mesmo" });
    return;
  }
  const inviteeMembership = getGuildMember.get(invitee.id);
  if (inviteeMembership) {
    res.status(409).json({ error: "Esse usuário já está em uma guilda" });
    return;
  }
  insertGuildInvite.run(membership.guild_id, userId, invitee.id);
  res.json({ ok: true });
});

router.get("/invites", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const invites = listPendingInvitesForUser.all(userId);
  res.json({ invites });
});

router.post("/invites/:id/accept", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const inviteId = Number(req.params.id);
  const invite = getInviteById.get(inviteId) as
    | { id: number; guild_id: number; invitee_id: number; status: string }
    | undefined;
  if (!invite || invite.invitee_id !== userId || invite.status !== "pending") {
    res.status(404).json({ error: "Convite não encontrado" });
    return;
  }
  const existing = getGuildMember.get(userId);
  if (existing) {
    res.status(409).json({ error: "Você já está em uma guilda" });
    return;
  }
  const countRow = countGuildMembers.get(invite.guild_id) as { count: number };
  if (countRow.count >= MAX_MEMBERS) {
    res.status(400).json({ error: "A guilda já tem 20 integrantes" });
    return;
  }

  const tx = db.transaction(() => {
    addGuildMember.run(invite.guild_id, userId, "member");
    setInviteStatus.run("accepted", inviteId);
  });
  tx();
  res.json({ ok: true });
});

router.post("/invites/:id/decline", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const inviteId = Number(req.params.id);
  const invite = getInviteById.get(inviteId) as
    | { id: number; invitee_id: number; status: string }
    | undefined;
  if (!invite || invite.invitee_id !== userId || invite.status !== "pending") {
    res.status(404).json({ error: "Convite não encontrado" });
    return;
  }
  setInviteStatus.run("declined", inviteId);
  res.json({ ok: true });
});

router.get("/messages", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const membership = getGuildMember.get(userId) as { guild_id: number } | undefined;
  if (!membership) {
    res.status(400).json({ error: "Você não está em uma guilda" });
    return;
  }
  const afterId = Math.max(0, Number(req.query.afterId ?? 0) || 0);
  const messages = listGuildMessages.all(membership.guild_id, afterId);
  res.json({ messages });
});

router.post("/messages", authMiddleware, (req: Request, res: Response) => {
  const userId = authUserId(req);
  const text = String(req.body?.text ?? "").trim().slice(0, 500);
  if (!text) {
    res.status(400).json({ error: "Mensagem vazia" });
    return;
  }
  const membership = getGuildMember.get(userId) as { guild_id: number } | undefined;
  if (!membership) {
    res.status(400).json({ error: "Você não está em uma guilda" });
    return;
  }
  const result = insertGuildMessage.run(membership.guild_id, userId, text);
  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid) });
});

export default router;
