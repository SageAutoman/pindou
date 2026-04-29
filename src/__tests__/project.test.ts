import { createProject, parseProjectFile, serializeProjectFile } from '../domain/project';

it('creates a serializable project with metadata and grid', () => {
  const project = createProject({
    name: '猫咪头像',
    sourceImageName: 'cat.png',
    grid: { width: 2, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }, { x: 1, y: 0, colorId: 'perler-black' }] },
    generation: { targetWidth: 2, targetHeight: 1, maxColors: 8, paletteBrand: 'Perler' }
  });

  expect(project.id).toMatch(/^pindou_/);
  expect(project.version).toBe(1);
  expect(project.sourceImage.name).toBe('cat.png');
});

it('round-trips a .pindou project file', () => {
  const project = createProject({
    name: 'Logo',
    sourceImageName: 'logo.png',
    grid: { width: 1, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-white' }] },
    generation: { targetWidth: 1, targetHeight: 1, maxColors: 4, paletteBrand: 'Perler' }
  });

  const parsed = parseProjectFile(serializeProjectFile(project));

  expect(parsed).toEqual(project);
});

it('rejects invalid project files', () => {
  expect(() => parseProjectFile('{"version":2}')).toThrow('Unsupported project file');
});
