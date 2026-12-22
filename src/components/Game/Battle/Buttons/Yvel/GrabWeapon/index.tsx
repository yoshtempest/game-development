import { YVEL_WEAPON_ART } from "@/data/characters/yvel/yvelWeaponArt";
import {
  YVEL_WEAPON_LABELS,
  type YvelWeapon,
} from "@/data/characters/yvel/yvelWeapons";

import styles from "./styles.module.css";

type Props = {
  weapon: YvelWeapon;
  disabled: boolean;
  onClick: () => void;
};

/** Botão que só existe enquanto uma arma cai ao alcance do Yvel. */
export function GrabWeaponButton({ weapon, disabled, onClick }: Props) {
  return (
    <button
      type="button"
      className={styles.button}
      disabled={disabled}
      onClick={onClick}
    >
      <img src={YVEL_WEAPON_ART[weapon].src} alt="" draggable={false} />
      Pegar {YVEL_WEAPON_LABELS[weapon]}
    </button>
  );
}
