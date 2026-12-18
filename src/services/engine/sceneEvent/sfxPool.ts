import { SFX_KEY } from "@/data/storageKeys";

function defaultSfxVolumeReader(): number {
  try {
    const raw = localStorage.getItem(SFX_KEY);
    return raw !== null ? Number(raw) : 50;
  } catch {
    return 50;
  }
}

/**
 * Pool de áudio de uma cena. Cada instância rastreia seus timers e pausa o
 * áudio no `dispose()` para não vazar entre cenas.
 */
export class SceneSfxPool {
  private readonly getSfxVolume: () => number;
  private readonly timers: ReturnType<typeof setTimeout>[] = [];
  private readonly sfxPool = new Map<string, HTMLAudioElement>();
  private disposed = false;

  constructor(getSfxVolume: () => number = defaultSfxVolumeReader) {
    this.getSfxVolume = getSfxVolume;
  }

  get isDisposed(): boolean {
    return this.disposed;
  }

  play(src: string, volume?: number): void {
    let audio = this.sfxPool.get(src);
    if (!audio) {
      audio = new Audio(src);
      this.sfxPool.set(src, audio);
    }
    audio.pause();
    audio.currentTime = 0;

    const sfxVol = this.getSfxVolume();
    const requested = (sfxVol / 100) * (volume ?? 1);
    audio.volume = Number.isFinite(requested)
      ? Math.min(1, Math.max(0, requested))
      : 0;
    void audio.play().catch(() => {});
  }

  /** Agenda um timer e o registra para cancelamento no dispose. */
  schedule(fn: () => void, delay: number): void {
    const timer = setTimeout(() => {
      if (!this.disposed) fn();
    }, delay);
    this.timers.push(timer);
  }

  dispose(): void {
    this.disposed = true;
    this.timers.forEach(clearTimeout);
    this.timers.length = 0;
    this.sfxPool.forEach((audio) => audio.pause());
    this.sfxPool.clear();
  }
}
