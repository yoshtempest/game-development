import { useEffect, useRef } from "react";
import { useCameraShake } from "@/hooks/battle/effects/useCameraShake";
import { ProjectileConstants } from "@/data/projectile";
import { VASTOLORD_ROAR_SCREAM_FRAMES } from "@/data/characters/marshadow/vastolordForm";
import type { BattleCameraParams } from "./types";
import { useEagerState } from "@/hooks/useEagerState";
import {
  clearGameInterval,
  GAME_TICK_MS,
  setGameInterval,
} from "@/utils/gameTicker";

/** Fração do caminho andada por tick (equivale a 0.1 e 0.12 a 60 quadros/s). */
const PAN_FACTOR = 0.119;
const ZOOM_FACTOR = 0.142;

/** Anda uma fração até o alvo e encaixa nele quando falta menos que `snap`. */
function approach(from: number, to: number, factor: number, snap: number) {
  const next = from + (to - from) * factor;
  return Math.abs(next - to) < snap ? to : next;
}

export function useBattleCamera(params: BattleCameraParams) {
  const {
    containerWidth,
    containerHeight,
    screenWidth,
    initialBgPosRef,
    player,
    npc,
    spectatorFocus,
    cameraFocus,
    sphereFocus,
    mugetsuSweep,
    domainExpansionActive,
    damageNumbers,
    castActive,
    transformationFrame,
  } = params;

  const focusEntity =
    cameraFocus?.entity === "npc" ? npc : (spectatorFocus ?? player);

  const focus = mugetsuSweep
    ? { x: mugetsuSweep.x, y: player.y }
    : sphereFocus
      ? { x: sphereFocus.x, y: sphereFocus.y }
      : { x: focusEntity.x, y: focusEntity.y };

  const bgXMin = initialBgPosRef.current.x;
  const maxOffsetX = screenWidth - containerWidth;
  const bgXMax =
    initialBgPosRef.current.x + (maxOffsetX * 200) / containerWidth;

  const targetBgX = Math.max(
    bgXMin,
    Math.min((focus.x / ProjectileConstants.MAP_WIDTH) * 100, bgXMax),
  );
  const targetBgY = Math.max(
    0,
    Math.min((focus.y / ProjectileConstants.MAP_HEIGHT) * 100, 100),
  );

  const [bgPos, setBgPos] = useEagerState({ x: targetBgX, y: targetBgY });
  const { x: bgPosX, y: bgPosY } = bgPos;

  const bgTargetRef = useRef({ x: targetBgX, y: targetBgY });
  bgTargetRef.current.x = targetBgX;
  bgTargetRef.current.y = targetBgY;

  const worldOffsetX =
    (containerWidth * 0.5 * (bgPosX - initialBgPosRef.current.x)) / 100;
  const worldOffsetY =
    (containerHeight * 0.5 * (bgPosY - initialBgPosRef.current.y)) / 100;

  const baseZoom = sphereFocus ? 1 : (cameraFocus?.zoom ?? 1);
  const domainZoom = domainExpansionActive ? 1 / 1.4 : 1;
  const zoomTarget = baseZoom * domainZoom;

  const [zoom, setZoom] = useEagerState(zoomTarget);
  const zoomTargetRef = useRef(zoomTarget);
  zoomTargetRef.current = zoomTarget;

  // A câmera anda no relógio da batalha, junto com quem ela segue: num
  // `requestAnimationFrame` próprio ela custava um render extra por quadro.
  const isPanning = bgPosX !== targetBgX || bgPosY !== targetBgY;
  useEffect(() => {
    if (!isPanning) return;
    const id = setGameInterval(() => {
      const target = bgTargetRef.current;
      setBgPos((prev) => {
        const x = approach(prev.x, target.x, PAN_FACTOR, 0.5);
        const y = approach(prev.y, target.y, PAN_FACTOR, 0.5);
        return x === prev.x && y === prev.y ? prev : { x, y };
      });
    }, GAME_TICK_MS);
    return () => clearGameInterval(id);
  }, [isPanning, setBgPos]);

  const isZooming = zoom !== zoomTarget;
  useEffect(() => {
    if (!isZooming) return;
    const id = setGameInterval(() => {
      setZoom((prev) =>
        approach(prev, zoomTargetRef.current, ZOOM_FACTOR, 0.001),
      );
    }, GAME_TICK_MS);
    return () => clearGameInterval(id);
  }, [isZooming, setZoom]);

  const groundShakeActive =
    params.groundShakeActive ??
    npc.projectiles.some(
      (p) =>
        p.variant === "ground" &&
        p.detonatesOnHit === true &&
        !p.impacted &&
        (p.dirX > 0 ? p.x < player.x : p.x > player.x),
    );

  const screamShakeActive =
    transformationFrame != null &&
    transformationFrame < VASTOLORD_ROAR_SCREAM_FRAMES;

  // Os dois elementos que tremem. O deslocamento sai em `translate`, que compõe
  // por fora do `transform` do React; o fundo, já ampliado, acompanha o zoom.
  const shakeWorldRef = useRef<HTMLDivElement>(null);
  const shakeBackgroundRef = useRef<HTMLDivElement>(null);
  const applyShake = ({ x, y }: { x: number; y: number }) => {
    if (shakeWorldRef.current) {
      shakeWorldRef.current.style.translate = `${-x}px ${-y}px`;
    }
    if (shakeBackgroundRef.current) {
      shakeBackgroundRef.current.style.translate = `${x * zoom}px ${y * zoom}px`;
    }
  };
  useCameraShake(
    applyShake,
    damageNumbers as never,
    groundShakeActive,
    castActive,
    screamShakeActive,
  );

  const bgBaseW = containerWidth * 1.5;
  const bgBaseH = containerHeight * 1.5;
  const focusScreenX = focus.x - worldOffsetX;
  const focusScreenY = focus.y - worldOffsetY;

  const denomX = containerWidth - zoom * bgBaseW;
  const denomY = containerHeight - zoom * bgBaseH;
  const adjustedBgX =
    denomX === 0
      ? bgPosX
      : (zoom * (containerWidth - bgBaseW) * bgPosX +
          100 * (1 - zoom) * focusScreenX) /
        denomX;
  const adjustedBgY =
    denomY === 0
      ? bgPosY
      : (zoom * (containerHeight - bgBaseH) * bgPosY +
          100 * (1 - zoom) * focusScreenY) /
        denomY;

  return {
    bgPosX,
    bgPosY,
    bgTargetRef,
    worldOffsetX,
    worldOffsetY,
    zoom,
    shakeWorldRef,
    shakeBackgroundRef,
    adjustedBgX,
    adjustedBgY,
    focus,
  };
}
