export function draw(
  canvas: HTMLCanvasElement,
  options: {
    pattern?: string;
    variant?: string;
    palette?: string;
    seed?: number;
    grain?: number;
    animate?: boolean;
  }
): () => void;
