import { cutscenePath, npcPath } from "@/utils/paths";

const portrait = (name: string) => cutscenePath(`firstCutscene/${name}.webp`);
const rickPrimePortrait = npcPath("/rickPrime/right.webp");

export const firstCutscenePart2 = [
  {
    src: rickPrimePortrait,
    name: "???",
    message:
      "Já deu de teatro. Quando cansarem de brincar de conselho, me avisem — ou melhor, nem avisem.",
  },
  {
    src: portrait("pegasus"),
    name: "???",
    message: "Parece que teremos uma partida diferente hoje.",
  },
  {
    src: portrait("cell"),
    name: "???",
    message: "Finalmente.",
  },
  {
    src: portrait("light"),
    name: "???",
    message:
      "Digam me seus nomes e anotarei aqui no papel para inscrição de votação desse ano.",
  },
  {
    src: portrait("doflamingo"),
    name: "???",
    message:
      "Quem controla os recursos controla o jogo. Talvez nossas conclusões sejam simplesmente incompatíveis.",
  },
  {
    src: portrait("doflamingo"),
    name: "???",
    message:
      "Não pretendo perder mais tempo tentando convencer pessoas que não entendem como o poder funciona.",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message: "Interessante.",
  },
  {
    src: portrait("lula"),
    name: "???",
    message: "O quê?",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message:
      "Todos chegaram à conclusão de que discordam uns dos outros. Mas nenhum percebeu que isso também é uma forma de conclusão.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "Você está dizendo que a reunião foi inútil?",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message:
      "Não. Estou dizendo que cada pessoa saiu daqui acreditando ter compreendido a situação.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "E você acredita ter compreendido melhor que todos?",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message: "Eu não preciso acreditar.",
  },
  {
    src: portrait("aizen"),
    name: "???",
    message: "Até outra ocasião.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "Hm.",
  },
  {
    src: portrait("light"),
    name: "???",
    message:
      "Para mim, ficou evidente que nenhum sistema funciona quando todos possuem objetivos incompatíveis.",
  },
  {
    src: portrait("bolsonaro"),
    name: "???",
    message: "Então você não chegou a conclusão nenhuma.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "Pelo contrário. Minha conclusão é justamente essa.",
  },
  {
    src: portrait("bolsonaro"),
    name: "???",
    message: "Não parece uma conclusão muito útil.",
  },
  {
    src: portrait("light"),
    name: "???",
    message: "Nem todas as conclusões precisam ser úteis imediatamente.",
  },
  {
    src: portrait("light"),
    name: "???",
    message:
      "Talvez o problema seja quem possui o direito de decidir o que é 'certo'",
  },
  {
    src: portrait("sukuna"),
    name: "???",
    message: "Hmph. Conversa demais, sangue de menos.",
  },
];
