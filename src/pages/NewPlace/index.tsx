import { Navigate, useLocation } from "react-router";

import { NewPlaceFeature } from "@/features/newPlace";
import { getNewPlace } from "@/data/scene/newPlaces";

/** Uma página para todos os lugares sem mapa: quem é quem sai da URL. */
export default function NewPlacePage() {
  const { pathname } = useLocation();
  const place = getNewPlace(pathname);
  if (!place) return <Navigate to="/home" replace />;
  // A `key` remonta a cena ao passar de um lugar novo para outro.
  return <NewPlaceFeature key={place.path} place={place} />;
}
