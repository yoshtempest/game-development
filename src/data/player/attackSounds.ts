import { charactersSoundPath } from "@/utils/paths/song/charactersSoundPath";

type AttackSoundConfig = {
  volume: number;
  /** Elementos de áudio pré-resolvidos (singleton por arquivo). */
  sounds: HTMLAudioElement[];
  /** Som exclusivo do golpe crítico. Ausente = o crítico usa o pool normal. */
  critSound?: HTMLAudioElement;
};

export const ATTACK_SOUNDS: Partial<
  Record<Player["character"], AttackSoundConfig>
> = {
  drika: {
    volume: 0.2,
    sounds: [charactersSoundPath("drika/normalAttack.mp3")],
  },

  marshadow: {
    volume: 0.2,
    sounds: [
      charactersSoundPath("marshadow/sword-slash-1.mp3"),
      charactersSoundPath("marshadow/sword-slash-2.mp3"),
      charactersSoundPath("marshadow/sword-slash-4.mp3"),
    ],
  },

  babidi: {
    volume: 1,
    // missile.mp3 fica fora do pool aleatório: só toca quando o míssil é disparado.
    sounds: [charactersSoundPath("babidi/attack.mp3")],
  },

  natsuki: {
    volume: 0.5,
    sounds: [
      charactersSoundPath("punch.mp3"),
      charactersSoundPath("kick.mp3")
    ],
  },

  ematron: {
    volume: 0.5,
    sounds: [
      charactersSoundPath("punch.mp3"),
      charactersSoundPath("kick.mp3")
    ],
    critSound: charactersSoundPath("ematron/critical.mp3"),
  },

  yvel: {
    volume: 0.5,
    sounds: [
      charactersSoundPath("punch.mp3"),
      charactersSoundPath("kick.mp3")
    ],
  },

  laricell: {
    volume: 1,
    sounds: [charactersSoundPath("laricell/attack.mp3")],
  },

  srGuaxinim: {
    volume: 1,
    sounds: [charactersSoundPath("srGuaxinim/ORA!.mp3")],
  },
};
