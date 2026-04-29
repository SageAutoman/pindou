import { BUILT_IN_PALETTE } from '../domain/palette';
import { createPatternGrid, getColorStats } from '../domain/pattern';

const pixels = new Uint8ClampedArray([
  250, 40, 50, 255,
  250, 40, 50, 255,
  25, 25, 25, 255,
  240, 240, 235, 255
]);

it('maps sampled pixels into nearest palette color ids', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 12
  });

  expect(grid.width).toBe(2);
  expect(grid.height).toBe(2);
  expect(grid.cells.map((cell) => cell.colorId)).toEqual([
    'perler-red',
    'perler-red',
    'perler-black',
    'perler-white'
  ]);
});

it('limits colors by replacing rare colors with nearest kept colors', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 2
  });

  expect(new Set(grid.cells.map((cell) => cell.colorId)).size).toBeLessThanOrEqual(2);
});

it('calculates color usage statistics', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 12
  });

  expect(getColorStats(grid)).toEqual([
    { colorId: 'perler-red', count: 2 },
    { colorId: 'perler-black', count: 1 },
    { colorId: 'perler-white', count: 1 }
  ]);
});
