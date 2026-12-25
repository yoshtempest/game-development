import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

import { useEquipment } from "@/contexts/Navbar/EquipmentContext";
import { useSoundEffects } from "@/contexts/SoundEffectsContext";

import { UnlockCard } from "@/components/Game/Unlock/UnlockCard";

import { ROUTE_TO_BATTLE_KEY } from "@/data/battle/config";
import { PET_DROPS } from "@/data/characters/pets/petDrops";
import { getEquipmentById } from "@/data/equipment";

import { npcPath } from "@/utils/paths";
import {
  petFallbackImagePath,
  petNpcType,
} from "@/utils/character/petVisuals";

/**
 * Modal de "pet desbloqueado" (issue #480): a mesma carta do
 * `CharacterUnlockModal`.
 *
 * A fila é local e alimentada pelo `newlyUnlockedPetIds` do
 * `EquipmentContext`, que só recebe o pet no **primeiro** drop. Ela não pode
 * ler a lista diretamente porque o menu de Pets limpa essa lista ao fechar
 * (badge de "novo"); o `seenRef` garante que cada pet anuncia uma vez por
 * sessão, mesmo que a lista volte a contê-lo.
 *
 * Durante a batalha o modal fica pendente: o drop sai na morte do NPC, e um
 * overlay que captura o input por cima da tela de vitória travaria o fluxo de
 * recompensas. Ele aparece assim que o jogador volta para a exploração.
 */
export function PetUnlockModal() {
  const { newlyUnlockedPetIds } = useEquipment();
  const { playSound } = useSoundEffects();
  const location = useLocation();

  const [queue, setQueue] = useState<string[]>([]);
  const seenRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fresh = newlyUnlockedPetIds.filter((id) => !seenRef.current.has(id));
    if (fresh.length === 0) return;
    for (const id of fresh) seenRef.current.add(id);
    setQueue((prev) => [...prev, ...fresh]);
  }, [newlyUnlockedPetIds]);

  const inBattle = ROUTE_TO_BATTLE_KEY[location.pathname] !== undefined;
  const current = inBattle ? null : (queue[0] ?? null);

  function dismiss() {
    setQueue((prev) => prev.slice(1));
  }

  if (!current) return null;

  const pet = getEquipmentById(current);
  const petName = pet?.name ?? PET_DROPS[current]?.npcLabel ?? current;
  const npcType = petNpcType({
    id: current,
    dropNpc: PET_DROPS[current]?.npcType ?? null,
  });

  return (
    <UnlockCard
      key={current}
      headline="Novo pet desbloqueado!"
      name={petName}
      art={[
        npcPath(`/${npcType}/unlockment.webp`),
        petFallbackImagePath(npcType),
      ]}
      onReveal={() => playSound("petUnlocked")}
      onDismiss={dismiss}
    />
  );
}
