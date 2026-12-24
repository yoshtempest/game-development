import type { ReplayFrame } from "@/utils/types/replay";
import { HIGHLIGHT_FRAMES } from "./extractHighlightFrames";
import { getFramePlayerDamage } from "./getPeakDamageFrameIndex";

type Entry<T> = { index: number; shot: T };

/**
 * Retratos da cena, um por quadro gravado, para o destaque redesenhar a batalha
 * como ela foi. Vivem só em memória: o replay salvo continua leve.
 *
 * O destaque é uma janela em volta do maior golpe, conhecido só no fim. Por
 * isso ficam os retratos em volta do maior até agora e os mais recentes, e o
 * resto sai: luta longa não acumula milhares.
 */
export class SceneShotStore<T> {
  private readonly entries = new Map<ReplayFrame, Entry<T>>();
  private nextIndex = 0;
  private peakIndex = 0;
  private peakDamage = 0;
  private lastTime = -1;

  add(frame: ReplayFrame, shot: T): void {
    // O tempo voltou: a batalha recomeçou.
    if (frame.t < this.lastTime) this.clear();
    this.lastTime = frame.t;

    const index = this.nextIndex++;
    const damage = getFramePlayerDamage(frame);
    if (damage > this.peakDamage) {
      this.peakDamage = damage;
      this.peakIndex = index;
    }
    this.entries.set(frame, { index, shot });

    for (const [key, entry] of this.entries) {
      const isRecent = index - entry.index < HIGHLIGHT_FRAMES;
      const isNearPeak =
        Math.abs(entry.index - this.peakIndex) < HIGHLIGHT_FRAMES;
      if (!isRecent && !isNearPeak) this.entries.delete(key);
    }
  }

  get(frame: ReplayFrame): T | undefined {
    return this.entries.get(frame)?.shot;
  }

  get size(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
    this.nextIndex = 0;
    this.peakIndex = 0;
    this.peakDamage = 0;
    this.lastTime = -1;
  }
}
