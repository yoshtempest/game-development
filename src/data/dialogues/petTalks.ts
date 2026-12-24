/**
 * Conversas com o pet (issue #418). O pet puxa assunto, o jogador escolhe uma
 * resposta e cada escolha vale +1 ou -1 estrela de afinidade.
 *
 * A posição da resposta boa varia de propósito: se fosse sempre a primeira, a
 * conversa viraria um botão de afinidade.
 */
export type PetTalkOption = {
  text: string;
  reply: string;
  affinity: 1 | -1;
};

export type PetTalk = {
  prompt: string;
  options: readonly PetTalkOption[];
};

export const PET_TALKS: readonly PetTalk[] = [
  {
    prompt: "Na última luta eu apanhei no seu lugar. Você viu?",
    options: [
      { text: "Vi. Obrigado, de verdade.", reply: "Então valeu cada pancada.", affinity: 1 },
      { text: "Era sua obrigação.", reply: "Obrigação... entendi. Vou lembrar disso.", affinity: -1 },
      { text: "Nem reparei.", reply: "Pois é. Eu reparei que você não reparou.", affinity: -1 },
    ],
  },
  {
    prompt: "Tô com fome. Sobrou alguma coisa aí?",
    options: [
      { text: "Come depois, tenho pressa.", reply: "Pressa eu também tenho. De comer.", affinity: -1 },
      { text: "Metade do meu é seu.", reply: "Metade?! Você é o melhor humano que já me carregou.", affinity: 1 },
      { text: "Caça alguma coisa.", reply: "Olha que o mais perto de mim é você.", affinity: -1 },
    ],
  },
  {
    prompt: "Se aparecer um pet mais forte, você me troca?",
    options: [
      { text: "Depende dos atributos.", reply: "Atributos. Eu sou um número pra você.", affinity: -1 },
      { text: "Na hora.", reply: "Pelo menos é sincero. Durma de olho aberto.", affinity: -1 },
      { text: "Você não tem substituto.", reply: "Não tô chorando. É a poeira da arena.", affinity: 1 },
    ],
  },
  {
    prompt: "Por que você sempre anda na frente?",
    options: [
      { text: "Pra apanhar antes de você.", reply: "Ah. Achei que era pra se exibir.", affinity: 1 },
      { text: "Porque eu mando.", reply: "Então manda sozinho na próxima.", affinity: -1 },
      { text: "Você anda devagar.", reply: "Tenta andar com essas pernas pra ver.", affinity: -1 },
    ],
  },
  {
    prompt: "Sonhei que a gente ganhava de todo mundo.",
    options: [
      { text: "Sonho é sonho.", reply: "Obrigado por estragar o meu.", affinity: -1 },
      { text: "Então vamos fazer acontecer.", reply: "ISSO! Me aponta o primeiro!", affinity: 1 },
      { text: "Eu ganhava. Você assistia.", reply: "No meu sonho você também falava demais.", affinity: -1 },
    ],
  },
  {
    prompt: "Você tem medo de alguma coisa?",
    options: [
      { text: "De nada, eu sou brabo.", reply: "Sei. Suas mãos tremem na tela de luta.", affinity: -1 },
      { text: "De perder você.", reply: "...Tá bom. Pode ficar perto hoje.", affinity: 1 },
      { text: "Não é da sua conta.", reply: "Certo. A minha conta também fica fechada.", affinity: -1 },
    ],
  },
  {
    prompt: "Posso escolher a próxima briga?",
    options: [
      { text: "Pode. Confio em você.", reply: "Vou escolher uma bem grande. Pra gente.", affinity: 1 },
      { text: "Você só obedece.", reply: "Obedecer é diferente de caprichar.", affinity: -1 },
      { text: "Só se for fácil.", reply: "Fácil? Então não me chama.", affinity: -1 },
    ],
  },
  {
    prompt: "Me disseram que eu sou feio.",
    options: [
      { text: "Não mentiram.", reply: "Anotado, com nome e sobrenome.", affinity: -1 },
      { text: "Feio pra quem apanha.", reply: "Hahaha! Essa eu vou usar.", affinity: 1 },
      { text: "Já vi piores.", reply: "Isso era pra ajudar?", affinity: -1 },
    ],
  },
  {
    prompt: "Tô cansado. A gente pode parar um pouco?",
    options: [
      { text: "Descansa na mochila.", reply: "Lá dentro cheira a peixe velho.", affinity: -1 },
      { text: "Só mais uma luta.", reply: "Você disse isso há seis lutas.", affinity: -1 },
      { text: "Senta aqui do lado.", reply: "Cinco minutos. Dez, se tiver sombra.", affinity: 1 },
    ],
  },
  {
    prompt: "O que você fez antes de me encontrar?",
    options: [
      { text: "Eu me virava sozinho. Era pior.", reply: "Agora somos dois se virando.", affinity: 1 },
      { text: "Tinha um pet melhor.", reply: "Então vai atrás dele.", affinity: -1 },
      { text: "Longa história.", reply: "Eu tinha tempo. Você que não quis contar.", affinity: -1 },
    ],
  },
];
