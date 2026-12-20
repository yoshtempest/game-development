import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import type { OnlinePlayer } from "@/contexts/onlineTypes";

export function isInBattlePath(pathname: string): boolean {
  return (
    ROUTE_TO_BATTLE_KEY[pathname] !== undefined ||
    pathname.startsWith("/battle/tester/")
  );
}

export function getFrontTile(
  player: Pick<Player, "direction" | "gridX" | "gridY">,
): { x: number; y: number } {
  const dx =
    player.direction === "left" ? -1 : player.direction === "right" ? 1 : 0;
  const dy =
    player.direction === "up" ? -1 : player.direction === "down" ? 1 : 0;
  return { x: player.gridX + dx, y: player.gridY + dy };
}

export function findRemoteAhead(
  players: OnlinePlayer[] | undefined,
  playerId: string,
  pathname: string,
  frontTile: { x: number; y: number },
): OnlinePlayer | undefined {
  return players?.find(
    (p) =>
      p.id !== playerId &&
      p.scene === pathname &&
      p.x === frontTile.x &&
      p.y === frontTile.y,
  );
}
