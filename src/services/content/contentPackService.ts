import {
  CONTENT_DOWNLOAD_HEADER,
  getContentCacheName,
} from "@/data/content/packs";
import type { ContentPackId } from "@/data/content/packs";
import { downloadMissingFiles, getCachedUrls } from "./contentPack/cache";
import { loadContentManifest } from "./contentPack/manifest";
import {
  estimateStorage,
  requestPersistentStorage,
} from "./contentPack/browserStorage";
import { listContentPacks } from "./contentPack/listPacks";
import type {
  ContentPackInfo,
  ContentStorageEstimate,
  DownloadProgress,
  Manifest,
} from "./contentPack/types";

export type {
  ContentPackStatus,
  ContentPackInfo,
  ContentStorageEstimate,
  DownloadProgress,
} from "./contentPack/types";

/**
 * Pacotes de conteúdo offline sobre o Cache Storage. O estado é sempre
 * derivado do cache, nunca de `localStorage`: o browser pode despejar o Cache
 * Storage sob pressão de espaço. `cacheStorage`, `fetcher` e `baseUrl` entram
 * pelo constructor para o serviço não depender de `window`.
 */
export class ContentPackService {
  private readonly cacheStorage: CacheStorage;
  private readonly fetcher: typeof fetch;
  private readonly baseUrl: string;
  private readonly origin: string;
  private manifest: Manifest | null = null;

  constructor(
    cacheStorage: CacheStorage,
    fetcher: typeof fetch,
    baseUrl: string,
    origin: string,
  ) {
    this.cacheStorage = cacheStorage;
    this.fetcher = fetcher;
    this.baseUrl = baseUrl;
    this.origin = origin;
  }

  async loadManifest(): Promise<Manifest> {
    if (this.manifest) return this.manifest;
    this.manifest = await loadContentManifest(
      this.fetcher,
      this.baseUrl,
      this.origin,
    );
    return this.manifest;
  }

  async listPacks(): Promise<ContentPackInfo[]> {
    const manifest = await this.loadManifest();
    return listContentPacks(this.cacheStorage, manifest);
  }

  /**
   * Baixa só o que falta no pacote; retomar um download interrompido não
   * repete o que já foi gravado.
   */
  async download(
    id: ContentPackId,
    signal: AbortSignal,
    onProgress: (progress: DownloadProgress) => void,
  ): Promise<void> {
    const manifest = await this.loadManifest();
    const cached = await getCachedUrls(this.cacheStorage, id);
    const missing = (manifest.get(id) ?? []).filter((f) => !cached.has(f.url));
    const cache = await this.cacheStorage.open(getContentCacheName(id));

    await downloadMissingFiles(
      missing,
      cache,
      (url, init) =>
        this.fetcher(url, {
          ...init,
          headers: { [CONTENT_DOWNLOAD_HEADER]: "1" },
        }),
      signal,
      (done, total) => onProgress({ done, total }),
    );
  }

  async remove(id: ContentPackId): Promise<void> {
    await this.cacheStorage.delete(getContentCacheName(id));
  }

  estimate(): Promise<ContentStorageEstimate | null> {
    return estimateStorage();
  }

  requestPersistence(): Promise<void> {
    return requestPersistentStorage();
  }
}
