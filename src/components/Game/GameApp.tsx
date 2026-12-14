import { Movement } from "@/components/Game/Controls/Movement";
import { Outlet, useLocation } from "react-router";
import { GameButtons } from "@/components/Game/Controls/GameButtons";
import { XPBarNotification } from "@/components/Game/Notification/XPBar";
import { HungerBarNotification } from "@/components/Game/Notification/HungerBar";
import { SleepBarNotification } from "@/components/Game/Notification/SleepBar";
import { XpProfessionNotification } from "@/components/Game/Notification/XpProfession";
import { StatusToasts } from "@/components/Game/Notification/StatusToasts";
import { ToastStack } from "@/components/Game/Notification/ToastStack";
import { MahoragaEventNotifier } from "@/components/Game/Notification/MahoragaEvent";
import { CharacterUnlockModal } from "@/components/Game/Unlock/CharacterUnlockModal";
import { PetUnlockModal } from "@/components/Game/Unlock/PetUnlockModal";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { Navbar } from "@/components/Game/Navbar/ExploreNavbar";

import { lazy, Suspense, useCallback, useEffect, useRef } from "react";

const Inventory = lazy(() =>
  import("@/components/Game/Navbar/ExploreNavbar/Inventory").then((m) => ({
    default: m.Inventory,
  })),
);
import {
  loadGame,
  saveGame,
  saveGameToCloud,
  loadGameFromCloud,
  subscribeManualSave,
} from "@/services/save/saveService";

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useOnline } from "@/contexts/OnlineContext";
import { useBattleSocket } from "@/hooks/useBattleSocket";
import { useNavigate } from "react-router";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { isCharacter } from "@/data/characters/list";
import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { useAuth } from "@/contexts/AuthContext";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useHungerTimer } from "@/hooks/hunger/useHungerTimer";
import { api } from "@/utils/api";
import { useSleepTimer } from "@/hooks/sleep/useSleepTimer";
import { useRegenTimer } from "@/hooks/player/useRegenTimer";
import { useExploreLocation } from "@/hooks/scene/useExploreLocation";
import { CombatTutorialProvider } from "@/contexts/Battle/CombatTutorialContext";
import { SocialOverlay } from "@/components/Game/Social/SocialOverlay";
import { PerformanceOverlay } from "@/components/Game/Online/PerformanceOverlay";
import { Animations } from "./Controls/Animations";
import { SaveIndicator } from "@/components/Game/Notification/SaveIndicator";
import { TouchControlsEditor } from "@/components/Game/Controls/TouchControlsEditor";

