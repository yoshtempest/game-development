import type { ReplayData } from "@/utils/types/replay";
import { HudPlayer } from "@/components/Game/Battle/Replay/HudPlayer";
import { HudNpc } from "@/components/Game/Battle/Replay/HudNpc";
import { ReplayGameLayer } from "@/components/Game/Battle/Replay/GameLayer";
import { getReplayLayout } from "@/utils/replay/replayLayout";
import styles from "@/components/Game/Battle/Replay/styles.module.css";
import type { ReplayFrame } from "@/utils/types/replay";
import { ReplayBackground } from "@/components/Game/Battle/Replay/Background";
import { DOMAIN_EXPANSION_UNLOCK_LEVEL } from "@/data/characters/unlockLevels";
import { isDomainExpansionUnlocked } from "@/gameRules/player/abilityUnlock";

type Props = {
  replay: ReplayData;
  frame: ReplayFrame;
  viewport: ReplayViewportSize;
};

export function ReplayViewport({ replay, frame, viewport }: Props) {
  const layout = getReplayLayout(viewport.width, viewport.height);

  return (
    <div className={styles.vp}>
      <ReplayBackground background={replay.background} />

      <ReplayGameLayer replay={replay} frame={frame} layout={layout} />

      <HudPlayer
        pchar={frame.pchar}
        php={frame.php}
        pmaxhp={frame.pmaxhp}
        pshield={frame.pshield}
        del={frame.del}
        hits={frame.hits}
        showDelicia={isDomainExpansionUnlocked(
          replay.playerCharacter,
          // Replay antigo não guardou o nível: mostra, como sempre mostrou.
          replay.playerLevel ?? DOMAIN_EXPANSION_UNLOCK_LEVEL,
        )}
        blockGauge={frame.blockGauge}
        blockLimit={frame.blockLimit}
      />

      <HudNpc
        npcType={replay.npcType}
        npcLevel={replay.npcLevel}
        nhp={frame.nhp}
        nmaxhp={frame.nmaxhp}
      />
    </div>
  );
}
