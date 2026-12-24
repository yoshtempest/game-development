export type Task =
  | "moveLeft"
  | "moveRight"
  | "jump"
  | "attack"
  | "crounch"
  | "block"
  | "charge"
  | "done";

export const TASKS: Task[] = [
  "moveLeft",
  "moveRight",
  "jump",
  "attack",
  "crounch",
  "block",
  "charge",
  "done",
];

export const TASK_ORDER: Record<Task, number> = {
  moveLeft: 1,
  moveRight: 2,
  jump: 3,
  attack: 4,
  crounch: 5,
  block: 6,
  charge: 7,
  done: 8,
};

export interface TaskInstruction {
  text: string;
  /** Texto para quem joga no toque; ausente = o mesmo do teclado. */
  touchText?: string;
}

export const TASK_INSTRUCTIONS: Record<Task, TaskInstruction> = {
  moveLeft: {
    text: "Pressione A ou ← para se mover para esquerda, vá para a borda do mapa",
    touchText: "Arraste o direcional para a esquerda, até a borda do mapa",
  },
  moveRight: {
    text: "Pressione D ou → para se mover para direita",
    touchText: "Arraste o direcional para a direita",
  },
  jump: {
    text: "Pressione W ou ↑ para pular",
    touchText: "Arraste o direcional para cima para pular",
  },
  attack: {
    text: "Faça o L para atacar: aperte a tecla L",
    touchText: "Faça o L para atacar: toque no botão L",
  },
  crounch: {
    text: "Pressione S ou ↓ para agachar e desviar de projéteis",
    touchText: "Arraste o direcional para baixo para agachar e desviar de projéteis",
  },
  block: {
    text: "Pressione B para bloquear ataques",
    touchText: "Toque no botão B para bloquear ataques",
  },
  charge: {
    text: "Segure L para carregar sua energia. Ela é gasta pelas suas habilidades!",
  },
  done: {
    text: "Parabéns! Fim do tutorial, te vejo por ai",
  },
};

export type TaskStatus = "pending" | "active" | "done";

export function getTaskStatus(task: Task, currentTask: Task): TaskStatus {
  const order = TASK_ORDER[task];
  const current = TASK_ORDER[currentTask];
  if (order < current) return "done";
  if (order === current) return "active";
  return "pending";
}
