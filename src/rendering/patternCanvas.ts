import type { PaletteColor } from '../domain/palette';
import type { PatternGrid } from '../domain/pattern';

type CanvasContextLike = {
  fillStyle: string | CanvasGradient | CanvasPattern;
  strokeStyle?: string | CanvasGradient | CanvasPattern;
  lineWidth?: number;
  font?: string;
  textAlign?: string;
  textBaseline?: string;
  fillRect: (x: number, y: number, width: number, height: number) => void;
  strokeRect?: (x: number, y: number, width: number, height: number) => void;
  fillText?: (text: string, x: number, y: number) => void;
  clearRect?: (x: number, y: number, width: number, height: number) => void;
};

export type CanvasLike = {
  width: number;
  height: number;
  getContext: (contextId: '2d') => CanvasContextLike | null;
  toDataURL?: (type?: string) => string;
};

export type PatternCanvasOptions = {
  beadSize: number;
  showGrid?: boolean;
  showLabels?: boolean;
  highlightColorId?: string | null;
};

function paletteById(palette: PaletteColor[]): Map<string, PaletteColor> {
  return new Map(palette.map((color) => [color.id, color]));
}

function labelColor(hex: string): string {
  const red = Number.parseInt(hex.slice(1, 3), 16);
  const green = Number.parseInt(hex.slice(3, 5), 16);
  const blue = Number.parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return luminance > 0.58 ? '#111827' : '#ffffff';
}

export function renderPatternToCanvas(canvas: CanvasLike, grid: PatternGrid, palette: PaletteColor[], options: PatternCanvasOptions): void {
  const beadSize = options.beadSize;
  canvas.width = grid.width * beadSize;
  canvas.height = grid.height * beadSize;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  context.clearRect?.(0, 0, canvas.width, canvas.height);
  const colors = paletteById(palette);

  for (const cell of grid.cells) {
    const color = colors.get(cell.colorId);
    const x = cell.x * beadSize;
    const y = cell.y * beadSize;
    const fill = color?.hex ?? '#000000';

    context.fillStyle = fill;
    context.fillRect(x, y, beadSize, beadSize);

    if (options.highlightColorId && cell.colorId !== options.highlightColorId) {
      context.fillStyle = 'rgba(15, 23, 42, 0.58)';
      context.fillRect(x, y, beadSize, beadSize);
    }

    if (options.showGrid && context.strokeRect) {
      context.strokeStyle = 'rgba(15, 23, 42, 0.28)';
      context.lineWidth = 1;
      context.strokeRect(x + 0.5, y + 0.5, beadSize - 1, beadSize - 1);
    }

    if (options.showLabels && context.fillText && beadSize >= 10) {
      context.fillStyle = labelColor(fill);
      context.font = `${Math.max(6, Math.floor(beadSize * 0.42))}px system-ui, sans-serif`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(color?.code ?? cell.colorId, x + beadSize / 2, y + beadSize / 2);
    }
  }
}
