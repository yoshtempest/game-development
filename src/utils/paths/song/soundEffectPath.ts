import { asset } from "@/utils/paths/asset";

export function soundEffectPath(path: string) {
  const normalized = path.replace(/^\/+/, "");
  return asset(`/assets/songs/soundEffects/${normalized}`);
}
