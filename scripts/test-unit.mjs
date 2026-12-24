/**
 * Testes das regras puras (`tests/*.test.ts`): empacota com o esbuild que o
 * projeto já usa e roda no `node:test`. Sem navegador nem servidor, leva um ou
 * dois segundos, então dá para rodar a cada mudança de número.
 *
 * Uso: `npm run test:unit` ou `npm run test:unit -- pressure` (filtra arquivo).
 */
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outdir = path.join(root, "node_modules/.cache/unit-tests");
const filter = process.argv[2] ?? "";

const names = readdirSync(path.join(root, "tests")).filter(
  (name) => name.endsWith(".test.ts") && name.includes(filter),
);
if (names.length === 0) {
  console.error(`Nenhum teste com "${filter}" em tests/`);
  process.exit(1);
}

rmSync(outdir, { recursive: true, force: true });
await build({
  entryPoints: names.map((name) => path.join(root, "tests", name)),
  outdir,
  bundle: true,
  platform: "node",
  format: "esm",
  outExtension: { ".js": ".mjs" },
  alias: { "@": path.join(root, "src") },
  external: ["react", "react-router"],
  define: { "import.meta.env": '{"BASE_URL":"/","DEV":false,"PROD":true}' },
  logLevel: "warning",
});

const files = names.map((name) =>
  path.join(outdir, name.replace(/\.ts$/, ".mjs")),
);
const run = spawnSync(process.execPath, ["--test", "--test-reporter=spec", ...files], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
