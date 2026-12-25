import { useMemo } from "react";
import { useLocation } from "react-router";

import { useFlags } from "@/contexts/FlagContext";

import Talking from "@/components/Game/Interactions/Talking";
import { SceneBase } from "@/components/Game/Scenes/Base";
import { NewPlaceWorld } from "@/components/Game/Scenes/NewPlace";
import { NpcNameTag } from "@/components/Game/Scenes/NewPlace/NpcNameTag";
import placeStyles from "@/components/Game/Scenes/NewPlace/styles.module.css";

import { createNewPlaceScene, type SolidTile } from "@/scenes/newPlace";
import { createConditionalTile } from "@/scenes/shared/factories";
import {
  FOOTBALLCOURT_ROUTES,
  JOMASIO_ENTRANCE_ROUTES,
} from "@/scenes/shared/routes";
import { INTERACTION_LABELS } from "@/data/messages";
import { getNewPlace, type NewPlace } from "@/data/scene/newPlaces";
import type { SceneNPCData } from "@/utils/types/maps/exploreScene";

const NO_NPCS: SceneNPCData[] = [];
const NO_SOLIDS: SolidTile[] = [];

type Props = {
  place: NewPlace;
  /** Precisa ser estável (`useMemo`): entra na montagem da cena. */
  npcs?: SceneNPCData[];
  /** Nome no chão de cada NPC, pelo `id` dele. */
  npcNames?: Partial<Record<string, string>>;
  /** Móveis e objetos que o jogador não atravessa, além dos NPCs. */
  solids?: readonly SolidTile[];
  /** Onde o jogador nasce, quando o meio da cena está ocupado. */
  spawn?: ExplorePosition;
  interactions?: Record<string, () => void>;
  interactionLabels?: Record<string, string>;
  popup?: string | null;
  setPopup?: (message: string | null) => void;
  /** Passagem que ainda não abriu: rota → por que não abre. */
  lockedDoors?: Record<string, string>;
  className?: string;
  renderWorld?: (tileSize: number) => React.ReactNode;
  children?: React.ReactNode;
};

/** Cena padrão de um lugar novo; o conteúdo próprio de cada um entra por fora. */
export function NewPlaceScene({
  place,
  npcs = NO_NPCS,
  npcNames,
  solids = NO_SOLIDS,
  spawn,
  interactions,
  interactionLabels,
  popup = null,
  setPopup,
  lockedDoors,
  className,
  renderWorld,
  children,
}: Props) {
  const location = useLocation();
  const { hasFlag } = useFlags();

  // Quem veio de dentro (loja → Bocaina) voltaria para dentro ao sair: só vale
  // a origem que não é outro lugar novo. Aberto direto pela URL, cai na
  // história, e a entrada da escola sai do mapa depois do capítulo 1.
  const from = (location.state as { from?: string } | null)?.from;
  const exitRoute =
    place.parent ??
    place.entrance ??
    (from && !getNewPlace(from)
      ? from
      : hasFlag("chapterOne")
        ? FOOTBALLCOURT_ROUTES.ONE
        : JOMASIO_ENTRANCE_ROUTES.ONE);

  // Mapa novo devolve o jogador ao início, então ele só pode mudar quando um
  // obstáculo muda de lugar, e não quando um NPC ganha outra fala.
  const solidsKey = JSON.stringify([
    ...solids.map(({ x, y }) => ({ x, y })),
    ...npcs.map(({ gridX, gridY }) => ({ x: gridX, y: gridY })),
  ]);
  const base = useMemo(
    () =>
      createNewPlaceScene(
        place,
        exitRoute,
        JSON.parse(solidsKey) as SolidTile[],
        spawn,
      ),
    [place, exitRoute, solidsKey, spawn],
  );

  const scene = useMemo<SceneConfig>(
    () => ({
      ...base,
      npcs,
      tiles: base.tiles?.map((tile) => {
        const reason = tile.route && lockedDoors?.[tile.route];
        return reason
          ? createConditionalTile(tile.x, tile.y, () => null, {
              blockedMessage: reason,
            })
          : tile;
      }),
    }),
    [base, npcs, lockedDoors],
  );

  const labels = useMemo(
    () => ({
      ...Object.fromEntries(
        npcs
          .filter(({ interaction }) => interaction)
          .map(({ gridX, gridY }) => [
            `${gridX},${gridY}`,
            INTERACTION_LABELS.TALK,
          ]),
      ),
      ...interactionLabels,
    }),
    [npcs, interactionLabels],
  );

  return (
    <>
      <SceneBase
        scene={scene}
        className={
          className ?? (place.background ? undefined : placeStyles.blank)
        }
        background={place.background}
        interactions={interactions}
        interactionLabels={labels}
        popup={popup}
        setPopup={setPopup}
        renderWorld={(tileSize) => (
          <>
            <NewPlaceWorld place={place} tileSize={tileSize} />
            {npcs.map(({ id, gridX, gridY }) => {
              const name = id && npcNames?.[id];
              return (
                name && (
                  <NpcNameTag
                    key={id}
                    gridX={gridX}
                    gridY={gridY}
                    tileSize={tileSize}
                    name={name}
                  />
                )
              );
            })}
            {renderWorld?.(tileSize)}
          </>
        )}
      />
      {popup && <Talking name="Sistema" message={popup} />}
      {children}
    </>
  );
}
