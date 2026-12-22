import { getPlayerDimensions } from "@/components/Game/Entities/Player/Battle/utils/getPlayerDimensions";
import { BabidiDomainConstants } from "@/data/characters/babidi";
import type { MachineGamaState } from "@/hooks/battle/player/characters/babidi/domainExpansion/useBabidiDomainExpansion";
import { npcPathProjectile, playerAbilityPath } from "@/utils/paths";

type Props = {
  machineGama: MachineGamaState;
  PLAYER_SIZE: number;
  battleScaleX: number;
  battleScaleY: number;
};

/** Machine Gama sozinho na arena, no mesmo tamanho da forma controlada. */
export function BabidiMachineGama({
  machineGama,
  PLAYER_SIZE,
  battleScaleX,
  battleScaleY,
}: Props) {
  if (!machineGama) return null;

  const size =
    getPlayerDimensions(PLAYER_SIZE).height *
    BabidiDomainConstants.MACHINE_GAMA_SCALE;
  const left = machineGama.x * battleScaleX;
  const top = machineGama.y * battleScaleY;

  return (
    <>
      {machineGama.state === "exploding" && (
        <style>{`
          @keyframes mg-shake {
            0% { transform: translate(-50%, -100%) translate(0,0); }
            25% { transform: translate(-50%, -100%) translate(2px,-2px); }
            50% { transform: translate(-50%, -100%) translate(-2px,2px); }
            75% { transform: translate(-50%, -100%) translate(2px,2px); }
            100% { transform: translate(-50%, -100%) translate(-2px,-2px); }
          }
           @keyframes mg-fade { 0% { opacity: 0.8; } 100% { opacity: 0; } }
        `}</style>
      )}
      <img
        loading="lazy"
        decoding="async"
        src={playerAbilityPath(
          "babidi",
          "domainExpansion",
          `machineGama/${machineGama.state}.webp`,
        )}
        style={{
          position: "absolute",
          left,
          top,
          transform: "translate(-50%, -100%)",
          width: size,
          height: size,
          // O sprite muda de proporção por estado (laser é largo, idle é quase
          // quadrado): `contain` evita esticar o WebP na caixa fixa.
          objectFit: "contain",
          objectPosition: "bottom center",
          zIndex: 15,
          pointerEvents: "none",
          animation:
            machineGama.state === "exploding"
              ? "mg-shake 0.1s infinite, mg-fade 1.2s forwards"
              : undefined,
          opacity: machineGama.state === "exploding" ? 0.8 : 1,
        }}
        alt="Machine Gama"
      />
      {machineGama.state === "exploding" &&
        Array.from({ length: 8 }).map((_, i) => (
          <img
            loading="lazy"
            decoding="async"
            key={i}
            src={npcPathProjectile("/explosion.webp")}
            style={{
              position: "absolute",
              left: left + Math.cos((i / 8) * Math.PI * 2) * 60,
              top: top + Math.sin((i / 8) * Math.PI * 2) * 60,
              width: 60,
              height: 60,
              zIndex: 16,
              pointerEvents: "none",
            }}
            alt="explosion"
          />
        ))}
    </>
  );
}
