import { INTERACTION_LABELS } from "@/data/messages";
import { PROFESSOR_ROOM_CHAIRS } from "@/maps/professorRoom/one";

type Chair = { x: number; y: number };

type ProfessorRoomInteractionDeps = {
  hasClass: boolean;
  sit: (chair: Chair) => void;
  setPopup: (message: string | null) => void;
};

export const PROFESSOR_ROOM_CHAIR_LABELS = Object.fromEntries(
  PROFESSOR_ROOM_CHAIRS.map(({ x, y }) => [
    `${x},${y}`,
    INTERACTION_LABELS.SIT,
  ]),
);

export function createProfessorRoom({
  hasClass,
  sit,
  setPopup,
}: ProfessorRoomInteractionDeps): Record<string, () => void> {
  return Object.fromEntries(
    PROFESSOR_ROOM_CHAIRS.map((chair) => [
      `${chair.x},${chair.y}`,
      () => {
        if (hasClass) sit(chair);
        else setPopup("A aula ainda não começou. Fale com a Izelândia.");
      },
    ]),
  );
}
