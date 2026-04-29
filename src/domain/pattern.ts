import { deltaE76, nearestPaletteColor, rgbToLab, type RgbColor } from './color';
import type { PaletteColor } from './palette';

export type PatternCell = {
  x: number;
  y: number;
  colorId: string;
};

export type PatternGrid = {
  width: number;
  height: number;
  cells: PatternCell[];
};

export type ImagePixelSource = {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
};

export type CreatePatternGridInput = {
  source: ImagePixelSource;
  targetWidth: number;
  targetHeight: number;
  palette: PaletteColor[];
  maxColors: number;
};

function readPixel(source: ImagePixelSource, x: number, y: number): RgbColor {
  const sourceX = Math.max(0, Math.min(source.width - 1, x));
  const sourceY = Math.max(0, Math.min(source.height - 1, y));
  const offset = (sourceY * source.width + sourceX) * 4;
  return {
    red: source.pixels[offset] ?? 0,
    green: source.pixels[offset + 1] ?? 0,
    blue: source.pixels[offset + 2] ?? 0
  };
}

function colorById(palette: PaletteColor[], id: string): PaletteColor {
  const match = palette.find((color) => color.id === id);
  if (!match) {
    throw new Error(`Palette color not found: ${id}`);
  }
  return match;
}

function applyMaxColors(cells: PatternCell[], palette: PaletteColor[], maxColors: number): PatternCell[] {
  const counts = getColorStats({ width: 0, height: 0, cells });
  const keptIds = new Set(counts.slice(0, Math.max(1, maxColors)).map((stat) => stat.colorId));
  const keptColors = palette.filter((color) => keptIds.has(color.id));

  return cells.map((cell) => {
    if (keptIds.has(cell.colorId)) {
      return cell;
    }

    const original = colorById(palette, cell.colorId);
    const originalLab = rgbToLab(original.rgb);
    const replacement = keptColors.reduce((nearest, candidate) => {
      const nearestDistance = deltaE76(originalLab, rgbToLab(nearest.rgb));
      const candidateDistance = deltaE76(originalLab, rgbToLab(candidate.rgb));
      return candidateDistance < nearestDistance ? candidate : nearest;
    });

    return { ...cell, colorId: replacement.id };
  });
}

export function createPatternGrid(input: CreatePatternGridInput): PatternGrid {
  if (input.targetWidth < 1 || input.targetHeight < 1) {
    throw new Error('Pattern dimensions must be at least 1 bead.');
  }

  const cells: PatternCell[] = [];
  for (let y = 0; y < input.targetHeight; y += 1) {
    for (let x = 0; x < input.targetWidth; x += 1) {
      const sourceX = Math.floor((x / input.targetWidth) * input.source.width);
      const sourceY = Math.floor((y / input.targetHeight) * input.source.height);
      const rgb = readPixel(input.source, sourceX, sourceY);
      cells.push({ x, y, colorId: nearestPaletteColor(rgb, input.palette).id });
    }
  }

  return {
    width: input.targetWidth,
    height: input.targetHeight,
    cells: applyMaxColors(cells, input.palette, input.maxColors)
  };
}

export function getColorStats(grid: PatternGrid): Array<{ colorId: string; count: number }> {
  const counts = new Map<string, number>();
  for (const cell of grid.cells) {
    counts.set(cell.colorId, (counts.get(cell.colorId) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([colorId, count]) => ({ colorId, count }))
    .sort((left, right) => right.count - left.count || left.colorId.localeCompare(right.colorId));
}
