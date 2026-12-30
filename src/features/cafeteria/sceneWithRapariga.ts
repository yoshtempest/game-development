import type { useFoodPlateEncounter } from "@/hooks/scene/foodPlateEncounter/useFoodPlateEncounter";
import type { DialogueSystem } from "@/utils/types/sceneHooks";

type Encounter = ReturnType<typeof useFoodPlateEncounter>;

/**
 * Injeta a Rapariga no mapa enquanto o encontro do prato de comida está
 * ativo. A interação só dispara o diálogo no estado `eating`; o restante do
 * comportamento (ChoiceBox etc.) é dirigido pelo hook.
 */
export function buildSceneWithRapariga(
  scene: SceneConfig | undefined,
  encounter: Encounter,
): SceneConfig | null {
  if (!scene) return null;
  if (encounter.raparigaState === "idle") return scene;
  return {
    ...scene,
    npcs: [
      ...(scene.npcs ?? []),
      ...encounter.adoptionCats.map((cat) => ({
        id: cat.id,
        src: cat.src,
        gridX: cat.gridX,
        gridY: cat.gridY,
        flipX: cat.flipX,
        size: 1.2,
      })),
      {
        id: "rapariga-encounter",
        src: encounter.raparigaSprite,
        gridX: encounter.raparigaPos.gridX,
        gridY: encounter.raparigaPos.gridY,
        flipX: encounter.raparigaFlipX,
        direction: encounter.raparigaFacing,
        size: 1.7,
        interaction: (dialogueSystem: DialogueSystem) => {
          if (encounter.raparigaState === "eating") {
            // Dispara o diálogo da Rapariga; a ChoiceBox aparece após a 3ª fala
            encounter.startRaparigaDialogue(dialogueSystem);
          }
        },
      },
    ],
  };
}
