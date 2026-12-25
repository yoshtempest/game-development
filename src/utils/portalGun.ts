import { createExternalStore } from "@/utils/createExternalStore";

let isAiming = false;

/**
 * Portal Gun na mão, à espera do destino. Fica fora do React porque quem usa é
 * a mochila e quem abre o portal é a cena, que não se conhecem.
 */
export const portalGunStore = createExternalStore(() => isAiming);

export function setPortalGunAiming(next: boolean) {
  if (isAiming === next) return;
  isAiming = next;
  portalGunStore.emitChange();
}
