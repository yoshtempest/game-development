import { KartDomainConstants } from "@/data/characters/srGuaxinim/kartDomain";
import type { DomainExpansionDefinition } from "../domainExpansions";

export const domainExpansions1 = {
  marshadow: {
    name: "Mugetsu",
    description:
      "Teleporta para a ponta mais próxima do mapa e varre tudo, matando quem atravessa. Contra chefe ou acima, tira 35% da vida máxima.",
    accent: "#8b5cf6",
    kind: "mugetsu",
    hasBackgroundArt: true,
  },
  drika: {
    name: "Tribunal Sem Fim",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#f59e0b",
    kind: "burst",
  },
  yvel: {
    name: "Unlimited Blade Works",
    description:
      "Abre o arsenal infinito: por um tempo, escolha qualquer arma a qualquer momento, sem custo de mana. A batalha pausa enquanto você escolhe.",
    accent: "#f97316",
    kind: "unlimitedBladeWorks",
  },
  samurion: {
    name: "Poço dos Gigantes",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#a16207",
    kind: "burst",
  },
  srGuaxinim: {
    name: "Abismo Carmesim",
    description: `A arena perde as cores e carrinhos-bomba surgem sem parar dos dois lados, correm até o inimigo principal, piscam e explodem em área. Custa ${KartDomainConstants.ENERGY_COST} de Energia espiritual.`,
    accent: "#ef4444",
    kind: "kartSwarm",
    hasBackgroundArt: true,
  },
  yra: {
    name: "Maré Abissal",
    description:
      "Expande um domínio sobre a arena inteira: uma explosão de energia atinge todos os inimigos, causando dano especial.",
    accent: "#06b6d4",
    kind: "burst",
  },
} satisfies Record<string, DomainExpansionDefinition>;
