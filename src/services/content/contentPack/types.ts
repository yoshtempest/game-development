import type { ContentPackDef, ContentPackId } from "@/data/content/packs";

export type ContentPackStatus = "installed" | "partial" | "pending";

export type ContentPackInfo = ContentPackDef & {
  status: ContentPackStatus;
  totalFiles: number;
  totalBytes: number;
  cachedFiles: number;
  cachedBytes: number;
};

export type ContentManifestFile = { url: string; size: number };

export type ContentStorageEstimate = { usage: number; quota: number };

/** Progresso do download em arquivos (não bytes: é o que o loop conhece). */
export type DownloadProgress = { done: number; total: number };

export function getContentPackStatus(
  cached: number,
  total: number,
): ContentPackStatus {
  if (total > 0 && cached >= total) return "installed";
  if (cached > 0) return "partial";
  return "pending";
}

export type Manifest = Map<ContentPackId, ContentManifestFile[]>;
