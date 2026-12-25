import { useEffect } from "react";
import { useLocation } from "react-router";
import { usePlayer } from "@/contexts/PlayerContext";
import { useTransitionCtx } from "@/contexts/Transition/TransitionContext";
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { SummonedPortal } from "@/components/Game/Scenes/SummonedPortal";
import { usePortalGun } from "@/hooks/scene/portalGun/usePortalGun";
import { ExploreScene } from "@/components/Game/Scenes/Explore";
import { useQuests } from "@/contexts/Navbar/QuestContext";
import { useExitTile } from "@/hooks/scene/useExitTile";
import { useQuestWaypoints } from "@/hooks/quest/useQuestWaypoints";
import { canStepTo } from "@/gameRules/movement/levels";
import { findInteraction } from "./findInteraction";
import { PortalGunMenu } from "./PortalGunMenu";
import { SceneBaseOverlays } from "./SceneBaseOverlays";
import { useSceneEventRunner } from "./useSceneEventRunner";
import type { SceneBaseProps } from "./types";

export function SceneBase({
  scene,
  className,
  background,
  audioOverride,
  interactions,
  itemPickupTiles,
  interactionLabels,
  popup,
  setPopup,
  handleExit,
  onFinishExtra,
  tileDialogues,
  npcOverlays,
  cameraTargetOverride,
  renderWorld,
  portalCutscene,
  children,
}: SceneBaseProps) {
  const { navigateWithFade } = useTransitionCtx();
  const location = useLocation();
  const { player, setMode, setPosition } = usePlayer();
  const { quests } = useQuests();
  const { hasItem } = useInventory();
  const { closeNavbar } = useNavbar();

  const lastPage = (location.state as { from?: string } | null)?.from;

  const currentRoute = location.pathname;

  const { highlightTiles, questNpcPositions, questDirection } =
    useQuestWaypoints(scene, currentRoute);

  const spawn = scene
    ? typeof scene.initialPosition === "function"
      ? scene.initialPosition(lastPage)
      : scene.initialPosition
    : undefined;

  useExitTile({
    scene,
    player,
    quests,
    navigateWithFade,
    location,
    handleExit,
    setPopup,
    popup,
    setPosition,
  });

  useEffect(() => {
    closeNavbar();
    setMode("explore");
  }, [closeNavbar, setMode]);

  const portalGun = usePortalGun(scene);
  const { portal } = portalGun;

  const runSceneEvents = useSceneEventRunner();

  if (!scene) {
    return <div>Scene não encontrada</div>;
  }

  return (
    <div className={`Master ${className ?? ""}`}>
      <div className="SceneMap">
        <ExploreScene
          key={scene.id}
          {...scene}
          // Depois do spread: o override do feature ganha do `scene.audio`.
          audio={audioOverride ?? scene.audio}
          background={background}
          initialPosition={spawn}
          lastPage={lastPage}
          setPopup={setPopup}
          popup={popup}
          questHighlightTiles={highlightTiles}
          questNpcPositions={questNpcPositions}
          questDirection={questDirection}
          itemPickupTiles={itemPickupTiles}
          interactionKeys={Object.keys(interactions ?? {})}
          interactionLabels={interactionLabels}
          tileDialogues={tileDialogues}
          npcOverlays={npcOverlays}
          cameraTargetOverride={cameraTargetOverride}
          renderWorld={(tileSize) => (
            <>
              {renderWorld?.(tileSize)}
              {portal && (
                <SummonedPortal
                  key={`${portal.x},${portal.y},${portal.route}`}
                  x={portal.x}
                  y={portal.y}
                  tileSize={tileSize}
                />
              )}
            </>
          )}
          portalCutscene={portalCutscene ?? portalGun.phase}
          cutscene={scene.cutscene}
          onFinish={() => runSceneEvents(scene, onFinishExtra)}
          onInteract={(_, x, y) => {
            if (popup) {
              setPopup?.(null);
              return true;
            }

            if (!canStepTo(player.height, scene.heightMap, x, y)) {
              return false;
            }

            const interaction = findInteraction(interactions, player, x, y);
            if (interaction) {
              interaction();
              return true;
            }

            return false;
          }}
        />
      </div>

      <SceneBaseOverlays
        scene={scene}
        player={player}
        currentRoute={currentRoute}
        showMiniMap={hasItem("jorjao_map") && !scene.hideMiniMap}
      />

      {portalGun.isAiming && (
        <PortalGunMenu
          currentRoute={currentRoute}
          onSelect={portalGun.openPortal}
          onClose={portalGun.close}
        />
      )}

      {popup && <div className="SceneOverlay">{children}</div>}
    </div>
  );
}
