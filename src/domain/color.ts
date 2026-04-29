import type { PaletteColor } from './palette';

export type RgbColor = {
  red: number;
  green: number;
  blue: number;
};

export type LabColor = {
  lightness: number;
  a: number;
  b: number;
};

export function hexToRgb(hex: string): RgbColor {
  const normalized = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid HEX color: ${hex}`);
  }

  return {
    red: Number.parseInt(normalized.slice(0, 2), 16),
    green: Number.parseInt(normalized.slice(2, 4), 16),
    blue: Number.parseInt(normalized.slice(4, 6), 16)
  };
}

function pivotRgb(value: number): number {
  const channel = value / 255;
  return channel > 0.04045 ? Math.pow((channel + 0.055) / 1.055, 2.4) : channel / 12.92;
}

function pivotXyz(value: number): number {
  return value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
}

export function rgbToLab(rgb: RgbColor): LabColor {
  const red = pivotRgb(rgb.red);
  const green = pivotRgb(rgb.green);
  const blue = pivotRgb(rgb.blue);

  const x = (red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047;
  const y = red * 0.2126 + green * 0.7152 + blue * 0.0722;
  const z = (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883;

  const fx = pivotXyz(x);
  const fy = pivotXyz(y);
  const fz = pivotXyz(z);

  return {
    lightness: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

export function deltaE76(left: LabColor, right: LabColor): number {
  return Math.sqrt(
    Math.pow(left.lightness - right.lightness, 2) +
      Math.pow(left.a - right.a, 2) +
      Math.pow(left.b - right.b, 2)
  );
}

export function nearestPaletteColor(rgb: RgbColor, palette: PaletteColor[]): PaletteColor {
  if (palette.length === 0) {
    throw new Error('Cannot match color against an empty palette.');
  }

  const lab = rgbToLab(rgb);
  return palette.reduce((nearest, candidate) => {
    const nearestDistance = deltaE76(lab, rgbToLab(nearest.rgb));
    const candidateDistance = deltaE76(lab, rgbToLab(candidate.rgb));
    return candidateDistance < nearestDistance ? candidate : nearest;
  });
}
