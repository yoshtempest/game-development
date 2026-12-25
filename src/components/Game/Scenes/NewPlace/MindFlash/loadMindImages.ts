import { CAT_MIND_IMAGES, CAT_MIND_LOAD_MS } from "@/data/scene/catMind";

const WIDTH = 640;
const HEIGHT = 360;
/** Decodificar todas de uma vez derruba celular com pouca memória. */
const PARALLEL = 3;

function shuffle<T>(list: readonly T[]): T[] {
  return list
    .map((value) => ({ value, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ value }) => value);
}

async function loadOne(src: string): Promise<HTMLCanvasElement | null> {
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
  } catch {
    return null;
  }
  // Cópia pequena, do tamanho do quadro: a original pesa dezenas de MB aberta.
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const scale = Math.max(
    WIDTH / (image.naturalWidth || WIDTH),
    HEIGHT / (image.naturalHeight || HEIGHT),
  );
  const width = (image.naturalWidth || WIDTH) * scale;
  const height = (image.naturalHeight || HEIGHT) * scale;
  canvas
    .getContext("2d")
    ?.drawImage(image, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
  return canvas;
}

/** As imagens que carregarem dentro do prazo, em ordem aleatória. */
export async function loadMindImages(
  signal: AbortSignal,
): Promise<HTMLCanvasElement[]> {
  const queue = shuffle(CAT_MIND_IMAGES);
  const loaded: HTMLCanvasElement[] = [];
  let isOver = false;

  const worker = async () => {
    for (let src = queue.pop(); src; src = queue.pop()) {
      if (isOver || signal.aborted) return;
      const image = await loadOne(src);
      if (image && !isOver) loaded.push(image);
    }
  };
  let timer: ReturnType<typeof setTimeout> | undefined;
  await Promise.race([
    Promise.all(Array.from({ length: PARALLEL }, worker)),
    new Promise((resolve) => {
      timer = setTimeout(resolve, CAT_MIND_LOAD_MS);
    }),
  ]);
  clearTimeout(timer);
  isOver = true;
  return loaded;
}
