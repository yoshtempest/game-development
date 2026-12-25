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
};
