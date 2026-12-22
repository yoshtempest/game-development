import { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { useOnline } from "@/contexts/OnlineContext";
import { useAuth } from "@/contexts/AuthContext";

import styles from "./styles.module.css";
import { TABS, sortByLevel, type SortDir, type Tab } from "./multiplayerHelpers";
import { useMultiplayerData } from "./useMultiplayerData";
import { FriendsPanel } from "./FriendsPanel";
import { GuildPanel } from "./GuildPanel";
import { RankingPanel } from "./RankingPanel";
import { PlayerProfile } from "./PlayerProfile";

export function Multiplayer() {
  const online = useOnline();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("friends");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [profileId, setProfileId] = useState<number | null>(null);

  const inMultiplayer = online.connected;
  const data = useMultiplayerData(inMultiplayer, isAuthenticated);

  const sortedFriends = useMemo(
    () => sortByLevel(data.friends, (f) => f.maxLevel ?? 0, sortDir),
    [data.friends, sortDir],
  );
  const sortedMembers = useMemo(
    () => sortByLevel(data.members, (m) => m.max_level ?? 0, sortDir),
    [data.members, sortDir],
  );
  const sortedRanked = useMemo(
    () => sortByLevel(data.rankedPlayers, (p) => p.max_level ?? 0, sortDir),
    [data.rankedPlayers, sortDir],
  );

  if (!inMultiplayer) {
    return (
      <div className="containerOfNavbar">
        <h2>Multiplayer</h2>
        <p className={styles.muted}>
          Você está no modo singleplayer, conecte-se ao servidor para ver
          informações do modo multiplayer
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="containerOfNavbar">
        <h2>Multiplayer</h2>
        <p className={styles.muted}>
          Faça login para ver informações do multiplayer.
        </p>
        <button
          type="button"
          className={styles.button}
          onClick={() => void navigate("/login")}
        >
          Ir para Login
        </button>
      </div>
    );
  }

  return (
    <div className="containerOfNavbar">
      <h2>Multiplayer</h2>

      <div className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tab ${tab === t.id ? "tabActive" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className={styles.toolbar}>
        <span className={styles.label}>Nível:</span>
        <button
          type="button"
          className={`${styles.sortBtn} ${sortDir === "desc" ? styles.sortActive : ""}`}
          onClick={() => setSortDir("desc")}
        >
          Decrescente
        </button>
        <button
          type="button"
          className={`${styles.sortBtn} ${sortDir === "asc" ? styles.sortActive : ""}`}
          onClick={() => setSortDir("asc")}
        >
          Crescente
        </button>
      </div>

      {data.error && <p className={styles.error}>{data.error}</p>}
      {data.feedback && <p className={styles.meta}>{data.feedback}</p>}

      {profileId != null && (
        <PlayerProfile
          key={profileId}
          playerId={profileId}
          onClose={() => setProfileId(null)}
        />
      )}

      {tab === "friends" && (
        <FriendsPanel
          username={user?.username}
          tag={user?.tag}
          friendQuery={data.friendQuery}
          setFriendQuery={data.setFriendQuery}
          sendFriendRequest={data.sendFriendRequest}
          busy={data.busy}
          friendRequests={data.friendRequests}
          sortedFriends={sortedFriends}
          run={data.run}
          onOpenProfile={setProfileId}
        />
      )}

      {tab === "guild" && (
        <GuildPanel
          guildName={data.guildName}
          guildNameInput={data.guildNameInput}
          setGuildNameInput={data.setGuildNameInput}
          guildInviteInput={data.guildInviteInput}
          setGuildInviteInput={data.setGuildInviteInput}
          chatText={data.chatText}
          setChatText={data.setChatText}
          sortedMembers={sortedMembers}
          guildInvites={data.guildInvites}
          guildMessages={data.guildMessages}
          busy={data.busy}
          run={data.run}
          onOpenProfile={setProfileId}
        />
      )}

      {tab === "ranking" && (
        <RankingPanel
          league={data.league}
          myPdd={data.myPdd}
          match={data.match}
          inQueue={data.inQueue}
          busy={data.busy}
          sortedRanked={sortedRanked}
          run={data.run}
          onOpenProfile={setProfileId}
        />
      )}
    </div>
  );
}
