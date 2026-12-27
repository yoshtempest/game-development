export type Props = {
  attack: () => void;
  blockStart: () => void;
  blockEnd: () => void;
  handlePlayerHit: () => void;
  /** Ainda na folga após soltar o bloqueio: o confirm é contra-ataque. */
  isLateCounter: () => boolean;
  disabled: boolean;
  playerState: PlayerState;
  onChargePress?: () => void;
  onChargeRelease?: () => void;
  onChargeCancel?: () => void;
  /** Chamado no onConfirmRelease quando não há charge (ex.: hold do srGuaxinim). */
  onComboRelease?: () => void;
  /**
   * O ataque sai já no press e a carga só começa se o botão continuar
   * segurado (srGuaxinim). Sem isso, segurar o botão direto já vira carga.
   */
  chargeAfterAttack?: boolean;
  /** Tempo de hold até a carga; ausente usa o discriminador por dispositivo. */
  chargeHoldMs?: number;
};
