import { useEffect, useState } from "react";

export function useVictoryVisibility(isOpen: boolean, skipDelay = false) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsVisible(false);
      return;
    }

    if (skipDelay) {
      setIsVisible(true);
      return;
    }

    const timeout = setTimeout(() => {
      setIsVisible(true);
    }, 3000);

    return () => clearTimeout(timeout);
  }, [isOpen, skipDelay]);

  return isVisible;
}
