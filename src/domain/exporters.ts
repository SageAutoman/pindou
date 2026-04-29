import type { PaletteColor } from './palette';
import type { PatternGrid } from './pattern';
import { getColorStats } from './pattern';
import type { PindouProject } from './project';
import { serializeProjectFile } from './project';

import { renderPatternToCanvas, type CanvasLike, type PatternCanvasOptions } from '../rendering/patternCanvas';

export type PatternPngOptions = Pick<PatternCanvasOptions, 'beadSize' | 'showGrid' | 'showLabels'> & {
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
  renderPatternToCanvas(canvas, grid, palette, {
    beadSize: options.beadSize,
    showGrid: options.showGrid,
    showLabels: options.showLabels
  });

  if (!canvas.toDataURL) {
    throw new Error('Canvas PNG export is unavailable.');
  }

  return canvas.toDataURL('image/png');
}
