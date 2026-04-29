import { exportColorUsageCsv, exportProjectBlob, exportPatternPngDataUrl } from '../domain/exporters';
import { BUILT_IN_PALETTE } from '../domain/palette';
import { createProject } from '../domain/project';

const project = createProject({
  name: 'Test',
  sourceImageName: 'test.png',
  generation: { targetWidth: 2, targetHeight: 1, maxColors: 8, paletteBrand: 'Perler' },
  grid: { width: 2, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }, { x: 1, y: 0, colorId: 'perler-black' }] }
});

it('exports color usage as CSV', () => {
  expect(exportColorUsageCsv(project, BUILT_IN_PALETTE)).toContain('Brand,Code,Name,Count');
  expect(exportColorUsageCsv(project, BUILT_IN_PALETTE)).toContain('Perler,P05,Red,1');
});

it('exports project JSON as a .pindou blob', async () => {
  const blob = exportProjectBlob(project);

  expect(blob.type).toBe('application/json');
  expect(await blob.text()).toContain('"version": 1');
});

it('exports a PNG data URL using a canvas factory', () => {
  const operations: string[] = [];
  const dataUrl = exportPatternPngDataUrl(project.grid, BUILT_IN_PALETTE, {
    beadSize: 4,
    createCanvas: (width, height) => ({
      width,
      height,
      getContext: () => ({
        fillStyle: '',
        fillRect: (x: number, y: number, w: number, h: number) => operations.push(`${x},${y},${w},${h}`)
      }),
      toDataURL: () => 'data:image/png;base64,test'
    })
  });

  expect(dataUrl).toBe('data:image/png;base64,test');
  expect(operations).toEqual(['0,0,4,4', '4,0,4,4']);
});
