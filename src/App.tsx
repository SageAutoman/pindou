import { useMemo, useState } from 'react';
import { ColorStats } from './components/ColorStats';
import { ExportPanel } from './components/ExportPanel';
import { GeneratorControls } from './components/GeneratorControls';
import { ImageImporter } from './components/ImageImporter';
import { PatternPreview } from './components/PatternPreview';
import { BUILT_IN_PALETTE } from './domain/palette';
import { createPatternGrid } from './domain/pattern';
import { createProject, type GenerationSettings, type PindouProject } from './domain/project';
import { loadImageFile, type LoadedImage } from './image/imageData';
import { createIndexedDbProjectStore, createMemoryProjectStore } from './storage/projectStore';

const defaultSettings: GenerationSettings = {
  targetWidth: 48,
  targetHeight: 48,
  maxColors: 12,
  paletteBrand: 'Perler'
};

export function App() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [settings, setSettings] = useState(defaultSettings);
  const [project, setProject] = useState<PindouProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const store = useMemo(() => (typeof indexedDB === 'undefined' ? createMemoryProjectStore() : createIndexedDbProjectStore()), []);

  async function handleFile(file: File) {
    setError(null);
    try {
      setImage(await loadImageFile(file));
      setProject(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '图片读取失败。');
    }
  }

  async function handleGenerate() {
    if (!image) return;
    setError(null);
    try {
      const grid = createPatternGrid({
        source: image.pixels,
        targetWidth: settings.targetWidth,
        targetHeight: settings.targetHeight,
        palette: BUILT_IN_PALETTE,
        maxColors: settings.maxColors
      });
      const nextProject = createProject({
        name: image.name.replace(/\.[^.]+$/, '') || 'pindou-project',
        sourceImageName: image.name,
        generation: settings,
        grid
      });
      setProject(nextProject);
      await store.save(nextProject);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '图纸生成失败。');
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Pindou Pattern Studio</p>
        <h1>拼豆图纸生成器</h1>
        <p>导入图片，在浏览器本地生成可统计、可导出的拼豆图纸。</p>
      </section>
      <div className="workspace">
        <div className="left-column">
          <ImageImporter image={image} error={error} onFile={handleFile} />
          <GeneratorControls settings={settings} disabled={!image} onChange={setSettings} onGenerate={handleGenerate} />
          <ColorStats grid={project?.grid ?? null} palette={BUILT_IN_PALETTE} />
          <ExportPanel project={project} palette={BUILT_IN_PALETTE} />
        </div>
        <PatternPreview grid={project?.grid ?? null} palette={BUILT_IN_PALETTE} />
      </div>
    </main>
  );
}
