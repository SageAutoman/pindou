import { useMemo, useState } from 'react';
import { ExportPanel } from './components/ExportPanel';
import { GeneratorControls } from './components/GeneratorControls';
import { ImageImporter } from './components/ImageImporter';
import { PaletteControls } from './components/PaletteControls';
import { PatternPreview } from './components/PatternPreview';
import type { PreviewOptions } from './components/PreviewToolbar';
import { BUILT_IN_PALETTE } from './domain/palette';
import { createPatternGrid, getColorStats } from './domain/pattern';
import { createProject, type GenerationSettings, type PindouProject } from './domain/project';
import { loadImageFile, type LoadedImage } from './image/imageData';
import { createIndexedDbProjectStore, createMemoryProjectStore } from './storage/projectStore';

const defaultSettings: GenerationSettings = {
  targetWidth: 48,
  targetHeight: 48,
  maxColors: 12,
  paletteBrand: 'Perler'
};

const defaultPreviewOptions: PreviewOptions = {
  showGrid: true,
  showLabels: false,
  zoom: 14
};

export function App() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [settings, setSettings] = useState(defaultSettings);
  const [project, setProject] = useState<PindouProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [enabledColorIds, setEnabledColorIds] = useState<string[]>(() => BUILT_IN_PALETTE.map((color) => color.id));
  const [highlightColorId, setHighlightColorId] = useState<string | null>(null);
  const [previewOptions, setPreviewOptions] = useState(defaultPreviewOptions);
  const store = useMemo(() => (typeof indexedDB === 'undefined' ? createMemoryProjectStore() : createIndexedDbProjectStore()), []);
  const activePalette = useMemo(() => BUILT_IN_PALETTE.filter((color) => enabledColorIds.includes(color.id)), [enabledColorIds]);
  const usage = useMemo(() => (project ? getColorStats(project.grid) : []), [project]);
  const totalBeads = project?.grid.cells.length ?? 0;

  async function handleFile(file: File) {
    setError(null);
    try {
      setImage(await loadImageFile(file));
      setProject(null);
      setHighlightColorId(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '图片读取失败。');
    }
  }

  async function handleGenerate() {
    if (!image) return;
    setError(null);
    setHighlightColorId(null);
    try {
      const grid = createPatternGrid({
        source: image.pixels,
        targetWidth: settings.targetWidth,
        targetHeight: settings.targetHeight,
        palette: activePalette,
        maxColors: Math.min(settings.maxColors, activePalette.length)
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
        <div>
          <p className="eyebrow">Pindou Pattern Studio</p>
          <h1>把图片变成可制作的拼豆图纸</h1>
          <p>本地导入、本地像素化、色号统计、可高亮预览和一键导出。</p>
        </div>
        <div className="hero-stats" aria-label="当前项目状态">
          <span><strong>{image ? '已载入' : '待导入'}</strong>图片</span>
          <span><strong>{project ? `${project.grid.width}×${project.grid.height}` : `${settings.targetWidth}×${settings.targetHeight}`}</strong>尺寸</span>
          <span><strong>{totalBeads || settings.targetWidth * settings.targetHeight}</strong>豆子</span>
        </div>
      </section>
      <div className="studio-layout">
        <aside className="control-rail">
          <ImageImporter image={image} error={error} onFile={handleFile} />
          <GeneratorControls settings={settings} disabled={!image || activePalette.length < 2} onChange={setSettings} onGenerate={handleGenerate} />
          <PaletteControls
            palette={BUILT_IN_PALETTE}
            enabledColorIds={new Set(enabledColorIds)}
            highlightColorId={highlightColorId}
            usage={usage}
            onEnabledColorIdsChange={setEnabledColorIds}
            onHighlightColorIdChange={setHighlightColorId}
          />
          <ExportPanel project={project} palette={BUILT_IN_PALETTE} previewOptions={previewOptions} />
        </aside>
        <PatternPreview
          grid={project?.grid ?? null}
          palette={BUILT_IN_PALETTE}
          options={previewOptions}
          highlightColorId={highlightColorId}
          onOptionsChange={setPreviewOptions}
        />
      </div>
    </main>
  );
}
