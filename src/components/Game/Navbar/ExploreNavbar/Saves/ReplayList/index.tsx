import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router";
import { loadReplays, deleteReplay } from "@/data/replays";
import type { ReplayData } from "@/utils/types/replay";
import { useLatestRef } from "@/hooks/useLatestRef";
import { useGameControlsLayer } from "@/hooks/game/useGameControlsLayer";
import { useMenuSFX } from "@/hooks/menu/useMenuSFX";
import { ReplayCard } from "./ReplayCard";
import { ReplayDeleteConfirm, ReplayEmptyState } from "./ReplayStates";
import styles from "./styles.module.css";

type Props = {
  isOnTab: boolean;
};

export function ReplayList({ isOnTab }: Props) {
  const navigate = useNavigate();
  const [replays, setReplays] = useState<ReplayData[]>(() => loadReplays());
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const { playMove, playSelect } = useMenuSFX();

  useEffect(() => {
    setReplays(loadReplays());
  }, []);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.children[selectedIndex] as HTMLElement;
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [selectedIndex]);

  const selectedIndexRef = useLatestRef(selectedIndex);
  const replaysRef = useLatestRef(replays);
  const confirmDeleteRef = useLatestRef(confirmDelete);
  const isOnTabRef = useLatestRef(isOnTab);
  const playMoveRef = useLatestRef(playMove);
  const playSelectRef = useLatestRef(playSelect);
  const navigateRef = useLatestRef(navigate);

  const watchReplay = useCallback(
    (id: string) => {
      sessionStorage.setItem("replayTarget", id);
      void navigateRef.current("/");
    },
    [navigateRef],
  );

  useGameControlsLayer(
    {
      onUp: () => {
        if (isOnTabRef.current || confirmDeleteRef.current) return;
        if (replaysRef.current.length === 0) return;

        if (selectedIndexRef.current === 0) {
          return;
        }

        playMoveRef.current();
        setSelectedIndex((prev) => prev - 1);
      },
      onDown: () => {
        if (isOnTabRef.current || confirmDeleteRef.current) return;
        if (replaysRef.current.length === 0) return;

        playMoveRef.current();
        setSelectedIndex((prev) => (prev + 1) % replaysRef.current.length);
      },
      onConfirm: () => {
        if (isOnTabRef.current || confirmDeleteRef.current) return;

        const r = replaysRef.current[selectedIndexRef.current];
        if (!r) return;

        playSelectRef.current();
        watchReplay(r.id);
      },
      onCancel: () => {
        if (confirmDeleteRef.current) {
          setConfirmDelete(null);
          return true;
        }
        return false;
      },
      blockGlobalOpen: true,
    },
    [isOnTab, watchReplay],
  );

  if (replays.length === 0) {
    return <ReplayEmptyState />;
  }

  if (confirmDelete) {
    const replayId = confirmDelete;
    return (
      <ReplayDeleteConfirm
        onConfirm={() => {
          deleteReplay(replayId);
          setReplays(loadReplays());
          setConfirmDelete(null);
          setSelectedIndex(0);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    );
  }

  return (
    <div className={styles.container}>
      <div ref={listRef} className={styles.list}>
        {replays.map((r, i) => (
          <ReplayCard
            key={r.id}
            replay={r}
            isSelected={i === selectedIndex}
            onActivate={() => {
              playMove();
              setSelectedIndex(i);
            }}
            onWatch={() => {
              playSelect();
              watchReplay(r.id);
            }}
            onWatchDirect={() => {
              sessionStorage.setItem("replayTarget", r.id);
              void navigate("/");
            }}
            onRequestDelete={() => setConfirmDelete(r.id)}
          />
        ))}
      </div>
    </div>
  );
}
