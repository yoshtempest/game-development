import { Movement } from "@/components/Game/Controls/Movement";
import { Outlet, useLocation, useNavigate } from "react-router";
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

import { lazy, Suspense, useEffect } from "react";

const Inventory = lazy(() =>
  import("@/components/Game/Navbar/ExploreNavbar/Inventory").then((m) => ({
    default: m.Inventory,
  })),
);

import { useQuests } from "@/contexts/Navbar/QuestContext";
import { usePlayer } from "@/contexts/PlayerContext";
import { useOnline } from "@/contexts/OnlineContext";
import { useBattleSocket } from "@/hooks/useBattleSocket";
import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { resolveExplorePet } from "@/utils/character/explorePet";
import { useAuth } from "@/contexts/AuthContext";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { useHungerTimer } from "@/hooks/hunger/useHungerTimer";
import { useSleepTimer } from "@/hooks/sleep/useSleepTimer";
import { useRegenTimer } from "@/hooks/player/useRegenTimer";
import { useTravelLog } from "@/hooks/scene/useTravelLog";
import { useExploreLocation } from "@/hooks/scene/useExploreLocation";
import { CombatTutorialProvider } from "@/contexts/Battle/CombatTutorialContext";
import { SocialOverlay } from "@/components/Game/Social/SocialOverlay";
import { PerformanceOverlay } from "@/components/Game/Online/PerformanceOverlay";
import { Animations } from "./Controls/Animations";
import { SaveIndicator } from "@/components/Game/Notification/SaveIndicator";
import { TouchControlsEditor } from "@/components/Game/Controls/TouchControlsEditor";

import {
  useGuildBattleSync,
  useOnlineStateSync,
  usePresencePing,
} from "./GameApp/useOnlineGameSync";
import {
  useCloudSyncOnMount,
  useGameSaveSync,
} from "./GameApp/useGameSaveSync";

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

  const { getEquippedItem, getEquippedInfo } = useEquipment();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();

  const isAdminRoute = location.pathname.startsWith("/admin");

  useHungerTimer();
  useSleepTimer();
  useRegenTimer();
  useExploreLocation();
  useTravelLog(location.pathname);

  // Presença para friendlist (servidor opcional).
  const maxLevel = Math.max(0, ...Object.values(progress).map((p) => p?.level ?? 0));
  usePresencePing({
    enabled: isAuthenticated,
    pathname: location.pathname,
    character: player.character,
    maxLevel,
  });

  useOnlineStateSync({
    connected,
    updateState,
    pathname: location.pathname,
    player,
    pet: resolveExplorePet(getEquippedInfo(player.character, "pet")),
    username: user?.username ?? undefined,
    tag: user?.tag ?? undefined,
  });

  const guildMate = online.room?.players.find((p) => p.id === online.guildId);
  useGuildBattleSync({
    connected,
    socketConnected,
    guildId: online.guildId,
    playerId: online.playerId,
    guildMate,
    pathname: location.pathname,
    locationState: location.state,
    navigate,
    send: socketSend,
    subscribe: socketSubscribe,
  });

  useEffect(() => {
    const bag = getEquippedItem(player.character, "bag");
    const bonus = bag?.bonusSlots ?? 0;
    setMaxSlots(20 + bonus);
  }, [player.character, getEquippedItem, setMaxSlots]);

  useCloudSyncOnMount({
    isAuthenticated,
    setItems,
    setQuests,
    chooseClass,
    setCharacter,
  });

  useGameSaveSync({
    pathname: location.pathname,
    items,
    quests,
    playerClass,
    character: player.character,
    progress,
    isAuthenticated,
    setItems,
    setQuests,
    chooseClass,
    setCharacter,
    refreshDailyWeekly,
  });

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
      {/* Também no admin, que testa as cartas de desbloqueio. */}
      <CharacterUnlockModal />
    </div>
  );
}
