import { asset } from "@/utils/paths/asset";

export function backgroundAudioPath(path: string) {
  const normalized = path.replace(/^\/+/, "");
  return asset(`/assets/songs/background/${normalized}`);
}
