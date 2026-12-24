import { readFileSync, readdirSync, rmSync } from "node:fs";
import { join, resolve, sep } from "node:path";
import type { Plugin } from "vite";

/** Músicas de fundo, relativas a `public/assets`. */
const SONGS_DIR = "songs/background";

function listFiles(root: string): string[] {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
}

/**
 * Músicas que nenhum arquivo de `src/` cita, com caminho relativo a
 * `public/assets` em `/`.
 *
 * Só música: o nome dela aparece sempre inteiro no código, enquanto sprite e
 * selo têm o caminho montado em tempo de execução e pareceriam sem uso.
 */
export function listUnusedSongs(publicDir: string, srcDir: string): string[] {
  const source = listFiles(srcDir)
    .filter((file) => /\.(tsx?|css|json)$/.test(file))
    .map((file) => readFileSync(file, "utf8"))
    .join("\n");
  const assetsDir = join(publicDir, "assets");
  return listFiles(join(assetsDir, SONGS_DIR))
    .filter((file) => !source.includes(file.slice(file.lastIndexOf(sep) + 1)))
    .map((file) =>
      file.slice(assetsDir.length + 1).split(sep).join("/"),
    );
}

/**
 * Tira do `dist/` as músicas sem uso. Os originais ficam em `public/`: basta
 * uma cena citar a música para ela voltar a ser publicada.
 */
export function dropUnusedSongs(srcDir: string): Plugin {
  let publicDir = "";
  let outDir = "";
  return {
    name: "jomasio-drop-unused-songs",
    apply: "build",
    configResolved(config) {
      publicDir = config.publicDir;
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const songs = listUnusedSongs(publicDir, srcDir);
      for (const song of songs) {
        rmSync(join(outDir, "assets", song), { force: true });
      }
      this.info(`${songs.length} músicas sem uso ficaram fora do build`);
    },
  };
}
