type DeviceText = { keyboard: string; touch: string };

/** Dicas da primeira exploração, por aparelho. */
export const CONTROLS_HINTS = {
  move: {
    keyboard: "Ande com W A S D ou as setas",
    touch: "Arraste o direcional à esquerda para andar",
  },
  interact: {
    keyboard: "Chegue perto e aperte L para falar, pegar e abrir. ESC abre o menu",
    touch: "Chegue perto e toque em L para falar, pegar e abrir",
  },
} as const satisfies Record<string, DeviceText>;

/** "Faça o L" sozinho não diz a ninguém o que apertar. */
export const HOME_CONTINUE_HINT: DeviceText = {
  keyboard: "W e S escolhem, L ou Enter confirma",
  touch: "toque na opção ou use o botão L",
};
