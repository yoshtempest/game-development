import { useCallback, useEffect, useRef } from "react";
import { useLatestRef } from "@/hooks/useLatestRef";
import type { BattleNet } from "@/hooks/battle/useBattleNet";
import type { useBattleSystem } from "@/hooks/battle/main/battleSystem/useSystem";
import {
  PLAYER_STATE_HEARTBEAT_MS,
  PLAYER_STATE_INTERVAL_MS,
  PLAYER_STATE_STATIC_REFRESH_MS,
} from "./types";

type Props = {
  player: Player;
  battle: ReturnType<typeof useBattleSystem>;
  net: BattleNet;
  onlineConnected: boolean;
  onlinePlayerName: string | null;
};

/**
 * Publica o estado do jogador local na sala (`battlePlayerState`) para o
 * parceiro espelhar posição/HP/animação. Só o guest publica (o líder é a fonte
 * do NPC e não espelha a si mesmo); o payload é deduplicado para não gastar
 * banda repetindo o que não mudou.
 */
export function useOnlinePlayerSync({
  player,
  battle,
  net,
  onlineConnected,
  onlinePlayerName,
}: Props) {
  const { send, isHost, isPvp } = net;

  // O que muda rápido (posição/HP/estado) sai sempre; o que é fixo na luta
  // (maxHp/armadura/nível/nome/personagem) só vai quando muda — é o que o PvP
  // usa no funil de dano e no HUD, e não precisa repetir 10 vezes por segundo.
  const battlePlayerDynamicRef = useLatestRef({
    x: player.x,
    y: player.y,
    hp: battle.playerHP,
    state: player.state,
    direction: player.battleDirection,
  });
  const battlePlayerStaticRef = useLatestRef({
    maxHp: battle.playerMaxHp,
    armor: battle.totalArmor,
    level: battle.char.level,
    name: onlinePlayerName,
    character: player.character,
  });
  const lastPlayerStaticKeyRef = useRef<string | null>(null);
  const lastPlayerStaticSentAtRef = useRef(0);
  const lastPlayerDynamicKeyRef = useRef<string | null>(null);
  const lastPlayerSentAtRef = useRef(0);

  const sendBattlePlayerState = useCallback(() => {
    if (isHost || !onlineConnected) return;
    const dynamic = battlePlayerDynamicRef.current;
    const statics = battlePlayerStaticRef.current;
    const dynamicKey = `${dynamic.x}|${dynamic.y}|${dynamic.hp}|${dynamic.state}|${dynamic.direction}`;
    const staticKey = `${statics.maxHp}|${statics.armor.physical}|${statics.armor.magical}|${statics.level}|${statics.name}|${statics.character}`;
    const now = Date.now();
    const staticChanged = staticKey !== lastPlayerStaticKeyRef.current;
    // Parado e sem mudança: só o heartbeat de 1 s justifica um pacote.
    if (
      !staticChanged &&
      dynamicKey === lastPlayerDynamicKeyRef.current &&
      now - lastPlayerSentAtRef.current < PLAYER_STATE_HEARTBEAT_MS
    ) {
      return;
    }
    // Nem toda mudança de posição carrega os campos fixos: eles vão quando
    // mudam ou no refresh periódico que cobre quem entrou depois do 1º pacote.
    const includeStatic =
      staticChanged ||
      now - lastPlayerStaticSentAtRef.current >= PLAYER_STATE_STATIC_REFRESH_MS;
    if (includeStatic) {
      lastPlayerStaticKeyRef.current = staticKey;
      lastPlayerStaticSentAtRef.current = now;
    }
    lastPlayerDynamicKeyRef.current = dynamicKey;
    lastPlayerSentAtRef.current = now;
    send({
      type: "battlePlayerState",
      ...dynamic,
      ...(includeStatic ? statics : {}),
    });
  }, [
    isHost,
    onlineConnected,
    send,
    battlePlayerDynamicRef,
    battlePlayerStaticRef,
  ]);

  useEffect(() => {
    if (isHost || !onlineConnected) return;
    const id = setInterval(sendBattlePlayerState, PLAYER_STATE_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isHost, onlineConnected, sendBattlePlayerState]);

  // Reconexão: força o próximo pacote a carregar de novo os campos fixos, que
  // o outro lado pode ter perdido ao voltar para a sala.
  useEffect(() => {
    if (onlineConnected) return;
    lastPlayerStaticKeyRef.current = null;
    lastPlayerStaticSentAtRef.current = 0;
    lastPlayerDynamicKeyRef.current = null;
    lastPlayerSentAtRef.current = 0;
  }, [onlineConnected]);

  // Mudança de estado (ataque, pulo, direção) não pode esperar o próximo tick
  // de 100 ms: sem isso a animação remota chega atrasada e "trava" no meio do
  // golpe. `sendBattlePlayerState` deduplica, então isso não vira spam.
  useEffect(() => {
    if (isHost || !onlineConnected) return;
    sendBattlePlayerState();
  }, [
    isHost,
    onlineConnected,
    player.state,
    player.battleDirection,
    sendBattlePlayerState,
  ]);

  // Guest solicita re-sync ao conectar (no duelo não há líder para responder).
  useEffect(() => {
    if (isHost || isPvp) return;
    if (!net.connected) return;
    send({ type: "requestSync" });
  }, [isHost, isPvp, net.connected, send]);
}
