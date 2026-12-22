type Props = {
  pressed: Set<string>;
};

const DIRS = ["up", "down", "left", "right"] as const;

/** Setas visuais do d-pad; o estado pressionado vem do input global. */
export function DpadArrows({ pressed }: Props) {
  return (
    <>
      {DIRS.map((dir) => (
        <div
          key={dir}
          className={`dpadArrow dpadArrow${dir[0]!.toUpperCase()}${dir.slice(1)} ${
            pressed.has(dir) ? "dpadArrowActive" : ""
          }`}
        />
      ))}
    </>
  );
}
