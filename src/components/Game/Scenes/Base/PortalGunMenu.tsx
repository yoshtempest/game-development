import { useMemo } from "react";

import { ShopPanel } from "@/components/Game/Shop";
import { getDestinations } from "@/gameRules/travel/visitedPlaces";
import { loadVisitedPlaces } from "@/utils/visitedPlacesStorage";

type Props = {
  currentRoute: string;
  onSelect: (route: string) => void;
  onClose: () => void;
};

/** Lista da Portal Gun: todo lugar em que o jogador já esteve. */
export function PortalGunMenu({ currentRoute, onSelect, onClose }: Props) {
  const entries = useMemo(
    () =>
      getDestinations(loadVisitedPlaces(), currentRoute).map(
        ({ route, name }) => ({ id: route, name }),
      ),
    [currentRoute],
  );

  return (
    <ShopPanel
      title="Portal Gun"
      subtitle="O portal abre para onde você está olhando."
      entries={entries}
      actionLabel="Abrir portal"
      emptyText="Você ainda não visitou nenhum outro lugar."
      onSelect={onSelect}
      onClose={onClose}
    />
  );
}
