import { lazy, Suspense, useEffect, useRef } from "react";
import type { ComponentType, LazyExoticComponent } from "react";

import { useNavbarMenu } from "@/hooks/menu/useNavbar";
import { useNavbar } from "@/contexts/Navbar/NavbarContext";
import { NavbarContainer } from "@/components/Game/Navbar/NavbarContainer";
import { hideBrokenImage } from "@/utils/hideBrokenImage";
import type { MenuScreen } from "@/utils/types/player/navbar";

function lazyNamed<K extends string>(
  load: () => Promise<Record<K, ComponentType>>,
  name: K,
) {
  return lazy(() => load().then((m) => ({ default: m[name] })));
}

const SCREENS: Record<MenuScreen, LazyExoticComponent<ComponentType>> = {
  player: lazyNamed(() => import("./Player"), "Player"),
  character: lazyNamed(() => import("./Character"), "Character"),
  status: lazyNamed(() => import("./Status"), "Status"),
  // Atalho interno: mesma Mochila, entrando direto na aba de equipamentos.
  equipment: lazyNamed(() => import("./Inventory"), "InventoryEquipment"),
  inventory: lazyNamed(() => import("./Inventory"), "Inventory"),
  missions: lazyNamed(() => import("./Missions"), "Mission"),
  bestiary: lazyNamed(() => import("./Bestiary"), "DeliciaDex"),
  professions: lazyNamed(() => import("./Professions"), "Professions"),
  titles: lazyNamed(() => import("./Titles"), "TitlesScreen"),
  pets: lazyNamed(() => import("./Pets"), "Pets"),
  mercantile: lazyNamed(() => import("./Mercantile"), "Mercantile"),
  multiplayer: lazyNamed(() => import("./Multiplayer"), "Multiplayer"),
  saves: lazyNamed(() => import("./Saves"), "Saves"),
  config: lazyNamed(() => import("./Config"), "Config"),
};

export function Navbar() {
  const { screen, selectedIndex, options, onSelect } = useNavbarMenu();
  const { isClosing, finishClose } = useNavbar();
  const finishCloseRef = useRef(finishClose);
  finishCloseRef.current = finishClose;

  useEffect(() => {
    if (!isClosing) return;
    const id = setTimeout(() => finishCloseRef.current(), 600);
    return () => clearTimeout(id);
  }, [isClosing]);

  function handleCloseAnimationEnd() {
    if (isClosing) finishClose();
  }

  if (screen === "menu") {
    return (
      <nav
        className={`navbar ${isClosing ? "closing" : ""}`}
        onAnimationEnd={handleCloseAnimationEnd}
      >
        <ul className="navbarList">
          {options.map((item, index) => (
            <li
              key={item.label}
              className={`navbarItem ${
                selectedIndex === index ? "active" : ""
              }`}
              onClick={() => onSelect(index)}
            >
              <img
                loading="lazy"
                decoding="async"
                className="navbarIcon"
                src={item.icon}
                alt=""
                onError={hideBrokenImage}
              />
              {item.label}
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const Screen = SCREENS[screen];

  return (
    <Suspense fallback={null}>
      <NavbarContainer>
        <Screen />
      </NavbarContainer>
    </Suspense>
  );
}
