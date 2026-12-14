import { useMemo, useState } from "react";

import { useMercantile } from "@/hooks/menu/useMercantile";
import {
  getResourceImage,
  getResourceName,
  getResourceValue,
  isFairCustomTrade,
  type MercantileResource,
} from "@/gameRules/mercantile/mercantile";
import { hideBrokenImage } from "@/utils/hideBrokenImage";

import styles from "./styles.module.css";

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function Mercantile() {
  const {
    offers,
    acceptOffer,
    doCustomTrade,
    getRemainingMs,
    inventoryOptions,
    allWantOptions,
    getOwnedQty,
  } = useMercantile();

  const [giveId, setGiveId] = useState<ItemId>("kwanzas");
  const [giveQty, setGiveQty] = useState(100);
  const [wantId, setWantId] = useState<ItemId>("porcao_arroz");
  const [wantQty, setWantQty] = useState(1);

  const customGive: MercantileResource = useMemo(
    () => ({ itemId: giveId, quantity: Math.max(1, Math.floor(giveQty || 1)) }),
    [giveId, giveQty],
  );
  const customWant: MercantileResource = useMemo(
    () => ({ itemId: wantId, quantity: Math.max(1, Math.floor(wantQty || 1)) }),
    [wantId, wantQty],
  );

  const fair = isFairCustomTrade(customGive, customWant);
  const giveValue = getResourceValue(customGive.itemId, customGive.quantity);
  const wantValue = getResourceValue(customWant.itemId, customWant.quantity);
  const customGiveOwned = getOwnedQty(giveId);
  const customHasEnough = customGiveOwned >= customGive.quantity;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Mercantil</h2>
        <p className={styles.subtitle}>
          Troque recursos com mercadores. Ofertas concluídas voltam em 10 minutos.
        </p>
      </div>

      <div className={styles.cards}>
        {offers.map((offer) => {
          const remaining = getRemainingMs(offer);
          const locked = offer.completed && remaining > 0;
          const giveName = getResourceName(offer.give.itemId);
          const wantName = getResourceName(offer.want.itemId);
          const giveImg = getResourceImage(offer.give.itemId);
          const wantImg = getResourceImage(offer.want.itemId);
          const giveOwned = getOwnedQty(offer.give.itemId);
          const hasEnough = giveOwned >= offer.give.quantity;

          return (
            <button
              key={offer.id}
              type="button"
              className={`${styles.card} ${locked ? styles.cardLocked : ""}`}
              disabled={locked}
              onClick={() => acceptOffer(offer.id)}
              title={
                locked
                  ? `Disponível em ${formatRemaining(remaining)}`
                  : "Clique para trocar"
              }
            >
              <p className={styles.cardText}>
                "Você me dá <strong className={!locked && !hasEnough ? styles.qtyMissing : ""}>{offer.give.quantity}x {giveName}</strong> e eu
                lhe dou <strong>{offer.want.quantity}x {wantName}</strong>"
              </p>

              <div className={styles.tradeRow}>
                <div className={styles.tradeSide}>
                  {giveImg ? (
                    <img src={giveImg} alt="" className={styles.itemIcon} onError={hideBrokenImage} />
                  ) : null}
                  <span className={`${styles.qty} ${!locked && !hasEnough ? styles.qtyMissing : ""}`}>x{offer.give.quantity}</span>
                </div>
                <span className={styles.arrow}>→</span>
                <div className={styles.tradeSide}>
                  {wantImg ? (
                    <img src={wantImg} alt="" className={styles.itemIcon} onError={hideBrokenImage} />
                  ) : null}
                  <span className={styles.qty}>x{offer.want.quantity}</span>
                </div>
              </div>

              <div className={styles.cardFooter}>
                {locked ? (
                  <span className={styles.cooldown}>Volta em {formatRemaining(remaining)}</span>
                ) : (
                  <span className={styles.action}>Trocar</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className={styles.custom}>
        <h3 className={styles.customTitle}>Troca personalizada</h3>
        <p className={styles.customHint}>
          Escolha o que oferecer e o que deseja. A troca precisa ter valor semelhante.
        </p>

        <div className={styles.customGrid}>
          <label className={styles.field}>
            <span className={styles.label}>Você oferece</span>
            <select
              className={styles.select}
              value={giveId}
              onChange={(e) => setGiveId(e.target.value as ItemId)}
            >
              {(inventoryOptions.length > 0 ? inventoryOptions : [{ id: "kwanzas" as ItemId, name: "Kwanzas", qty: 0 }]).map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name} {("qty" in opt && opt.qty) ? `(x${opt.qty})` : ""}
                </option>
              ))}
            </select>
            <input
              className={`${styles.input} ${!customHasEnough ? styles.inputMissing : ""}`}
              type="number"
              min={1}
              value={giveQty}
              onChange={(e) => setGiveQty(Number(e.target.value))}
            />
            {!customHasEnough && (
              <span className={styles.qtyMissing}>Você tem: x{customGiveOwned}</span>
            )}
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Você quer</span>
            <select
              className={styles.select}
              value={wantId}
              onChange={(e) => setWantId(e.target.value as ItemId)}
            >
              {allWantOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
            <input
              className={styles.input}
              type="number"
              min={1}
              value={wantQty}
              onChange={(e) => setWantQty(Number(e.target.value))}
            />
          </label>
        </div>

        <div className={styles.customFooter}>
          <span className={styles.valueInfo}>
            Valor: {giveValue} → {wantValue} {fair ? "(justa)" : "(injusta)"}
          </span>
          <button
            type="button"
            className={styles.tradeButton}
            disabled={!fair}
            onClick={() => doCustomTrade(customGive, customWant)}
          >
            Trocar
          </button>
        </div>
      </div>
    </div>
  );
}
