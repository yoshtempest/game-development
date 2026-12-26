import assert from "node:assert/strict";
import { test } from "node:test";
import { GUARD_CHOICE_OPTIONS } from "@/data/dialogues/guards";
import { GUARDS, GUARD_STEP_MS, getGuardForScene } from "@/data/scene/guards";
import { applyGuardToScene } from "@/hooks/scene/guardEncounter/applyGuardToScene";
import { hallJailsonOne } from "@/maps/hall/jailsonOne";
import { hallThirdClass } from "@/maps/hall/thirdClass";
import { librarySecretPassage } from "@/maps/hall/librarySecretPassage";
import { jailsonOneScene } from "@/scenes/hall/jailson-one/scene";
import { thirdClassScene } from "@/scenes/hall/thirdclass/scene";
import { secretPassageScene } from "@/scenes/library/secret-passage/scene";
import { getJailsonOneInitialPosition } from "@/scenes/hall/jailson-one/position";
import { getThirdClassInitialPosition } from "@/scenes/hall/thirdclass/position";
import { getSecretPassageInitialPosition } from "@/scenes/library/secret-passage/position";
import { GUARD_BATTLE_ROUTES } from "@/scenes/shared/routes";

test("cada vigia tem diálogo de aviso, opções da choiceBox, fala pós-derrota e percurso de saída", () => {
  assert.deepEqual(GUARD_CHOICE_OPTIONS, [
    "Eu não ligo se é permitido ou não",
    "Entendido, vou embora",
  ]);

  const sceneMaps = {
    vigiaJoao: {
      map: hallJailsonOne,
      returnPos: getJailsonOneInitialPosition(GUARD_BATTLE_ROUTES.JOAO),
    },
    vigiaJoaquim: {
      map: hallThirdClass,
      returnPos: getThirdClassInitialPosition(GUARD_BATTLE_ROUTES.JOAQUIM),
    },
    vigiaLando: {
      map: librarySecretPassage,
      returnPos: getSecretPassageInitialPosition(GUARD_BATTLE_ROUTES.LANDO),
    },
  } as const;

  for (const guard of Object.values(GUARDS)) {
    assert.equal(getGuardForScene(guard.sceneRoute)?.id, guard.id);
    assert.ok(guard.warningDialogue.length > 0);
    assert.ok(guard.defeatedDialogue.length > 0);
    assert.ok(guard.exitRoute.length > 2);

    const first = guard.exitRoute[0]!;
    assert.equal(first.gridX, guard.startPos.gridX);
    assert.equal(first.gridY, guard.startPos.gridY);

    const last = guard.exitRoute[guard.exitRoute.length - 1]!;
    const { map, returnPos } = sceneMaps[guard.id];
    assert.ok(
      last.gridY >= map.length,
      `${guard.id} precisa caminhar até sair da tela (y=${last.gridY})`,
    );

    // Nenhum passo da saída passa por cima do jogador que voltou da batalha
    for (const pose of guard.exitRoute) {
      assert.ok(
        pose.gridX !== returnPos.x || pose.gridY !== returnPos.y,
        `${guard.id} atravessou o jogador em (${returnPos.x},${returnPos.y})`,
      );
    }

    // Recuo ao escolher "Entendido, vou embora" cai em chão livre fora da porta
    assert.equal(map[guard.retreatPosition.y]?.[guard.retreatPosition.x], 0);
    assert.ok(
      !guard.doorTiles.some(
        (d) =>
          d.x === guard.retreatPosition.x && d.y === guard.retreatPosition.y,
      ),
    );
  }
});

test("applyGuardToScene conecta conversa, anima saída e remove o vigia depois que ele vai embora", () => {
  const scenes = [
    { scene: jailsonOneScene, guard: GUARDS.vigiaJoao },
    { scene: thirdClassScene, guard: GUARDS.vigiaJoaquim },
    { scene: secretPassageScene, guard: GUARDS.vigiaLando },
  ];

  for (const { scene, guard } of scenes) {
    let talked = false;
    const guarding = applyGuardToScene(scene, guard, {
      hasLeft: false,
      leavingPose: null,
      onTalk: () => {
        talked = true;
      },
    });
    const guardNpc = guarding?.npcs?.find((n) => n.id === guard.id);
    assert.ok(guardNpc?.interaction);
    guardNpc.interaction({} as never);
    assert.equal(talked, true);

    const pose = guard.exitRoute[2]!;
    const leaving = applyGuardToScene(scene, guard, {
      hasLeft: false,
      leavingPose: pose,
    });
    const leavingNpc = leaving?.npcs?.find((n) => n.id === guard.id);
    assert.ok(leavingNpc);
    assert.equal(leavingNpc.gridX, pose.gridX);
    assert.equal(leavingNpc.gridY, pose.gridY);
    assert.equal(leavingNpc.src, pose.src);
    assert.equal(leavingNpc.moveMs, GUARD_STEP_MS);
    assert.equal(leavingNpc.interaction, undefined);

    const gone = applyGuardToScene(scene, guard, {
      hasLeft: true,
      leavingPose: null,
    });
    assert.equal(
      gone?.npcs?.find((n) => n.id === guard.id),
      undefined,
    );
  }
});
