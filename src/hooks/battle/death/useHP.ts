import { useState, useEffect, useRef } from "react";

import { useBattleHealth } from "@/contexts/Battle/BattleHealthContext";

import { useEagerState } from "@/hooks/useEagerState";
import { useLatestRef } from "@/hooks/useLatestRef";

export function useBattleHP(
  playerMaxHp: number,
  npcMaxHp: number,
  initialShield: number = 0,
  savedPlayerHP?: number | null,
  playerLevel?: number,
  playerCharacter?: CharacterId,
) {
  const prevMaxHpRef = useRef(playerMaxHp);
  // O nível anterior vem junto do personagem a que pertence: trocar de
  // personagem durante a batalha muda o número sem que ele tenha subido.
  const prevLevelRef = useRef<{ character?: CharacterId; level?: number }>({
    character: playerCharacter,
    level: playerLevel,
  });
  const [playerHP, setPlayerHP] = useState(() => {
    if (savedPlayerHP != null && savedPlayerHP > 0) {
      return Math.min(savedPlayerHP, playerMaxHp);
    }
    return playerMaxHp;
  });
  // Vida não espera o próximo desenho: morte e troca de fase saem dela.
  const [npcHP, setNpcHP, npcHPRef] = useEagerState(npcMaxHp, () => true);
  const [playerShield, setPlayerShield] = useState(initialShield);

  useEffect(() => {
    const prev = prevLevelRef.current;
    const characterChanged =
      prev.character !== undefined && playerCharacter !== prev.character;
    const leveledUp =
      !characterChanged &&
      playerLevel != null &&
      prev.level != null &&
      playerLevel > prev.level;

    prevLevelRef.current = { character: playerCharacter, level: playerLevel };

    const prevMax = prevMaxHpRef.current;
    prevMaxHpRef.current = playerMaxHp;

    if (characterChanged) {
      // Troca de personagem: preserva a proporção do HP no max do novo personagem.
      // Sem isso, o HP absoluto "vaza" (ex.: 1.000.000 num personagem de 100 HP).
      setPlayerHP((hp) => {
        if (prevMax <= 0) return Math.min(hp, playerMaxHp);
        const ratio = Math.min(1, Math.max(0, hp / prevMax));
        return Math.min(playerMaxHp, Math.max(0, Math.round(playerMaxHp * ratio)));
      });
      return;
    }

    if (leveledUp) {
      // Subir de nível cura para 100% — dentro de batalha o HP vive neste
      // state, então o `battleHP: null` gravado pelo addXP não chega aqui.
      setPlayerHP(playerMaxHp);
      return;
    }

    if (playerMaxHp > prevMax) {
      const diff = playerMaxHp - prevMax;
      setPlayerHP((hp) => Math.min(playerMaxHp, hp + diff));
      return;
    }

    if (playerMaxHp < prevMax) {
      setPlayerHP((hp) => Math.min(playerMaxHp, hp));
    }
  }, [playerLevel, playerCharacter, playerMaxHp]);

  useEffect(() => {
    setNpcHP(npcMaxHp);
  }, [npcMaxHp, setNpcHP]);

  const battleHealth = useBattleHealth();
  const playerHPRef = useLatestRef(playerHP);
  const playerMaxHpRef = useLatestRef(playerMaxHp);

  // Poção de cura em batalha: este hook é o dono da vida, então é ele quem
  // se registra como `healer` para o inventário (irmão da cena) conseguir curar.
  useEffect(() => {
    if (!battleHealth) return;
    return battleHealth.registerHealer((ratio) => {
      const current = playerHPRef.current;
      const max = playerMaxHpRef.current;
      if (current <= 0 || current >= max) return false;
      setPlayerHP(Math.min(max, current + Math.round(max * ratio)));
      return true;
    });
  }, [battleHealth, playerHPRef, playerMaxHpRef]);

  useEffect(() => {
    setPlayerShield(initialShield);
  }, [initialShield]);

  return {
    playerHP,
    setPlayerHP,
    npcHP,
    npcHPRef,
    setNpcHP,
    playerShield,
    setPlayerShield,
  };
}
