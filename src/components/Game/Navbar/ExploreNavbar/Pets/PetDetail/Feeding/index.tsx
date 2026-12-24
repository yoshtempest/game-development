import { ITEMS } from "@/data/items";
import type { PetFood } from "@/gameRules/pets/feeding";

import shared from "@/components/Game/Navbar/ExploreNavbar/Pets/PetDetail/styles.module.css";
import styles from "./styles.module.css";

type Props = {
  foods: PetFood[];
  /** Estrela que recebe o XP: cada uma tem o próprio nível. */
  star: number;
  onFeed: (food: PetFood) => void;
};

/** Comidas da mochila que o pet aceita; cada toque dá uma unidade. */
export function PetFeeding({ foods, star, onFeed }: Props) {
  return (
    <section className={styles.panel}>
      <span className={shared.sectionEyebrow}>ALIMENTAR (★{star})</span>
      {foods.length === 0 ? (
        <span className={styles.hint}>
          Sem comida na mochila. Peixes, colheitas e comidas servem.
        </span>
      ) : (
        <div className={styles.list}>
          {foods.map((food) => {
            const item = ITEMS[food.id];
            return (
              <button
                key={food.id}
                type="button"
                className={styles.food}
                title={item.name}
                aria-label={`Dar ${item.name}: +${food.xp} XP`}
                onClick={() => onFeed(food)}
              >
                <img loading="lazy" decoding="async" src={item.image} alt="" />
                <span>x{food.qty}</span>
                <strong>+{food.xp} XP</strong>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
