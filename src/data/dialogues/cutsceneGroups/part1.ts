import { cutscenePath, npcPath } from "@/utils/paths";

const portrait = (name: string) => cutscenePath(`firstCutscene/${name}.webp`);
const rickPrimePortrait = npcPath("/rickPrime/right.webp");

export const firstCutscenePart1 = [
  {
    src: portrait("lula"),
    name: "???",
    message:
      "Se estamos falando de milhões de pessoas, eu quero deixar uma coisa bem clara: fome é ferramenta política. E eu vou enganar o povo!",
  },
  {
    src: portrait("bolsonaro"),
    name: "???",
    message: "É só uma fomezinha, Tá legal?",
  },
  {
    src: portrait("doflamingo"),
    name: "???",
    message:
      "Fufufufu... Fome, medo, desespero... essas coisas movem multidões.",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message:
      "Não exatamente. O que move multidões é a percepção de que não existe alternativa.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "Exatamente. Uma sociedade desesperada se torna previsível...",
  },
  {
    src: portrait("light"),
    name: "???",
    message:
      "...Quando as pessoas acreditam que perderam o controle sobre suas próprias vidas, tornam-se muito mais fáceis de manipular.",
  },
  {
    src: portrait("sukuna"),
    name: "???",
    message:
      "Hah! Vocês estão complicando demais. Humanos famintos fazem o que for necessário para sobreviver...",
  },
  {
    src: portrait("sukuna"),
    name: "???",
    message: "...É isso que torna tudo tão divertido.",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message:
      "Antes de prosseguirmos... convidamos alguém capaz de atravessar qualquer dimensão. Você não pretende se juntar ao nosso conselho?",
  },
  {
    src: rickPrimePortrait,
    name: "???",
    message:
      "Me juntar a um clube do livro de vilões carentes? Nem ferrando. Vocês todos são inferiores demais pra eu dividir a mesma sala.",
  },
  {
    src: portrait("cell"),
    name: "???",
    message:
      "Inferiores? Cuidado com o que diz. Eu sou o ápice da perfeição.",
  },
  {
    src: rickPrimePortrait,
    name: "???",
    message:
      "Você é um inseto verde com complexo de ego. Se eu aparecer nas suas lutas só pra atrapalhar, não chorem depois.",
  },
  {
    name: "Silêncio",
    message: "...",
  },
  {
    src: portrait("pegasus"),
    name: "???",
    message: "Ohhh...! Que recusa deliciosamente arrogante!",
  },
  {
    src: portrait("doflamingo"),
    name: "???",
    message: "Fufufufu... Deixem esse velho arrogante pra lá.",
  },
  {
    src: portrait("lula"),
    name: "???",
    message: "Agora eu gostaria de fazer uma pergunta simples de sim ou não!",
  },
  {
    src: portrait("lula"),
    name: "???",
    message:
      "POR QUE devemos manipular o povo utilizando a fome? Em um país com tanta gente inteligente...",
  },
  {
    src: portrait("bolsonaro"),
    name: "???",
    message: "Ignorem ele, o analfabetismo tomou conta...",
  },
  {
    src: portrait("bolsonaro"),
    name: "???",
    message: "Que tal uma votação usando as urnas para decidir o plano?",
  },
  {
    src: portrait("doflamingo"),
    name: "???",
    message: "Fufufufu... E quem disse que precisamos de uma votação?",
  },
];
