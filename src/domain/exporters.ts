import type { PaletteColor } from './palette';
import type { PatternGrid } from './pattern';
import { getColorStats } from './pattern';
import type { PindouProject } from './project';
import { serializeProjectFile } from './project';

type CanvasLike = {
  width: number;
  height: number;
  getContext: (contextId: '2d') => { fillStyle: string; fillRect: (x: number, y: number, width: number, height: number) => void } | null;
  toDataURL: (type?: string) => string;
};

export type PatternPngOptions = {
  beadSize: number;
  createCanvas?: (width: number, height: number) => CanvasLike;
};

function paletteById(palette: PaletteColor[]): Map<string, PaletteColor> {
  return new Map(palette.map((color) => [color.id, color]));
}

export function exportColorUsageCsv(project: PindouProject, palette: PaletteColor[]): string {
  const colors = paletteById(palette);
  const rows = ['Brand,Code,Name,Count'];

  for (const stat of getColorStats(project.grid)) {
    const color = colors.get(stat.colorId);
    rows.push([color?.brand ?? '', color?.code ?? stat.colorId, color?.name ?? stat.colorId, stat.count].join(','));
  }

  return `${rows.join('\n')}\n`;
}

export function exportProjectBlob(project: PindouProject): Blob {
  return new Blob([serializeProjectFile(project)], { type: 'application/json' });
}

export function exportPatternPngDataUrl(grid: PatternGrid, palette: PaletteColor[], options: PatternPngOptions): string {
  const createCanvas = options.createCanvas ?? ((width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  });

  const canvas = createCanvas(grid.width * options.beadSize, grid.height * options.beadSize);
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  const colors = paletteById(palette);
  for (const cell of grid.cells) {
    context.fillStyle = colors.get(cell.colorId)?.hex ?? '#000000';
    context.fillRect(cell.x * options.beadSize, cell.y * options.beadSize, options.beadSize, options.beadSize);
  }

  return canvas.toDataURL('image/png');
}
