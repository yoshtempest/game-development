import styles from "./styles.module.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { Ticket } from "lucide-react";
import { useCharacterProgress } from "@/contexts/Progress/CharacterProgressContext";
import { NPC_CARDS } from "@/data/npc";
import { REDEEMED_CARDS_KEY } from "@/data/storageKeys";

/**
 * Códigos já resgatados.
 *
 * Um valor corrompido no storage derrubava o handler inteiro com
 * SyntaxError: o resgate parava de funcionar até o jogador limpar o
 * navegador. Tratar como lista vazia degrada bem — o pior caso é
 * reaproveitar um código.
 */
function loadRedeemedCards(): string[] {
  try {
    const raw = localStorage.getItem(REDEEMED_CARDS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}
import { useInventory } from "@/contexts/Navbar/InventoryContext";
import { usePlayer } from "@/contexts/PlayerContext";

type Props = {
  isSelected: boolean;
};

export function CardRedeem({ isSelected }: Props) {
  const { addCoins, addHyperCoins } = useCharacterProgress();

  const { addItem } = useInventory();
  const { player } = usePlayer();
  const [cardCode, setCardCode] = useState("");
  const [redeemMessage, setRedeemMessage] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (isSelected) sectionRef.current?.scrollIntoView({ block: "nearest" });
  }, [isSelected]);

  const handleRedeemCard = useCallback(() => {
    const code = cardCode.trim();
    if (!code) {
      setRedeemMessage("Digite um código válido.");
      setRedeemSuccess(false);
      return;
    }

    const card = Object.values(NPC_CARDS).find((c) => c.code === code);
    if (!card) {
      setRedeemMessage("Código inválido.");
      setRedeemSuccess(false);
      return;
    }

    const redeemed = loadRedeemedCards();
    if (redeemed.includes(code)) {
      setRedeemMessage("Código já utilizado.");
      setRedeemSuccess(false);
      return;
    }

    redeemed.push(code);
    localStorage.setItem(REDEEMED_CARDS_KEY, JSON.stringify(redeemed));

    if (card.reward.coins) {
      addCoins(player.character, card.reward.coins);
    }
    if (card.reward.hyperCoins) {
      addHyperCoins(player.character, card.reward.hyperCoins);
    }
    if (card.reward.items) {
      for (const item of card.reward.items) {
        addItem({ id: item.id as ItemId, qty: item.qty ?? 1 });
      }
    }

    setRedeemMessage(`Carta "${card.name}" resgatada com sucesso!`);
    setRedeemSuccess(true);
    setCardCode("");
  }, [cardCode, player.character, addCoins, addHyperCoins, addItem]);

  return (
    <section
      ref={sectionRef}
      className={`${styles.cardRedeemSection} ${isSelected ? styles.selected : ""}`}
    >
      <div className="navbarContainerRow sectionHeader">
        <Ticket />
        <h2>Resgatar Carta</h2>
      </div>
      <div className={styles.cardRedeemRow}>
        <input
          type="number"
          className={styles.cardInput}
          placeholder="Digite o código"
          value={cardCode}
          onChange={(e) => {
            setCardCode(e.target.value);
            setRedeemMessage(null);
          }}
          maxLength={10}
        />
        <button
          className={styles.redeemButton}
          onClick={handleRedeemCard}
          type="button"
        >
          Resgatar
        </button>
      </div>
      {redeemMessage && (
        <p
          className={`${styles.redeemMessage} ${redeemSuccess ? styles.success : ""}`}
        >
          {redeemMessage}
        </p>
      )}
    </section>
  );
}
