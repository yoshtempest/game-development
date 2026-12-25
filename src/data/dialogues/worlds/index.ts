import {
  defineDialogue,
  type DialogueLine,
} from "@/data/dialogues/defineDialogue";
import type { ChiefWorldId } from "@/data/scene/worldChiefs";

type WorldTalk = {
  /** O que o Doofus Rick sabe do lugar, antes de pedir a missão. */
  rumor: string;
  /** Conversa com o chefe, que termina na luta. */
  challenge: readonly DialogueLine[];
  /** O chefe, já vencido, antes da revanche. */
  beaten: DialogueLine;
};

export const WORLD_TALKS: Record<ChiefWorldId, WorldTalk> = {
  jibaro: {
    rumor: "Aqui tem ouro no fundo do lago e gente que não volta de lá. O dono do tesouro agora é um esqueleto de manto.",
    challenge: [
      ["ains", "Ajoelhe-se. É o que se faz diante do tesouro de Nazarick."],
      ["protagonista", "Nazarick? Isso aqui não era o lago do Jibaro?"],
      ["ains", "Era. O conselho me deu o lago, e eu pus o meu nome nele."],
    ],
    beaten: ["ains", "O conselho avisou que viria alguém do Jomásio. Não avisou que doeria."],
  },
  dracula: {
    rumor: "A noite daqui não acaba. O Dracula fugiu de medo, e olha que ele é o Dracula.",
    challenge: [
      ["theFirstNightmare", "O conde não dorme mais. Fui eu que ensinei ele a sonhar."],
      ["protagonista", "E você é o quê?"],
      ["theFirstNightmare", "A primeira coisa que alguém temeu no escuro."],
    ],
    beaten: ["theFirstNightmare", "Você acordou. Poucos acordam. O conselho não vai gostar."],
  },
  jujutsu: {
    rumor: "Tá cheio de maldição solta, e um porco de coroa resolveu cobrar imposto delas.",
    challenge: [
      ["technoblade", "As maldições daqui pagam em batata. Você vai pagar em sangue."],
      ["protagonista", "Um porco mandando em maldição?"],
      ["technoblade", "Um rei. Technoblade nunca morre, e nunca perdoa dívida."],
    ],
    beaten: ["technoblade", "Boa luta. O conselho me prometeu mais batatas do que isso valia."],
  },
  nanatsu: {
    rumor: "Os cavaleiros sumiram do reino. Dizem que foi um homem só, e de mãos vazias.",
    challenge: [
      ["theStrongestManUnderTheHeavens", "Sete vieram antes de você. Nenhum me fez dar um passo."],
      ["protagonista", "Eu vou ser o oitavo."],
      ["theStrongestManUnderTheHeavens", "Então me faça andar."],
    ],
    beaten: ["theStrongestManUnderTheHeavens", "Dei um passo. Pode contar aos seus netos."],
  },
  harryPotter: {
    rumor: "A escola de magia tá vazia. Ele venceu os professores todos sem usar varinha.",
    challenge: [
      ["theStrongestManUnderTheHeavens", "Aqui eles apontam um graveto e gritam. Eu só fecho a mão."],
      ["protagonista", "Você não é de outro mundo?"],
      ["theStrongestManUnderTheHeavens", "Todo céu é o mesmo céu. Eu fico embaixo de todos."],
    ],
    beaten: ["theStrongestManUnderTheHeavens", "O conselho queria os livros. Eu só queria uma luta destas."],
  },
  draconicum: {
    rumor: "Este é o domínio dos dragões. Eles tão escondidos, e dragão não se esconde de qualquer um.",
    challenge: [
      ["theStrongestManUnderTheHeavens", "Os dragões voam acima dos céus. Por isso tive que derrubá-los."],
      ["protagonista", "E o que o conselho quer com dragão?"],
      ["theStrongestManUnderTheHeavens", "Pergunte a eles. Se passar por mim."],
    ],
    beaten: ["theStrongestManUnderTheHeavens", "Diga aos dragões que o céu é deles outra vez."],
  },
  jojo: {
    rumor: "O povo daqui luta fazendo pose. Aí chegou um cavaleiro que não faz pose nenhuma.",
    challenge: [
      ["theBlackKnight", "Não tenho nome. Não tenho pose. Tenho uma espada."],
      ["protagonista", "Isso aí já é uma pose."],
      ["theBlackKnight", "Será a última que você verá."],
    ],
    beaten: ["theBlackKnight", "A armadura rachou. O conselho disse que ela era eterna."],
  },
  bleach: {
    rumor: "O céu daqui tem um rasgo, e quem rasgou diz que ainda nem começou.",
    challenge: [
      ["theChaosCreator", "Almas em fila, cada uma no seu lugar. Que coisa mais triste."],
      ["protagonista", "E você veio bagunçar a fila."],
      ["theChaosCreator", "Eu vim criar. Bagunça é como vocês chamam."],
    ],
    beaten: ["theChaosCreator", "Você também é caos. O conselho devia ter chamado você."],
  },
  dragonBall: {
    rumor: "Faltam uns três planetas no céu. Ele comeu. Com casca.",
    challenge: [
      ["theDevourerOfWorlds", "Este planeta tem gosto de ki. Você também deve ter."],
      ["protagonista", "Eu tenho gosto de merenda do Jomásio."],
      ["theDevourerOfWorlds", "Já comi mundos piores."],
    ],
    beaten: ["theDevourerOfWorlds", "Indigestão. Em eras, a primeira."],
  },
  fate: {
    rumor: "Era pra ser uma guerra entre heróis. Uma escultura venceu todos e ficou esperando o próximo.",
    challenge: [
      ["theMasterPiece", "Os heróis desta guerra eram rascunhos. Eu sou a obra pronta."],
      ["protagonista", "Quem te esculpiu?"],
      ["theMasterPiece", "O conselho deu o mármore. O resto fui eu."],
    ],
    beaten: ["theMasterPiece", "Uma lasca. Agora sou única de verdade."],
  },
  supernatural: {
    rumor: "Os caçadores daqui têm um diário com todo monstro que existe. Este não tá no diário.",
    challenge: [
      ["untrackedMonster", "Procure o meu nome. Procure. Não está em lugar nenhum."],
      ["protagonista", "Nem no bestiário?"],
      ["untrackedMonster", "Você vai ter que escrever a página. Se sobrar mão."],
    ],
    beaten: ["untrackedMonster", "Agora alguém me viu. É assim que se perde um monstro."],
  },
  transcendent: {
    rumor: "Aqui o fim morde o começo. Até o conselho dos vilões tem medo deste lugar.",
    challenge: [
      ["ouroboros", "Você já esteve aqui. Você ainda vai chegar aqui. Dá no mesmo."],
      ["protagonista", "Então você já sabe quem ganha."],
      ["ouroboros", "Sei. E luto outra vez, porque o círculo pede."],
    ],
    beaten: ["ouroboros", "O círculo girou. Pode girar de novo, se quiser."],
  },
};

export function getDoofusMission(rumor: string, chiefName: string) {
  return defineDialogue([
    ["doofusRick", "Você veio! Eu falei que era de verdade. Fala baixo, tô em missão secreta."],
    ["doofusRick", rumor],
    [
      "doofusRick",
      `O conselho dos vilões botou isso aqui na mão de: ${chiefName}. Vence essa luta por mim? Eu arranco as informações depois, que nessa parte eu sou bom.`,
    ],
  ]);
}

export function getDoofusWaiting(chiefName: string) {
  return defineDialogue([
    ["doofusRick", `Tá logo ali: ${chiefName}. Eu fico aqui, vigiando a saída.`],
  ]);
}

export const doofusThanks = defineDialogue([
  ["doofusRick", "Você conseguiu! Anotei tudo que ele resmungou no chão. Mais um mundo livre."],
  ["doofusRick", "Se quiser sair, pisa no círculo azul. A sala dos portais continua aberta."],
]);
