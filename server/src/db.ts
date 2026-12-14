import Database from "better-sqlite3";
import type { Statement } from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "..", "data.db");

const db: Database.Database = new Database(DB_PATH);

db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS saves (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    data TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS guilds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS guild_members (
    guild_id INTEGER NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'member',
    joined_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS guild_invites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id INTEGER NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
    inviter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    invitee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(guild_id, invitee_id)
  );

  CREATE TABLE IF NOT EXISTS guild_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id INTEGER NOT NULL REFERENCES guilds(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    text TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

try {
  db.exec("ALTER TABLE users ADD COLUMN tag TEXT");
} catch {
  // já existe
}
try {
  db.exec("ALTER TABLE users ADD COLUMN pdd INTEGER NOT NULL DEFAULT 0");
} catch {
  // já existe
}
try {
  db.exec("ALTER TABLE presence ADD COLUMN max_level INTEGER NOT NULL DEFAULT 0");
} catch {
  // já existe
}

db.exec(`
  CREATE TABLE IF NOT EXISTS friend_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    to_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    UNIQUE(from_user_id, to_user_id)
  );

  CREATE TABLE IF NOT EXISTS friendships (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    friend_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, friend_id)
  );

  CREATE TABLE IF NOT EXISTS presence (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    scene TEXT,
    character TEXT,
    max_level INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ranked_queue (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    pdd INTEGER NOT NULL DEFAULT 0,
    league INTEGER NOT NULL DEFAULT 1,
    queued_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS ranked_matches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    player_a INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    player_b INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    winner_id INTEGER,
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

function ensureUserTags() {
  const rows = db.prepare("SELECT id FROM users WHERE tag IS NULL OR tag = ''").all() as { id: number }[];
  const exists = db.prepare("SELECT 1 FROM users WHERE tag = ? LIMIT 1");
  const setTag = db.prepare("UPDATE users SET tag = ? WHERE id = ?");
  for (const row of rows) {
    let tag = "";
    for (let i = 0; i < 20; i++) {
      tag = String(Math.floor(100000 + Math.random() * 900000));
      if (!exists.get(tag)) break;
    }
    setTag.run(tag, row.id);
  }
}
ensureUserTags();

const insertUser: Statement = db.prepare(
  "INSERT INTO users (username, email, password, tag) VALUES (?, ?, ?, ?)",
);

const findUserByEmail: Statement = db.prepare(
  "SELECT * FROM users WHERE email = ?",
);

const findUserByUsername: Statement = db.prepare(
  "SELECT * FROM users WHERE username = ?",
);

const findUserById: Statement = db.prepare(
  "SELECT id, username, email, tag, created_at FROM users WHERE id = ?",
);

const upsertSave: Statement = db.prepare(`
  INSERT INTO saves (user_id, data, updated_at)
  VALUES (?, ?, datetime('now'))
  ON CONFLICT(user_id) DO UPDATE SET
    data = excluded.data,
    updated_at = excluded.updated_at
`);

const getSave: Statement = db.prepare(
  "SELECT data, updated_at FROM saves WHERE user_id = ?",
);

// Guilds
const insertGuild: Statement = db.prepare("INSERT INTO guilds (name, owner_id) VALUES (?, ?)");
const getGuildById: Statement = db.prepare("SELECT * FROM guilds WHERE id = ?");
const getGuildForUser: Statement = db.prepare(`
  SELECT g.* FROM guilds g
  JOIN guild_members m ON m.guild_id = g.id
  WHERE m.user_id = ?
  LIMIT 1
`);
const listGuildMembers: Statement = db.prepare(`
  SELECT u.id, u.username, m.role, m.joined_at, COALESCE(p.max_level, 0) as max_level
  FROM guild_members m
  JOIN users u ON u.id = m.user_id
  LEFT JOIN presence p ON p.user_id = u.id
  WHERE m.guild_id = ?
  ORDER BY m.joined_at ASC
`);
const countGuildMembers: Statement = db.prepare("SELECT COUNT(*) as count FROM guild_members WHERE guild_id = ?");
const addGuildMember: Statement = db.prepare("INSERT INTO guild_members (guild_id, user_id, role) VALUES (?, ?, ?)");
const removeGuildMember: Statement = db.prepare("DELETE FROM guild_members WHERE user_id = ?");
const getGuildMember: Statement = db.prepare("SELECT * FROM guild_members WHERE user_id = ?");
const deleteGuild: Statement = db.prepare("DELETE FROM guilds WHERE id = ?");

const insertGuildInvite: Statement = db.prepare(`
  INSERT INTO guild_invites (guild_id, inviter_id, invitee_id, status)
  VALUES (?, ?, ?, 'pending')
  ON CONFLICT(guild_id, invitee_id) DO UPDATE SET status='pending', inviter_id=excluded.inviter_id, created_at=datetime('now')
`);
const listPendingInvitesForUser: Statement = db.prepare(`
  SELECT i.*, g.name as guild_name, u.username as inviter_name
  FROM guild_invites i
  JOIN guilds g ON g.id = i.guild_id
  JOIN users u ON u.id = i.inviter_id
  WHERE i.invitee_id = ? AND i.status = 'pending'
  ORDER BY i.created_at DESC
`);
const getInviteById: Statement = db.prepare("SELECT * FROM guild_invites WHERE id = ?");
const setInviteStatus: Statement = db.prepare("UPDATE guild_invites SET status = ? WHERE id = ?");

const insertGuildMessage: Statement = db.prepare("INSERT INTO guild_messages (guild_id, user_id, text) VALUES (?, ?, ?)");
const listGuildMessages: Statement = db.prepare(`
  SELECT msg.id, msg.guild_id, msg.user_id, msg.text, msg.created_at, u.username
  FROM guild_messages msg
  JOIN users u ON u.id = msg.user_id
  WHERE msg.guild_id = ? AND msg.id > ?
  ORDER BY msg.id ASC
  LIMIT 100
`);

const findUserByUsernameLike: Statement = db.prepare("SELECT id, username FROM users WHERE username = ? COLLATE NOCASE");

export type UserRow = {
  id: number;
  username: string;
  email: string;
  password: string;
  tag: string | null;
  created_at: string;
};

export {
  db,
  insertUser,
  findUserByEmail,
  findUserByUsername,
  findUserById,
  upsertSave,
  getSave,
  insertGuild,
  getGuildById,
  getGuildForUser,
  listGuildMembers,
  countGuildMembers,
  addGuildMember,
  removeGuildMember,
  getGuildMember,
  deleteGuild,
  insertGuildInvite,
  listPendingInvitesForUser,
  getInviteById,
  setInviteStatus,
  insertGuildMessage,
  listGuildMessages,
  findUserByUsernameLike,
};
