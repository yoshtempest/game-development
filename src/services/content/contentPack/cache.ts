import { getContentCacheName } from "@/data/content/packs";
import type { ContentPackId } from "@/data/content/packs";
import type { ContentManifestFile } from "./types";

/** URLs já gravadas no cache de um pacote. */
export async function getCachedUrls(
  cacheStorage: CacheStorage,
  id: ContentPackId,
): Promise<Set<string>> {
  const name = getContentCacheName(id);
  if (!(await cacheStorage.has(name))) return new Set();
  const keys = await (await cacheStorage.open(name)).keys();
  return new Set(keys.map((req) => req.url));
}

/**
 * Baixa só o que falta, com concorrência limitada. Arquivo que falha fica de
 * fora e o pacote termina como "parcial" — o resto continua útil offline.
 *
 * Seis workers é o limite de conexões por origem do HTTP/1.1; acima disso as
 * requisições enfileiram e travam o carregamento da cena atual.
 */
export async function downloadMissingFiles(
  files: ContentManifestFile[],
  cache: Cache,
  fetcher: typeof fetch,
  signal: AbortSignal,
  onProgress: (done: number, total: number) => void,
): Promise<void> {
  const DOWNLOAD_CONCURRENCY = 6;
  let done = 0;
  let next = 0;
  onProgress(done, files.length);

  const worker = async (): Promise<void> => {
    while (next < files.length && !signal.aborted) {
      const file = files[next];
      next += 1;
      if (!file) continue;
      try {
        const res = await fetcher(file.url, { signal });
        if (res.ok) await cache.put(file.url, res);
      } catch {
        if (signal.aborted) return;
      }
      done += 1;
      onProgress(done, files.length);
    }
  };

  await Promise.all(
    Array.from({ length: DOWNLOAD_CONCURRENCY }, () => worker()),
  );
}
