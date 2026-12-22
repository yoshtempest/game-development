import type { Props } from "./types";
import { useRef, useState } from "react";

import {
  groundFallTargetY,
  isPlayerTravelDone,
} from "@/legacy/babidiPortals/gameRules/portalTravelRules";
import { groundUnder } from "@/legacy/babidiPortals/gameRules/portalGeometry";
import { BabidiPortalConstants } from "@/legacy/babidiPortals/constants";
import {
  selectEntityWarp,
  selectProjectileWarp,
} from "./warpSelection";
import {
  advancePortalTravels,
  getPetWarpPosition,
  startEntityPortalTravel,
  writeTravelEntity,
} from "./entityTravel";

import type {
  BabidiPortal,
  BabidiPortalKind,
} from "@/legacy/babidiPortals/types";
import type {
  EntityTravel,
  PlayerTravel,
  PortalWarp,
} from "@/legacy/babidiPortals/portals";

/**
 * Travessia dos portais: teleporte do player, quedas simuladas das demais
 * entidades e warp de projéteis.
 *
 * Cada entidade tem um "armado/desarmado" próprio — depois de atravessar, ela
 * fica desarmada até sair de todos os raios, o que impediria o ping-pong
 * infinito entre dois portais que se sobrepõem.
 *
 * Entrar num portal **terrestre** afunda a entidade (`GROUND_FALL_DEPTH`) antes
 * de cruzar — o player pela gravidade, os demais por queda simulada; e um portal
 * de saída suspenso (frontal/aéreo) derruba a entidade até o chão, nunca a deixa
 * parada na linha do portal.
 */
