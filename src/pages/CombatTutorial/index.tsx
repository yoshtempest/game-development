import { useEffect, useState } from "react";
import { useCombatTasks } from "@/hooks/tutorial/useCombatTasks";
import { useCombatTutorial } from "@/contexts/Battle/CombatTutorialContext";
import { useCutscene } from "@/hooks/interaction/cutscene/useCutscene";
import { isTouchDevice } from "@/utils/inputDevice";
import { npcPath } from "@/utils/paths";
import Talking from "@/components/Game/Interactions/Talking";
import { ChoiceBox } from "@/components/Game/Interactions/ChoiceBox";
import { BattleScene } from "@/components/Game/Scenes/Battle";
import { BattleProviders } from "@/components/Game/Battle/BattleProviders";
import { combatTutorialDialogue } from "@/data/dialogues/combatTutorial/one";
import { useKeyHints } from "@/utils/keyBindings";
import { TASKS } from "@/gameRules/tutorial/combatTasks";
import KickBack from "/assets/songs/background/battle/KickBack.mp3";
import { sceneBackgrounds } from "@/data/scene/background";
import styles from "./styles.module.css";

export default function CombatTutorial() {
  const [showTutorial, setShowTutorial] = useState(false);

  const cutscene = useCutscene({
    dialogue: combatTutorialDialogue,
    onFinish: () => setShowTutorial(true),
  });

  if (!showTutorial) {
    const dialogue = cutscene.dialogue;
    return (
      <div
        className="Master"
        style={{ backgroundImage: `url(${sceneBackgrounds.CombatTutorial})` }}
      >
        {dialogue && (
          <Talking
            name={dialogue.name}
            message={dialogue.message}
            src={dialogue.src}
          />
        )}

        {cutscene.isSkipPromptOpen && (
          <ChoiceBox
            prompt="Tem certeza que deseja pular a cutscene?"
            options={["Sim", "Não"]}
            onSelect={(index) =>
              index === 0 ? cutscene.confirmSkip() : cutscene.cancelSkip()
            }
          />
        )}
      </div>
    );
  }

  return (
    <BattleProviders>
      <BattleScene
        npcType="dummy"
        redirectTo="/home"
        victoryDescription="Você derrotou o boneco de treino!"
        background={sceneBackgrounds.CombatTutorial}
        audioSrc={KickBack}
      >
        <CombatTutorialTasks />
      </BattleScene>
    </BattleProviders>
  );
}

function CombatTutorialTasks() {
  const { instruction, getTaskStatus, currentTask } = useCombatTasks();
  const { setHighlightedControl } = useCombatTutorial();
  const { loose } = useKeyHints();

  useEffect(() => {
    const map: Record<string, string | null> = {
      moveLeft: "left",
      moveRight: "right",
      jump: "up",
      attack: "confirm",
      crounch: "down",
      block: "cancel",
      charge: "confirm",
      done: null,
    };
    setHighlightedControl(map[currentTask] ?? null);
    return () => setHighlightedControl(null);
  }, [currentTask, setHighlightedControl]);

  return (
    <>
      <div className={styles.backdrop} />
      <div className={styles.overlay}>
        <div className={styles.taskBox}>
          <img
            loading="lazy"
            decoding="async"
            className={styles.image}
            src={npcPath("/surica/default.webp")}
          />
          <p className={styles.taskText}>
            {(isTouchDevice() && instruction.touchText) ||
              loose(instruction.text)}
          </p>
        </div>

        <div className={styles.steps}>
          {TASKS.map((t) => {
            const status = getTaskStatus(t);
            return (
              <div
                key={t}
                className={`${styles.dot} ${status === "done" ? styles.dotDone : ""} ${status === "active" ? styles.dotActive : ""}`}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}
