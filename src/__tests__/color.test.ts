import { deltaE76, hexToRgb, nearestPaletteColor, rgbToLab } from '../domain/color';
import { BUILT_IN_PALETTE } from '../domain/palette';

it('converts hex colors to RGB', () => {
  expect(hexToRgb('#ff7f00')).toEqual({ red: 255, green: 127, blue: 0 });
  expect(hexToRgb('0033aa')).toEqual({ red: 0, green: 51, blue: 170 });
});

it('converts black and white into distant LAB values', () => {
  const black = rgbToLab({ red: 0, green: 0, blue: 0 });
  const white = rgbToLab({ red: 255, green: 255, blue: 255 });

  expect(black.lightness).toBeCloseTo(0, 1);
  expect(white.lightness).toBeGreaterThan(99);
  expect(deltaE76(black, white)).toBeGreaterThan(99);
});

it('finds the nearest built-in bead color by perceptual distance', () => {
  const color = nearestPaletteColor({ red: 248, green: 37, blue: 44 }, BUILT_IN_PALETTE);

  expect(color.id).toBe('perler-red');
});
