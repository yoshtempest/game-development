import { defineDialogue } from "@/data/dialogues/defineDialogue";
import { CROW_FEATHERS } from "@/data/scene/citadel";

// ── Resgate do Babidi ──

export const rickAsksRescue = defineDialogue([
  ["rickQualquer", "Você não é daqui. Ótimo. Quem é daqui já foi preso por *burp* perguntar."],
  ["protagonista", "Preso por quem?"],
  [
    "rickQualquer",
    "Evil Morty. Ele manda na Cidadela agora, e trancou o Babidi no gabinete. Diz que toxicidade daquela não se joga fora.",
  ],
  ["protagonista", "E por que você não solta ele?"],
  [
    "rickQualquer",
    "Porque eu gosto de estar vivo. Vence o Evil Morty, abre a cela e o Babidi vai com você. Todo mundo ganha, menos eu, que não prometi nada.",
  ],
]);

/** O jogador já é um Babidi: na Cidadela isso não surpreende ninguém. */
export const rickAsksRescueToBabidi = defineDialogue([
  ["rickQualquer", "Ei! Você não tava preso no gabinete do Evil Morty?"],
  ["protagonista", "Eu? Eu acabei de chegar."],
  [
    "rickQualquer",
    "Ah, é outro. Tem uns *burp* setenta de você. Então salva o seu xará: vence o Evil Morty e abre a cela.",
  ],
]);

export const rickRescueWaiting = defineDialogue([
  [
    "rickQualquer",
    "O gabinete do Evil Morty é a porta do meio. Se ele perguntar, eu nunca falei com você.",
  ],
]);

export const evilMortyDialogue = defineDialogue([
  ["evilMorty", "Você entrou sem bater. Os Ricks batiam. Depois paravam de bater."],
  ["protagonista", "Eu vim buscar o Babidi."],
  [
    "evilMorty",
    "Ele fica. O conselho dos vilões quer a toxicidade dele, e eu quero que o conselho me deva um favor.",
  ],
  ["protagonista", "Então eu vou ter que passar por cima de você."],
  ["evilMorty", "Todo mundo diz isso. É sempre a parte entediante do dia."],
]);

export const evilMortyRematch = defineDialogue([
  ["evilMorty", "Você de novo. Leva o que quiser, mas não finja que me venceu de verdade."],
]);

export const babidiFreed = defineDialogue([
  ["babidi", "Até que enfim! Três dias numa cela sem banheiro. Quem é tóxico agora, hein?"],
  ["protagonista", "Você ainda é. Vamos embora."],
  [
    "babidi",
    "Vou com você. Quem abre a minha cela tem um Babidi pro resto da vida, não tem devolução.",
  ],
]);

/** O Evil Morty já caiu, mas ninguém abriu a cela. */
export const rickAsksOpenCell = defineDialogue([
  ["rickQualquer", "Você derrubou o Evil Morty e esqueceu o *burp* Babidi preso no gabinete?"],
  ["protagonista", "Tinha alguém preso lá?"],
  ["rickQualquer", "Na cela do canto. A que tem grade. Vai lá abrir."],
]);

// ── Doofus Jerry no comando ──

export const doofusJerryDialogue = defineDialogue([
  ["doofusJerry", "Alto lá! Quem manda na Cidadela agora sou eu. O Doofus Jerry. Tem até crachá."],
  ["protagonista", "O que aconteceu com o Evil Morty?"],
  [
    "doofusJerry",
    "Você ganhou dele e foi embora. A cadeira ficou vazia, eu sentei. Foi assim que eu consegui todos os meus empregos.",
  ],
  ["protagonista", "E essa arma na sua mão?"],
  [
    "doofusJerry",
    "Uma Portal Gun! Veio com a cadeira. Leva a qualquer lugar, e não, você não pode dar uma olhada.",
  ],
  ["protagonista", "Eu ia pedir com jeito. Agora vai ser sem."],
]);

export const doofusJerryRematch = defineDialogue([
  ["doofusJerry", "Voltou pra devolver a arma? Não? Então volta pra perder. Desta vez eu treinei."],
]);

/** Quem está sem a arma (mochila cheia, ou perdida) recebe outra. */
export const doofusJerryGivesGun = defineDialogue([
  ["doofusJerry", "Você ganhou, eu sei, eu sei. Toma a Portal Gun. Eu só abri portal pro banheiro mesmo."],
]);

// ── Mente do Gato Falante ──

export const catAsksMind = defineDialogue([
  ["gatoFalante", "Miau. Cheguei por um portal e ninguém perguntou nada. Adoro este lugar."],
  ["protagonista", "O que tem para ver por aqui?"],
  [
    "gatoFalante",
    "Dois corvos numa janela, que eu respeito e não como. Um corredor que fede. E a minha cabeça, que é o melhor passeio.",
  ],
  ["protagonista", "A sua cabeça?"],
  [
    "gatoFalante",
    "Já vi todos os mundos, e eles ainda estão passando aqui dentro. Quem entra sai com a mente zerada: todo ponto que você gastou volta para gastar de novo.",
  ],
]);

export const catMindAgain = defineDialogue([
  ["gatoFalante", "Arrependido de como distribuiu seus pontos? A minha cabeça continua aberta."],
]);

export const catMindChat = defineDialogue([
  ["gatoFalante", "Pronto. Sua cabeça está arrumada. A minha, não. Cuidado com o novelo na saída."],
]);

// ── Os dois corvos ──

export const crowsAskFeathers = defineDialogue([
  ["corvoPassado", "Eu vi você chegar."],
  ["corvoFuturo", "Eu vi você ir embora."],
  ["protagonista", "E eu tô vendo dois corvos falando."],
  [
    "corvoPassado",
    "Perdemos três penas na Cidadela. Sem elas eu esqueço o que já foi.",
  ],
  ["corvoFuturo", "E eu não vejo o que vem. Traga as três e voaremos com você."],
  ["corvoPassado", CROW_FEATHERS[0]!.hint],
]);

/** `found` = penas já achadas. */
export function getCrowsWaiting(found: number) {
  return defineDialogue([
    ["corvoFuturo", "Ainda falta pena. Eu veria isso até sem elas."],
    ["corvoPassado", CROW_FEATHERS[found]?.hint ?? CROW_FEATHERS[0]!.hint],
  ]);
}

export const crowsJoin = defineDialogue([
  ["corvoPassado", "As três. Agora eu lembro de tudo."],
  ["corvoFuturo", "E eu já sabia que você conseguiria. Mais ou menos."],
  ["corvoPassado", "Um guarda o passado, o outro, o futuro."],
  ["corvoFuturo", "Juntos, nos separamos só do chão. Suba quando quiser."],
]);

export const crowsChat = defineDialogue([
  ["corvoFuturo", "Já estamos com você. Aqui é só a janela por onde a gente olha."],
]);

// ── Moradores ──

export const mortyToxicoBefore = defineDialogue([
  ["mortyToxico", "A-ai, cara, não fala com ele! Ele é a parte ruim do Rick, e eu sou a parte medrosa do Morty!"],
  ["protagonista", "E onde ficou a parte corajosa?"],
  ["mortyToxico", "L-lá fora. Feliz. Sem mim."],
]);

export const mortyToxicoAfter = defineDialogue([
  ["mortyToxico", "V-você derreteu ele! Só que ele já tá se juntando de novo ali na lama..."],
]);
