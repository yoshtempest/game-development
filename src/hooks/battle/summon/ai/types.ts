import type { ParryGrade } from "@/gameRules/battle/parry";
import type { NpcBlind } from "@/utils/types/battle/npcControl";
import type { PetBlind } from "@/gameRules/battle/petSkill/blind";
import type { DamageKind } from "@/utils/types/battle/damageKind";
import type { NewPlayerStatus } from "@/utils/types/battle/status";

export type Props = {
  summons: SummonedNpc[];
  setSummons: React.Dispatch<React.SetStateAction<SummonedNpc[]>>;
  isPaused: boolean;
  playerX: number;
  playerY: number;
  playerClass: PlayerClass;
  playerCharacter: CharacterId;
  npcLevel: number;
  difficulty: NpcDifficulty;
  damagePlayer: (
    damage: number,
    damageKind?: DamageKind,
    attackerX?: number,
  ) => ParryGrade | null;
  spawnDamageRef: React.RefObject<
    (value: number, x: number, y: number, type: DamageType) => void
  >;
  timeRef: React.RefObject<TimeEffect[]>;
  freezeUntilRef?: React.RefObject<number>;
  /**
   * Aplica status no player (grito de summon, `SUMMON_SHOUTS`). Opcional: sem
   * ele o grito ainda causa dano, só não aplica o status.
   */
  applyStatus?: (status: NewPlayerStatus) => void;
  /** Chamado quando um summon inimigo morre (hp <= 0) por qualquer fonte. */
  onSummonKilled?: () => void;
  rootedSummonsUntilRef?: React.RefObject<Record<string, number>>;
  honoredFleeRef?: React.RefObject<boolean>;
  /**
   * Cegueira do Tornado de Terra (pet Peru) por summon (id → cegueira): o
   * golpe do summon cego pode sair como "miss".
   */
  petBlindRef?: React.RefObject<Record<string, PetBlind>>;
  /** Zona da Bomba de Fumaça: cega todo inimigo que estiver nela. */
  npcBlindRef?: React.RefObject<NpcBlind | null>;
  /** Fim da confusão de todos os summons (ms): andam ao contrário e erram. */
  confusedUntilRef?: React.RefObject<number>;
};
