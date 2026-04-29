import { useEffect, useRef, useState } from 'react';
import type { PaletteColor } from '../domain/palette';
import type { PatternGrid } from '../domain/pattern';
import { renderPatternToCanvas } from '../rendering/patternCanvas';
import { PreviewToolbar, type PreviewOptions } from './PreviewToolbar';

type PatternPreviewProps = {
  grid: PatternGrid | null;
  palette: PaletteColor[];
  options: PreviewOptions;
  highlightColorId: string | null;
  onOptionsChange: (options: PreviewOptions) => void;
};

export function PatternPreview({ grid, palette, options, highlightColorId, onOptionsChange }: PatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoveredCell, setHoveredCell] = useState<{ x: number; y: number; label: string } | null>(null);

  useEffect(() => {
    if (!grid || !canvasRef.current) return;
    renderPatternToCanvas(canvasRef.current, grid, palette, {
      beadSize: options.zoom,
      showGrid: options.showGrid,
      showLabels: options.showLabels,
      highlightColorId
    });
  }, [grid, palette, options, highlightColorId]);

  function handlePointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!grid || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = Math.floor(((event.clientX - rect.left) * scaleX) / options.zoom);
    const y = Math.floor(((event.clientY - rect.top) * scaleY) / options.zoom);
    const cell = grid.cells.find((entry) => entry.x === x && entry.y === y);
    const color = palette.find((entry) => entry.id === cell?.colorId);
    if (!cell || !color) {
      setHoveredCell(null);
      return;
    }
    setHoveredCell({ x, y, label: `${color.code} · ${color.name} · (${x + 1}, ${y + 1})` });
  }

  return (
    <section className="panel preview-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Preview</p>
          <h2>4. 图纸预览</h2>
        </div>
        {grid ? <span className="pill">{grid.width} × {grid.height}</span> : null}
      </div>
      <PreviewToolbar options={options} disabled={!grid} onChange={onOptionsChange} />
      {grid ? (
        <>
          <div className="canvas-stage">
            <canvas
              ref={canvasRef}
              aria-label="拼豆图纸预览"
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setHoveredCell(null)}
            />
          </div>
          <p className="preview-hint">{hoveredCell?.label ?? '移动鼠标或手指到图纸上查看色号与坐标。'}</p>
        </>
      ) : (
        <div className="empty-preview">
          <span>✦</span>
          <p>导入图片并生成后，在这里查看带网格、色号和高亮的图纸。</p>
        </div>
      )}
    </section>
  );
}
