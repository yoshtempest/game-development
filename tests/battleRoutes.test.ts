import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { ROUTE_TO_BATTLE_KEY, BATTLE_CONFIGS } from "@/data/battle/config";

test("toda luta registrada tem configuração e rota no app", () => {
  // Lido como texto: importar AppRoutes traria o jogo inteiro.
  const routes = readFileSync("src/pages/AppRoutes.tsx", "utf8").toLowerCase();
  for (const [route, key] of Object.entries(ROUTE_TO_BATTLE_KEY)) {
    assert.ok(BATTLE_CONFIGS[key], `${route} sem configuração`);
    // Mundos dos portais e celas da masmorra dividem uma rota com parâmetro.
    if (!/^\/battle\/(?!(?:world|dungeon)\/)/.test(route)) continue;
    assert.ok(
      routes.includes(`path="${route.slice(1).toLowerCase()}"`),
      `${route} sem rota`,
    );
  }
});
