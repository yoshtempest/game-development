import { CONTENT_PACKS } from "@/data/content/packs";
import type { ContentPackInfo, Manifest } from "./types";
import { getContentPackStatus } from "./types";
import { getCachedUrls } from "./cache";

/** Monta a lista de pacotes com o estado derivado do Cache Storage. */
export async function listContentPacks(
  cacheStorage: CacheStorage,
  manifest: Manifest,
): Promise<ContentPackInfo[]> {
  const result: ContentPackInfo[] = [];

  for (const def of CONTENT_PACKS) {
    const files = manifest.get(def.id) ?? [];
    const cached = await getCachedUrls(cacheStorage, def.id);
    let cachedFiles = 0;
    let cachedBytes = 0;
    let totalBytes = 0;
    for (const file of files) {
      totalBytes += file.size;
      if (cached.has(file.url)) {
        cachedFiles += 1;
        cachedBytes += file.size;
      }
    }

    result.push({
      ...def,
      status: getContentPackStatus(cachedFiles, files.length),
      totalFiles: files.length,
      totalBytes,
      cachedFiles,
      cachedBytes,
    });
  }
  return result;
}
