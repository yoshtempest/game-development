import { circularNext, circularPrev } from "@/gameRules/menu/navigation";
import type { FilterConfig } from "@/utils/types/inventory/filterConfig";

/** Toca o som de movimento e devolve o próximo filtro da barra horizontal. */
export function cycleInventoryFilter(
  cfg: FilterConfig | null,
  dir: 1 | -1,
  playMove: () => void,
): void {
  if (!cfg) return;
  playMove();
  const idx = cfg.labels.findIndex((label) => label.type === cfg.active);
  const nextIdx =
    dir === 1
      ? circularNext(idx, cfg.labels.length)
      : circularPrev(idx, cfg.labels.length);
  cfg.onChange(cfg.labels[nextIdx]!.type);
}
