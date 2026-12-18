import {
  CONTENT_MANIFEST_FILE,
  getPackIdForAssetPath,
} from "@/data/content/packs";
import type { Manifest } from "./types";

/**
 * Lê o manifesto uma vez. A URL vira absoluta via `new URL` para casar com a
 * chave usada pelo browser quando o jogo pede o arquivo por `<img src>`.
 */
export async function loadContentManifest(
  fetcher: typeof fetch,
  baseUrl: string,
  origin: string,
): Promise<Manifest> {
  const res = await fetcher(`${baseUrl}${CONTENT_MANIFEST_FILE}`, {
    cache: "no-cache",
  });
  if (!res.ok) throw new Error(`manifesto indisponível (${res.status})`);
  const data = (await res.json()) as {
    files: { path: string; size: number }[];
  };

  const grouped: Manifest = new Map();
  for (const file of data.files) {
    const id = getPackIdForAssetPath(file.path);
    const url = new URL(`${baseUrl}assets/${file.path}`, origin).href;
    const list = grouped.get(id) ?? [];
    list.push({ url, size: file.size });
    grouped.set(id, list);
  }
  return grouped;
}
