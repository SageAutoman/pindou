import { exportColorUsageCsv, exportPatternPngDataUrl, exportProjectBlob } from '../domain/exporters';
import type { PaletteColor } from '../domain/palette';
import type { PindouProject } from '../domain/project';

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
};

export function ExportPanel({ project, palette }: ExportPanelProps) {
  if (!project) return null;

  return (
    <section className="panel">
      <h2>4. 导出制作包</h2>
      <div className="button-row">
        <button onClick={() => download(`${project.name}.pindou`, exportProjectBlob(project))}>下载项目源文件</button>
        <button onClick={() => download(`${project.name}-colors.csv`, new Blob([exportColorUsageCsv(project, palette)], { type: 'text/csv;charset=utf-8' }))}>下载用量 CSV</button>
        <button onClick={() => download(`${project.name}-preview.png`, pngBlob(project, palette))}>下载 PNG 总览</button>
      </div>
    </section>
  );
}

function pngBlob(project: PindouProject, palette: PaletteColor[]): Blob {
  const dataUrl = exportPatternPngDataUrl(project.grid, palette, { beadSize: 16 });
  const [metadata, base64] = dataUrl.split(',');
  const mime = metadata.match(/data:(.*);base64/)?.[1] ?? 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}