export function GameApp() {
  const { isOpen } = useInventory();
  const { isNavOpen, isClosing } = useNavbar();
  const { items, setItems, setMaxSlots } = useInventory();
  const { setQuests, refreshDailyWeekly, quests } = useQuests();

  const { chooseClass, setCharacter, player, playerClass } = usePlayer();
  const { progress } = useCharacterProgress();
  const online = useOnline();
  const { connected, updateState } = online;
  const {
    send: socketSend,
    subscribe: socketSubscribe,
    connected: socketConnected,
  } = useBattleSocket(online.roomId, online.playerId);
  const navigate = useNavigate();
  const lastBattleRouteRef = useRef<string | null>(null);

  const { getEquippedItem } = useEquipment();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const isAdminRoute = location.pathname.startsWith("/admin");

  useHungerTimer();
  useSleepTimer();
  useRegenTimer();
  useExploreLocation();

  // Presença para friendlist (servidor opcional).
  const maxLevel = Math.max(0, ...Object.values(progress).map((p) => p?.level ?? 0));
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const ping = () => {
      void api
        .updatePresence(location.pathname, player.character, maxLevel)
        .catch(() => {
          if (cancelled) return;
        });
    };
    ping();
    const id = window.setInterval(ping, 20000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [isAuthenticated, location.pathname, player.character, maxLevel]);

  useEffect(() => {
    if (!connected) return;
    updateState({
      scene: location.pathname,
      x: player.gridX,
      y: player.gridY,
      character: player.character,
      direction: player.direction,
      moving: player.moving ?? false,
      hasPeru: player.hasPeru ?? false,
      accountUsername: user?.username,
      accountTag: user?.tag ?? undefined,
    });
  }, [
    connected,
    location.pathname,
    player.gridX,
    player.gridY,
    player.character,
    player.direction,
    player.hasPeru,
    player.moving,
    updateState,
    user?.username,
    user?.tag,
  ]);

  // Co-op de guilda: o líder anuncia a batalha só para o parceiro
  // (`online.guildId`). PvP e treino continuam 1v1 e não passam por aqui.
  const guildMate = online.room?.players.find((p) => p.id === online.guildId);

  useEffect(() => {
    const path = location.pathname;
    const battleKey = ROUTE_TO_BATTLE_KEY[path];
    const isCoopBattle =
      battleKey !== undefined &&
      battleKey !== "pvp" &&
      battleKey !== "training";

    if (!isCoopBattle) {
      lastBattleRouteRef.current = null;
      return;
    }
    if (!connected || !socketConnected || !guildMate) return;
    // Quem chegou como convidado (state.battleLeaderId) não reanuncia.
    if (
      (location.state as { battleLeaderId?: string } | null)?.battleLeaderId
    ) {
      return;
    }
    if (lastBattleRouteRef.current === path) return;
    lastBattleRouteRef.current = path;
    socketSend({
      type: "battleStart",
      route: path,
      from: online.playerId,
      to: guildMate.id,
      state: location.state ?? null,
    });
  }, [
    connected,
    socketConnected,
    guildMate,
    location.pathname,
    location.state,
    online.playerId,
    socketSend,
  ]);

  // Seguidor: navega só quando o anúncio veio do parceiro de guilda e é
  // endereçado a ele. O líder vai no state para a autoridade do co-op. Por
  // assinatura: com `lastMessage` o `roomState` que chega junto engolia o
  // `battleStart` e o parceiro ficava na exploração.
  const pathnameRef = useLatestRef(location.pathname);
  useEffect(() => {
    if (!connected || !online.guildId) return;
    const guildId = online.guildId;
    const playerId = online.playerId;
    return socketSubscribe("battleStart", (msg) => {
      const from = msg.from as string | undefined;
      const to = msg.to as string | undefined;
      const route = msg.route as string | undefined;
      if (!route || to !== playerId || from !== guildId) return;
      if (route === pathnameRef.current) return;
      const state =
        msg.state && typeof msg.state === "object"
          ? (msg.state as Record<string, unknown>)
          : {};
      void navigate(route, { state: { ...state, battleLeaderId: from } });
    });
  }, [
    connected,
    online.guildId,
    online.playerId,
    socketSubscribe,
    pathnameRef,
    navigate,
  ]);

  const prevRouteRef = useRef(location.pathname);
  const didSyncRef = useRef(false);

  useEffect(() => {
    const bag = getEquippedItem(player.character, "bag");
    const bonus = bag?.bonusSlots ?? 0;
    setMaxSlots(20 + bonus);
  }, [player.character, getEquippedItem, setMaxSlots]);

  // Sync from cloud on mount
  useEffect(() => {
    if (!isAuthenticated || didSyncRef.current) return;
    didSyncRef.current = true;

    void loadGameFromCloud().then((cloud) => {
      if (!cloud) return;
      setItems(cloud.inventory);
      setQuests(cloud.quests);
      if (cloud.playerClass) chooseClass(cloud.playerClass);
      if (cloud.character && isCharacter(cloud.character)) {
        setCharacter(cloud.character);
      }
    });
  }, [isAuthenticated, setItems, setQuests, chooseClass, setCharacter]);

  const itemsRefForSave = useLatestRef(items);
  const questsRefForSave = useLatestRef(quests);
  const playerClassRef = useLatestRef(playerClass);
  const characterRef = useLatestRef(player.character);
  const isAuthenticatedRef = useLatestRef(isAuthenticated);
  const locationPathRef = useLatestRef(location.pathname);

  const persistCurrentSave = useCallback(() => {
    const pathname = locationPathRef.current;
    const skipRoutes = new Set(["/", "/home", "/tutorial", "/admin"]);
    const lastRoute =
      skipRoutes.has(pathname) || pathname.startsWith("/replay")
        ? (loadGame()?.lastRoute ?? "/jomasioEntrance")
        : pathname;

    const data = {
      lastRoute,
      inventory: itemsRefForSave.current,
      quests: questsRefForSave.current,
      playerClass: playerClassRef.current,
      character: characterRef.current,
    };

    saveGame(data);
    if (isAuthenticatedRef.current) {
      void saveGameToCloud(data);
    }
  }, [
    locationPathRef,
    itemsRefForSave,
    questsRefForSave,
    playerClassRef,
    characterRef,
    isAuthenticatedRef,
  ]);

  // Save manual (menu de saves).
  useEffect(() => subscribeManualSave(persistCurrentSave), [persistCurrentSave]);

  // Save on route change (preserva comportamento anterior).
  useEffect(() => {
    if (prevRouteRef.current === location.pathname) return;
    prevRouteRef.current = location.pathname;
    persistCurrentSave();
  }, [location.pathname, items, quests, playerClass, player.character, isAuthenticated, persistCurrentSave]);

  const chooseClassRef = useLatestRef(chooseClass);
  const setCharacterRef = useLatestRef(setCharacter);
  const setItemsRef = useLatestRef(setItems);
  const setQuestsRef = useLatestRef(setQuests);
  const refreshDailyWeeklyRef = useLatestRef(refreshDailyWeekly);

  useEffect(() => {
    const save = loadGame();

    if (save) {
      setItemsRef.current(save.inventory);
      setQuestsRef.current(save.quests);
    }

    refreshDailyWeeklyRef.current();

    if (!save) return;

    if (save.playerClass) {
      chooseClassRef.current(save.playerClass);
    }

    if (save.character && isCharacter(save.character)) {
      setCharacterRef.current(save.character);
    }
  }, [
    chooseClassRef,
    refreshDailyWeeklyRef,
    setCharacterRef,
    setItemsRef,
    setQuestsRef,
  ]);

  return (
    <div className="app">
      <CombatTutorialProvider>
        {!isAdminRoute && <Movement />}
        <Outlet />
        {!isAdminRoute && (
          <>
            <GameButtons />
            <Animations />
            <SocialOverlay />
            <TouchControlsEditor />
            {/* HUD de desempenho só no modo online (sala ativa ou reconectando). */}
            {(connected || online.reconnecting) && (
              <PerformanceOverlay channel={online.channel} />
            )}
          </>
        )}
      </CombatTutorialProvider>
      {!isAdminRoute && (
        <>
          <XPBarNotification />
          <HungerBarNotification />
          <SleepBarNotification />
          <XpProfessionNotification />
          <MahoragaEventNotifier />
          <StatusToasts />
          <SaveIndicator />
          <CharacterUnlockModal />
          <PetUnlockModal />
          <ToastStack />
          {isOpen && (
            <Suspense fallback={null}>
              <Inventory />
            </Suspense>
          )}
          {(isNavOpen || isClosing) && (
            <div className="navbarClip">
              <Navbar />
            </div>
          )}
        </>
      )}
    </div>
  );
}
