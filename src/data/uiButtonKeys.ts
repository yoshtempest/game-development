export type UIButtonType = "confirm" | "cancel" | "open";

export const UI_BUTTON_KEYS: {
  key: string;
  id: UIButtonType;
  preventDefault?: boolean;
}[] = [
  { key: "l", id: "confirm" },
  { key: "L", id: "confirm" },
  { key: "A", id: "confirm" },
  { key: "Enter", id: "confirm" },

  { key: "b", id: "cancel" },
  { key: "B", id: "cancel" },
  { key: "x", id: "cancel" },
  { key: "X", id: "cancel" },
  { key: "Delete", id: "cancel" },

  { key: "g", id: "open", preventDefault: true },
  { key: "G", id: "open", preventDefault: true },
  { key: "Tab", id: "open", preventDefault: true },
];
