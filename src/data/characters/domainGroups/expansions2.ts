import type { DomainExpansionDefinition } from "../domainExpansions";

export const domainExpansions2 = {
  babidi: {
    name: "Machine Gama",
    description:
      "Invoca a Machine Gama: o jogador assume a entidade, que dispara mísseis teleguiados ao inimigo.",
    accent: "#d946ef",
    kind: "machineGama",
    hasBackgroundArt: true,
  },
  natsuki: {
    name: "Muryōkūsho",
    description:
      "Expande um domínio que congela o mundo e drena 0,2% da vida máxima de todos os inimigos a cada 50ms, por 5s.",
    accent: "#3b82f6",
    kind: "muryokusho",
    hasBackgroundArt: true,
  },
  laricell: {
    name: "Campo Fulminante",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#eab308",
    kind: "burst",
  },
  camyKaze: {
    name: "Horizonte Rubro",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#ec4899",
    kind: "burst",
  },
  ematron: {
    name: "Hakai",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#14b8a6",
    kind: "hakai",
    hasBackgroundArt: true,
  },
  levi: {
    name: "Explosão Galática",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#52525b",
    kind: "burst",
  },
} satisfies Record<string, DomainExpansionDefinition>;
