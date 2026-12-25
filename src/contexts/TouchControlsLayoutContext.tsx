import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { TOUCH_CONTROLS_LAYOUT_KEY } from "@/data/storageKeys";
import {
  DEFAULT_TOUCH_CONTROLS_LAYOUT,
  clampControlPosition,
  mirrorTouchControlsLayout,
  parseTouchControlsLayout,
  type ControlPosition,
  type TouchControlId,
  type TouchControlsLayout,
} from "@/utils/touchControlsLayout";

type TouchControlsLayoutContextValue = {
  layout: TouchControlsLayout;
  isEditing: boolean;
  startEditing: () => void;
  stopEditing: () => void;
  setControlPosition: (id: TouchControlId, position: ControlPosition) => void;
  resetLayout: () => void;
  /** Inverte os lados, para jogar com a mão esquerda nos botões. */
  mirrorLayout: () => void;
};

const TouchControlsLayoutContext =
  createContext<TouchControlsLayoutContextValue | null>(null);

function readLayout(): TouchControlsLayout {
  if (typeof window === "undefined") return DEFAULT_TOUCH_CONTROLS_LAYOUT;
  return parseTouchControlsLayout(localStorage.getItem(TOUCH_CONTROLS_LAYOUT_KEY));
}

type Props = {
  children: React.ReactNode;
};

export function TouchControlsLayoutProvider({ children }: Props) {
  const [layout, setLayout] = useState<TouchControlsLayout>(readLayout);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    localStorage.setItem(TOUCH_CONTROLS_LAYOUT_KEY, JSON.stringify(layout));
  }, [layout]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
  }, []);

  const stopEditing = useCallback(() => {
    setIsEditing(false);
  }, []);

  const setControlPosition = useCallback(
    (id: TouchControlId, position: ControlPosition) => {
      setLayout((prev) => ({
        ...prev,
        [id]: clampControlPosition(position),
      }));
    },
    [],
  );

  const resetLayout = useCallback(() => {
    setLayout(DEFAULT_TOUCH_CONTROLS_LAYOUT);
  }, []);

  const mirrorLayout = useCallback(() => {
    setLayout(mirrorTouchControlsLayout);
  }, []);

  const value = useMemo(
    () => ({
      layout,
      isEditing,
      startEditing,
      stopEditing,
      setControlPosition,
      resetLayout,
      mirrorLayout,
    }),
    [layout, isEditing, startEditing, stopEditing, setControlPosition, resetLayout, mirrorLayout],
  );

  return (
    <TouchControlsLayoutContext.Provider value={value}>
      {children}
    </TouchControlsLayoutContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTouchControlsLayout() {
  const ctx = useContext(TouchControlsLayoutContext);
  if (!ctx) {
    throw new Error("useTouchControlsLayout must be used within TouchControlsLayoutProvider");
  }
  return ctx;
}
