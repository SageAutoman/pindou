import { exportColorUsageCsv, exportPatternPngDataUrl, exportProjectBlob } from '../domain/exporters';
import type { PaletteColor } from '../domain/palette';
import type { PindouProject } from '../domain/project';
import type { PreviewOptions } from './PreviewToolbar';

function download(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

type ExportPanelProps = {
  project: PindouProject | null;
  palette: PaletteColor[];
  previewOptions: PreviewOptions;
};

export function ExportPanel({ project, palette, previewOptions }: ExportPanelProps) {
  if (!project) return null;

  return (
    <section className="panel export-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Export</p>
          <h2>5. 导出制作包</h2>
        </div>
      </div>
      <div className="button-row">
        <button onClick={() => download(`${project.name}.pindou`, exportProjectBlob(project))}>项目源文件</button>
        <button onClick={() => download(`${project.name}-colors.csv`, new Blob([exportColorUsageCsv(project, palette)], { type: 'text/csv;charset=utf-8' }))}>用量 CSV</button>
        <button onClick={() => download(`${project.name}-preview.png`, pngBlob(project, palette, previewOptions))}>PNG 总览</button>
      </div>
      <p className="subtle">PNG 会使用当前预览的网格与色号显示设置。</p>
    </section>
  );
}

function pngBlob(project: PindouProject, palette: PaletteColor[], previewOptions: PreviewOptions): Blob {
  const dataUrl = exportPatternPngDataUrl(project.grid, palette, {
    beadSize: Math.max(12, previewOptions.zoom),
    showGrid: previewOptions.showGrid,
    showLabels: previewOptions.showLabels
  });
  const [metadata, base64] = dataUrl.split(',');
  const mime = metadata.match(/data:(.*);base64/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}
