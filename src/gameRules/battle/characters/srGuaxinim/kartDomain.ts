import { KartDomainConstants as C } from "@/data/characters/srGuaxinim/kartDomain";
import { ProjectileConstants } from "@/data/projectile";

/** Carrinho em cena: correndo, piscando parado ou explodindo. */
export type BombKartVisual = {
  x: number;
  y: number;
  facing: "left" | "right";
  phase: "driving" | "blinking" | "exploding";
};

export type DomainKart = BombKartVisual & {
  id: number;
  /** Tempo restante da fase atual; só conta piscando ou explodindo. */
  leftMs: number;
};

/** Fundo do domínio: `expansion.webp` em cena e depois tons de cinza. */
export type KartDomainPhase = "flashing" | "monochrome";

export function getKartDomainPhase(ageMs: number): KartDomainPhase {
  return ageMs < C.FLASH_MS ? "flashing" : "monochrome";
}

/** Nasce fora da tela, alternando os lados: dois seguidos nunca saem juntos. */
export function createDomainKart(id: number, groundY: number): DomainKart {
  const fromLeft = id % 2 === 0;
  return {
    id,
    x: fromLeft
      ? -ProjectileConstants.OFFSCREEN_MARGIN
      : ProjectileConstants.MAP_WIDTH + ProjectileConstants.OFFSCREEN_MARGIN,
    y: groundY,
    facing: fromLeft ? "right" : "left",
    phase: "driving",
    leftMs: 0,
  };
}

/** Tem outro na frente de `kart`, perto demais? Empatados, passa o mais antigo. */
function isBehind(kart: DomainKart, other: DomainKart, dir: 1 | -1): boolean {
  const ahead = (other.x - kart.x) * dir;
  return ahead < C.GAP_PX && (ahead > 0 || (ahead === 0 && other.id < kart.id));
}

function drive(
  kart: DomainKart,
  enemyX: number,
  others: readonly DomainKart[],
): DomainKart {
  const dir = enemyX < kart.x ? -1 : 1;
  const facing = dir === 1 ? "right" : "left";
  const near = others.filter((o) => isBehind(kart, o, dir));
  // O inimigo trocou de lado e juntou dois: o de trás espera o da frente abrir.
  if (near.some((o) => o.phase === "driving" && o.facing === facing)) {
    return { ...kart, facing };
  }
  const blocked = near.some((o) => o.phase === "blinking");
  if (blocked || Math.abs(enemyX - kart.x) <= C.STOP_PX) {
    return { ...kart, facing, phase: "blinking", leftMs: C.FUSE_MS };
  }
  return { ...kart, facing, x: kart.x + dir * C.SPEED_PX };
}

/**
 * Um tick de todos os carrinhos. Quem alcança o inimigo, ou a traseira de outro
 * já parado, para e pisca: é isso que impede dois no mesmo lugar.
 */
export function stepDomainKarts(
  karts: readonly DomainKart[],
  enemyX: number,
): { karts: DomainKart[]; exploded: DomainKart[] } {
  // Atualizada durante o tick: cada um enxerga onde os anteriores já pararam.
  const current = [...karts];
  const next: DomainKart[] = [];
  const exploded: DomainKart[] = [];
  for (const [index, kart] of karts.entries()) {
    if (kart.phase === "driving") {
      const others = current.filter((o) => o.id !== kart.id);
      const moved = drive(kart, enemyX, others);
      current[index] = moved;
      next.push(moved);
      continue;
    }
    const leftMs = kart.leftMs - C.TICK_MS;
    if (leftMs > 0) {
      next.push({ ...kart, leftMs });
    } else if (kart.phase === "blinking") {
      const boom: DomainKart = {
        ...kart,
        phase: "exploding",
        leftMs: C.EXPLOSION_MS,
      };
      next.push(boom);
      exploded.push(boom);
    }
  }
  return { karts: next, exploded };
}