export function usePortalTravel({
  player,
  setPlayer,
  npc,
  summonsRef,
  alliesRef,
  petRef,
  setSummons,
  setAllies,
  setPet,
  portalsRef,
  disarmedRef,
  obstaclesRef,
  playSoundRef,
  onPlayerTeleport,
}: Props) {
  // Visual de queda por atravessar um portal suspenso.
  const [landing, setLanding] = useState(false);

  // Quedas em curso (afundar no portal terrestre + aterrissar no chão).
  const playerTravelRef = useRef<PlayerTravel | null>(null);
  const travelRef = useRef<EntityTravel[]>([]);

  // Visual de queda por atravessar um portal aéreo.
  const landingEngagedRef = useRef(false);
  const landingUntilRef = useRef(0);
  const landingShownRef = useRef(false);

  const writers = { npc, setSummons, setAllies, setPet };

  // ── Helpers ────────────────────────────────────────────────────────────────

  /** Decide a travessia de uma entidade (seleção pura em `warpSelection`). */
  function pickWarp(id: string, x: number, feetY: number): PortalWarp | null {
    return selectEntityWarp(id, x, feetY, portalsRef, disarmedRef);
  }

  /** Há uma queda em curso para essa chave de travessia? */
  function isTraveling(key: string): boolean {
    return travelRef.current.some((t) => t.key === key);
  }

  /**
   * Zera as quedas e o visual de pouso. Chamado no reset dos portais (retry da
   * batalha): sem isso a nova tentativa recomeçaria com quedas pendentes.
   */
  function resetTravel() {
    playerTravelRef.current = null;
    travelRef.current = [];
    landingEngagedRef.current = false;
    landingShownRef.current = false;
    setLanding(false);
  }

  // ── Teleporte ──────────────────────────────────────────────────────────────

  /**
   * Teleporta o player para o destino. O `groundY` vira o chão sob o destino:
   * se o portal estiver suspenso, o player sai em queda (`falling`) e a própria
   * gravidade o leva ao chão — era o bug de ficar preso na linha do portal.
   */
  function teleportPlayer(dest: BabidiPortal, now: number) {
    const ground = groundUnder(dest, obstaclesRef.current);
    const aboveGround = dest.y < ground - 1;
    setPlayer((prev) => ({
      ...prev,
      x: dest.x,
      y: dest.y,
      groundY: ground,
      velY: 0,
      state: aboveGround ? "falling" : prev.state,
    }));
    if (aboveGround) {
      landingEngagedRef.current = true;
      landingUntilRef.current = now + BabidiPortalConstants.LANDING_MS;
    }
    playSoundRef.current("portalTeleport");
    onPlayerTeleport?.(dest);
  }

  /**
   * Inicia a travessia do player. Portal terrestre na origem = afundar
   * `GROUND_FALL_DEPTH` (gravidade) antes de cruzar; os demais cruzam na hora.
   */
  function startPlayerWarp(warp: PortalWarp, now: number) {
    if (warp.source.kind === "ground") {
      const targetY = groundFallTargetY(warp.source);
      playerTravelRef.current = { dest: warp.dest, targetY, startTime: now };
      // `groundY` no fundo do buraco: a gravidade desce até lá e "aterra".
      setPlayer((prev) => ({
        ...prev,
        groundY: targetY,
        velY: 0,
        state: "falling",
      }));
      return;
    }
    teleportPlayer(warp.dest, now);
  }

  /** Conclui a travessia do player quando o corpo chega ao fundo do buraco. */
  function updatePlayerTravel(now: number) {
    const travel = playerTravelRef.current;
    if (!travel) return;
    if (!isPlayerTravelDone(travel, player.y, now)) return;
    playerTravelRef.current = null;
    teleportPlayer(travel.dest, now);
  }

  function startEntityWarp(
    group: "npc" | "summon" | "ally",
    id: string,
    key: string,
    fromX: number,
    fromY: number,
    warp: PortalWarp,
  ) {
    startEntityPortalTravel({
      writers,
      group,
      id,
      key,
      fromX,
      fromY,
      warp,
      obstacles: obstaclesRef.current,
      playSound: () => playSoundRef.current("portalTeleport"),
      pushTravel: (travel) => travelRef.current.push(travel),
    });
  }

  /** Avança as quedas em curso; a travessia cruza ao fim do afundamento. */
  function updateTravel() {
    travelRef.current = advancePortalTravels({
      travels: travelRef.current,
      obstacles: obstaclesRef.current,
      writers,
      playSound: () => playSoundRef.current("portalTeleport"),
    });
  }

  function runTeleports(now: number) {
    if (!playerTravelRef.current) {
      const playerWarp = pickWarp("player", player.x, player.y);
      if (playerWarp) startPlayerWarp(playerWarp, now);
    }

    if (!isTraveling("npc")) {
      const npcWarp = pickWarp("npc", npc.x, npc.y);
      if (npcWarp) startEntityWarp("npc", "npc", "npc", npc.x, npc.y, npcWarp);
    }

    for (const summon of summonsRef.current) {
      const key = `summon:${summon.id}`;
      if (isTraveling(key)) continue;
      const warp = pickWarp(key, summon.x, summon.y);
      if (warp) {
        startEntityWarp("summon", summon.id, key, summon.x, summon.y, warp);
      }
    }

    for (const ally of alliesRef.current) {
      const key = `ally:${ally.id}`;
      if (isTraveling(key)) continue;
      const warp = pickWarp(key, ally.x, ally.y);
      if (warp) {
        startEntityWarp("ally", ally.id, key, ally.x, ally.y, warp);
      }
    }

    // Pet: o tick dele é o único que **não** consulta a regra de time (só
    // `isPaused`), então uma queda simulada brigaria com o próprio "seguir o
    // player". Ele atravessa na hora e já sai no chão do destino — nunca preso
    // na linha de um portal suspenso.
    const currentPet = petRef.current;
    if (currentPet) {
      const petWarp = pickWarp("pet", currentPet.x, currentPet.y);
      if (petWarp) {
        const position = getPetWarpPosition(petWarp, obstaclesRef.current);
        writeTravelEntity(writers, "pet", "pet", position.x, position.y);
        playSoundRef.current("portalTeleport");
      }
    }
  }

  /**
   * Warp de projétil: os loops de projétil (NPC e energia do babidi) chamam a
   * cada tick com o centro do projétil. Ele reaparece no outro portal e devolve
   * o `kind` de saída — quem decide a nova direção é o chamador
   * (`getPortalExitDirection`); fica desarmado até sair das duas zonas (evita
   * ping-pong).
   */
  function warpProjectile(
    id: string,
    x: number,
    y: number,
  ): { x: number; y: number; kind: BabidiPortalKind } | null {
    return selectProjectileWarp(id, x, y, portalsRef, disarmedRef);
  }

  function updateLanding(now: number) {
    if (!landingEngagedRef.current) return;
    const airborne = player.y < player.groundY - 1;
    const show = airborne || now < landingUntilRef.current;
    if (show !== landingShownRef.current) {
      landingShownRef.current = show;
      setLanding(show);
    }
    if (!show) landingEngagedRef.current = false;
  }

  return {
    travelRef,
    playerTravelRef,
    landing,
    resetTravel,
    runTeleports,
    updateTravel,
    updatePlayerTravel,
    updateLanding,
    warpProjectile,
  };
}
