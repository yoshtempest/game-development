import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { useOnline } from "@/contexts/OnlineContext";
import { useAuth } from "@/contexts/AuthContext";
import { api, type FriendInfo, type FriendRequest, type GuildInvite, type GuildMember, type GuildMessage, type RankedLeague, type RankedMatch, type RankedPlayer } from "@/utils/api";
import { playerPath } from "@/utils/paths";

import styles from "./styles.module.css";

type Tab = "friends" | "guild" | "ranking";
type SortDir = "asc" | "desc";

const TABS: { id: Tab; label: string }[] = [
  { id: "friends", label: "Amigos" },
  { id: "guild", label: "Guilda" },
  { id: "ranking", label: "Ranking" },
];

function sortByLevel<T>(items: T[], getLevel: (item: T) => number, dir: SortDir): T[] {
  const copy = [...items];
  copy.sort((a, b) => {
    const diff = getLevel(a) - getLevel(b);
    return dir === "asc" ? diff : -diff;
  });
  return copy;
}

export function Multiplayer() {
  const online = useOnline();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("friends");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [friendQuery, setFriendQuery] = useState("");

  const [guildName, setGuildName] = useState<string | null>(null);
  const [members, setMembers] = useState<GuildMember[]>([]);
  const [guildInvites, setGuildInvites] = useState<GuildInvite[]>([]);
  const [guildMessages, setGuildMessages] = useState<GuildMessage[]>([]);
  const [guildNameInput, setGuildNameInput] = useState("");
  const [guildInviteInput, setGuildInviteInput] = useState("");
  const [chatText, setChatText] = useState("");

  const [league, setLeague] = useState<RankedLeague | null>(null);
  const [rankedPlayers, setRankedPlayers] = useState<RankedPlayer[]>([]);
  const [myPdd, setMyPdd] = useState(0);
  const [inQueue, setInQueue] = useState(false);
  const [match, setMatch] = useState<RankedMatch | null>(null);

  const inMultiplayer = online.connected;

  async function loadAll() {
    if (!inMultiplayer || !isAuthenticated) return;
    try {
      const [friendsRes, guildRes, guildInv, me, leagueRes, messagesRes] = await Promise.all([
        api.getFriends(),
        api.getGuild(),
        api.getGuildInvites(),
        api.getRankedMe(),
        api.getRankedLeague(),
        api.getGuild().then(async (g) => (g.guild ? api.getGuildMessages(0) : { messages: [] })).catch(() => ({ messages: [] })),
      ]);
      setFriends(friendsRes.friends ?? []);
      setFriendRequests(friendsRes.requests ?? []);
      setGuildName(guildRes.guild?.name ?? null);
      setMembers((guildRes.members as GuildMember[]) ?? []);
      setGuildInvites(guildInv.invites ?? []);
      setMyPdd(me.pdd ?? 0);
      setInQueue(me.inQueue);
      setMatch(me.match ?? null);
      setLeague(leagueRes.league);
      setRankedPlayers(leagueRes.players ?? []);
      setGuildMessages((messagesRes as { messages?: GuildMessage[] }).messages ?? []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao carregar");
    }
  }

  useEffect(() => { void loadAll(); }, [inMultiplayer, isAuthenticated]);
  useEffect(() => {
    if (!inMultiplayer || !isAuthenticated) return;
    const id = window.setInterval(() => { void loadAll(); }, 5000);
    return () => window.clearInterval(id);
  }, [inMultiplayer, isAuthenticated]);

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(null);
    try { await action(); await loadAll(); }
    catch (err) { setError(err instanceof Error ? err.message : "Erro"); }
    finally { setBusy(false); }
  }

  const sortedFriends = useMemo(() => sortByLevel(friends, (f) => f.maxLevel ?? 0, sortDir), [friends, sortDir]);
  const sortedMembers = useMemo(() => sortByLevel(members, (m) => m.max_level ?? 0, sortDir), [members, sortDir]);
  const sortedRanked = useMemo(() => sortByLevel(rankedPlayers, (p) => p.max_level ?? 0, sortDir), [rankedPlayers, sortDir]);

  async function sendFriendRequest() {
    setFeedback(null); setError(null);
    const m = friendQuery.trim().match(/^(.+)#(\d{6})$/);
    if (!m) { setFeedback("Use o formato Nome#123456."); return; }
    setBusy(true);
    try {
      await api.sendFriendRequest(m[1]!.trim(), m[2]!);
      setFeedback("Pedido de amizade enviado");
      setFriendQuery("");
      await loadAll();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro";
      setFeedback(msg.includes("não existe") ? "Um jogador com esse nickname e hashtag não existe." : msg);
    } finally { setBusy(false); }
  }

  if (!inMultiplayer) {
    return (
      <div className="containerOfNavbar">
        <h2>Multiplayer</h2>
        <p className={styles.muted}>Você está no modo singleplayer, conecte-se ao servidor para ver informações do modo multiplayer</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="containerOfNavbar">
        <h2>Multiplayer</h2>
        <p className={styles.muted}>Faça login para ver informações do multiplayer.</p>
        <button type="button" className={styles.button} onClick={() => void navigate("/login")}>Ir para Login</button>
      </div>
    );
  }

  return (
    <div className="containerOfNavbar">
      <h2>Multiplayer</h2>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={`tab ${tab === t.id ? "tabActive" : ""}`} onClick={() => setTab(t.id)}>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <span className={styles.label}>Nível:</span>
        <button type="button" className={`${styles.sortBtn} ${sortDir === "desc" ? styles.sortActive : ""}`} onClick={() => setSortDir("desc")}>Decrescente</button>
        <button type="button" className={`${styles.sortBtn} ${sortDir === "asc" ? styles.sortActive : ""}`} onClick={() => setSortDir("asc")}>Crescente</button>
      </div>

      {error && <p className={styles.error}>{error}</p>}
      {feedback && <p className={styles.meta}>{feedback}</p>}

      {tab === "friends" && (
        <div className={styles.list}>
          <p className={styles.meta}>Seu ID: {user?.username}#{user?.tag ?? "------"}</p>
          <div className={styles.rowInline}>
            <input className={styles.input} value={friendQuery} onChange={(e) => setFriendQuery(e.target.value)} placeholder="Nickname#123456" />
            <button type="button" className={styles.button} disabled={busy} onClick={() => void sendFriendRequest()}>Enviar pedido</button>
          </div>
          {friendRequests.length > 0 && <p className={styles.label}>Pedidos recebidos</p>}
          {friendRequests.map((r) => (
            <div key={r.id} className={styles.row}>
              <span className={styles.name}>{r.username}#{r.tag}</span>
              <div className={styles.rowInline}>
                <button type="button" className={styles.button} disabled={busy} onClick={() => void run(async () => { await api.acceptFriendRequest(r.id); })}>Aceitar</button>
                <button type="button" className={styles.sortBtn} disabled={busy} onClick={() => void run(async () => { await api.declineFriendRequest(r.id); })}>Recusar</button>
              </div>
            </div>
          ))}
          {sortedFriends.length === 0 ? <p className={styles.muted}>Nenhum amigo.</p> : sortedFriends.map((f) => (
            <div key={f.id} className={styles.row}>
              <div className={styles.left}>
                <img className={styles.face} src={playerPath(`${f.character ?? "drika"}/expressions/default.webp`)} alt="" />
                <div>
                  <p className={styles.name}>{f.username}#{f.tag}</p>
                  <p className={styles.meta}>{f.online ? `Online${f.scene ? ` • ${f.scene}` : ""}` : "Offline"}</p>
                </div>
              </div>
              <span className={styles.level}>Nv. {f.maxLevel ?? 0}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "guild" && (
        <div className={styles.list}>
          <p className={styles.meta}>{guildName ? `Guilda: ${guildName}` : "Você não está em uma guilda."}</p>
          {!guildName ? (
            <div className={styles.rowInline}>
              <input className={styles.input} value={guildNameInput} onChange={(e) => setGuildNameInput(e.target.value)} placeholder="Nome da guilda" />
              <button type="button" className={styles.button} disabled={busy || guildNameInput.trim().length < 2} onClick={() => void run(async () => { await api.createGuild(guildNameInput.trim()); setGuildNameInput(""); })}>Criar</button>
            </div>
          ) : (
            <>
              <div className={styles.rowInline}>
                <input className={styles.input} value={guildInviteInput} onChange={(e) => setGuildInviteInput(e.target.value)} placeholder="Convidar por username" />
                <button type="button" className={styles.button} disabled={busy || !guildInviteInput.trim()} onClick={() => void run(async () => { await api.inviteToGuild(guildInviteInput.trim()); setGuildInviteInput(""); })}>Convidar</button>
                <button type="button" className={styles.sortBtn} disabled={busy} onClick={() => void run(async () => { await api.leaveGuild(); })}>Sair da guilda</button>
              </div>
              {sortedMembers.map((m) => (
                <div key={m.id} className={styles.row}>
                  <span className={styles.name}>{m.username} {m.role === "owner" ? "(Líder)" : ""}</span>
                  <span className={styles.level}>Nv. {m.max_level ?? 0}</span>
                </div>
              ))}
              <p className={styles.label}>Chat</p>
              <div className={styles.chat}>
                {guildMessages.map((msg) => (
                  <div key={msg.id} className={styles.msg}><span className={styles.msgAuthor}>{msg.username}:</span><span>{msg.text}</span></div>
                ))}
              </div>
              <div className={styles.rowInline}>
                <input className={styles.input} value={chatText} onChange={(e) => setChatText(e.target.value)} placeholder="Mensagem" onKeyDown={(e) => { if (e.key === "Enter" && chatText.trim()) void run(async () => { await api.sendGuildMessage(chatText.trim()); setChatText(""); }); }} />
                <button type="button" className={styles.button} disabled={busy || !chatText.trim()} onClick={() => void run(async () => { await api.sendGuildMessage(chatText.trim()); setChatText(""); })}>Enviar</button>
              </div>
            </>
          )}
          {guildInvites.length > 0 && <p className={styles.label}>Convites de guilda</p>}
          {guildInvites.map((inv) => (
            <div key={inv.id} className={styles.row}>
              <span className={styles.name}>{inv.guild_name} (por {inv.inviter_name})</span>
              <div className={styles.rowInline}>
                <button type="button" className={styles.button} disabled={busy} onClick={() => void run(async () => { await api.acceptGuildInvite(inv.id); })}>Aceitar</button>
                <button type="button" className={styles.sortBtn} disabled={busy} onClick={() => void run(async () => { await api.declineGuildInvite(inv.id); })}>Recusar</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "ranking" && (
        <div className={styles.list}>
          <p className={styles.meta}>{league ? `Liga: ${league.name} • Seu PDD: ${myPdd}` : "Carregando..."}</p>
          {match ? (
            <div className={styles.rowInline}>
              <span className={styles.name}>Partida: {match.a_name}#{match.a_tag} vs {match.b_name}#{match.b_tag}</span>
              <button type="button" className={styles.button} disabled={busy} onClick={() => void run(async () => { await api.reportRankedResult(match.id, true); })}>Venci (+10)</button>
              <button type="button" className={styles.sortBtn} disabled={busy} onClick={() => void run(async () => { await api.reportRankedResult(match.id, false); })}>Perdi (-10)</button>
            </div>
          ) : (
            <div className={styles.rowInline}>
              {!inQueue ? (
                <button type="button" className={styles.button} disabled={busy} onClick={() => void run(async () => { await api.joinRankedQueue(); })}>Entrar na Fila</button>
              ) : (
                <button type="button" className={styles.sortBtn} disabled={busy} onClick={() => void run(async () => { await api.leaveRankedQueue(); })}>Sair da Fila (aguardando...)</button>
              )}
            </div>
          )}
          {sortedRanked.map((p) => (
            <div key={p.id} className={styles.row}>
              <span className={styles.name}>{p.username}#{p.tag}</span>
              <span className={styles.metaRight}>Nv. {p.max_level ?? 0} • {p.pdd} PDD</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
