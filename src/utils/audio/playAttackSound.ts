import { ATTACK_SOUNDS } from "@/data/player/attackSounds";
import { SFX_KEY } from "@/data/storageKeys";

/**
 * Grunhidos congelados pela pausa da batalha — retomados no fechamento do
 * menu. Set de elementos (não de personagem): o som que está tocando no
 * instante da pausa é o que importa, independentemente de quem o disparou.
 */
const pausedByPause = new Set<HTMLAudioElement>();

/** Todos os elementos que o personagem pode estar tocando (pool + crítico). */
function getConfigAudios(
  config: NonNullable<(typeof ATTACK_SOUNDS)[Player["character"]]>,
): HTMLAudioElement[] {
  return config.critSound
    ? [...config.sounds, config.critSound]
    : config.sounds;
}

/**
 * Toca um som de ataque aleatório do personagem, ou o som de crítico quando o
 * golpe foi crítico e o personagem tem um próprio.
 *
 * Os elementos já vêm prontos da tabela (`ATTACK_SOUNDS`, um singleton por
 * arquivo via `charactersSoundPath`): aqui só é preciso respeitar o volume
 * configurado e reiniciar o playback — sem pool local.
 */
export function playAttackSound(character: Player["character"], isCrit = false) {
  const config = ATTACK_SOUNDS[character];

  if (!config) return;

  const audio =
    (isCrit ? config.critSound : undefined) ??
    config.sounds[Math.floor(Math.random() * config.sounds.length)] ??
    null;

  if (!audio) return;

  // Religado durante a pausa: deixa de estar em `pausedByPause` — o playback
  // novo é o comportamento pós-unpause, sem ser "continuado" duas vezes.
  pausedByPause.delete(audio);

  const saved = localStorage.getItem(SFX_KEY);
  const sfxVolume = saved !== null ? Number(saved) : 50;

  audio.pause();
  audio.currentTime = 0;
  audio.volume = config.volume * (sfxVolume / 100);
  audio.play().catch(() => {});
}

/** Congela os grunhidos de ataque em curso (pausa da batalha). */
export function pauseAttackSounds() {
  for (const config of Object.values(ATTACK_SOUNDS)) {
    if (!config) continue;
    for (const audio of getConfigAudios(config)) {
      if (audio.paused || audio.ended) continue;
      audio.pause();
      pausedByPause.add(audio);
    }
  }
}

/** Retoma exatamente o que `pauseAttackSounds` congelou. */
export function resumeAttackSounds() {
  pausedByPause.forEach((audio) => {
    // Se acabou ou foi religado durante o menu, deixa como está.
    if (audio.paused && !audio.ended) audio.play().catch(() => {});
  });
  pausedByPause.clear();
}
