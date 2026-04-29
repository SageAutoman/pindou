import { useEffect, useRef } from 'react';
import type { PaletteColor } from '../domain/palette';
import type { PatternGrid } from '../domain/pattern';

type PatternPreviewProps = {
  grid: PatternGrid | null;
  palette: PaletteColor[];
};

export function PatternPreview({ grid, palette }: PatternPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!grid || !canvasRef.current) return;
    const beadSize = Math.max(4, Math.min(18, Math.floor(640 / grid.width)));
    const canvas = canvasRef.current;
    canvas.width = grid.width * beadSize;
    canvas.height = grid.height * beadSize;
    const context = canvas.getContext('2d');
    if (!context) return;
    const colors = new Map(palette.map((color) => [color.id, color.hex]));
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const cell of grid.cells) {
      context.fillStyle = colors.get(cell.colorId) ?? '#000000';
      context.fillRect(cell.x * beadSize, cell.y * beadSize, beadSize, beadSize);
    }
  }, [grid, palette]);

  return (
    <section className="panel preview-panel">
      <h2>3. 图纸预览</h2>
      {grid ? <canvas ref={canvasRef} aria-label="拼豆图纸预览" /> : <p>生成后在这里查看图纸。</p>}
    </section>
  );
}
