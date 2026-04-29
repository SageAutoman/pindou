import { createMemoryProjectStore } from '../storage/projectStore';
import { createProject } from '../domain/project';

function sampleProject() {
  return createProject({
    name: 'Sample',
    sourceImageName: 'sample.png',
    generation: { targetWidth: 1, targetHeight: 1, maxColors: 4, paletteBrand: 'Perler' },
    grid: { width: 1, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }] }
  });
}

it('saves, lists, reads, and deletes projects in memory', async () => {
  const store = createMemoryProjectStore();
  const project = sampleProject();

  await store.save(project);
  expect(await store.list()).toEqual([project]);
  expect(await store.read(project.id)).toEqual(project);

  await store.delete(project.id);
  expect(await store.list()).toEqual([]);
});
