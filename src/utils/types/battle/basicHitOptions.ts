/**
 * Opções do `playerHit`: ajustes de golpes que não são o básico puro
 * (habilidades, dano contínuo de efeito em campo) e dos passos do combo básico.
 */
export type BasicHitOptions = {
  /**
   * Marca o golpe como ataque básico de fato. `playerHit` é o funil compartilhado
   * por básico, habilidades, esferas e dano de efeito em campo; sem esta marca o
   * Punho Divergente do natsuki seria consumido por qualquer dano, e não só pelo
   * ataque normal. Ausente = não é básico.
   */
  isBasicAttack?: boolean;
  /**
   * Rende +1 de carga da Expansão de Domínio, como todo golpe básico? O dano
   * contínuo da esfera azul do natsuki passa `false`: a esfera já pagou os +5
   * do uso da habilidade e, ferindo de 100ms em 100ms, encheria a barra sozinha.
   * Ausente = rende (o comportamento de todo golpe).
   */
  grantCharge?: boolean;
  /**
   * Pontos percentuais somados ao `critRate` só neste golpe (o 3º golpe do
   * combo básico tem mais chance de crítico). Ausente = 0.
   */
  critBonus?: number;
  /** Multiplica a chance de crítico só neste golpe. Ausente = 1. */
  critMultiplier?: number;
  /**
   * O crítico não troca a pose do jogador: a habilidade tem pose própria, ou o
   * golpe vem de algo que já saiu da mão dele. Ausente = pose de crítico.
   */
  keepPose?: boolean;
  /**
   * Não reinicia a recarga do ataque básico: quem bateu não foi o jogador (o
   * clone de sombra da Yra), e o golpe dele não pode engolir o próximo ataque
   * dela. Ausente = reinicia.
   */
  keepCooldown?: boolean;
  /**
   * Chamado depois que o golpe passou pelo prelúdio (cegueira, bloqueio,
   * confusão) e o dano foi aplicado no NPC principal. É o gancho para debuff
   * que só pode pegar quando o golpe conecta de fato — por isso não é
   * disparado em golpe bloqueado ou fora de alcance.
   */
  onLanded?: () => void;
};
