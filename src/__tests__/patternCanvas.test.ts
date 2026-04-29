import { describe, expect, it } from 'vitest';
import { renderPatternToCanvas, type CanvasLike } from '../rendering/patternCanvas';
import { BUILT_IN_PALETTE } from '../domain/palette';
import type { PatternGrid } from '../domain/pattern';

function createRecordingCanvas(width: number, height: number) {
  const calls: string[] = [];
  const context = {
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    font: '',
    textAlign: '',
    textBaseline: '',
    fillRect: (x: number, y: number, rectWidth: number, rectHeight: number) => calls.push(`fillRect:${x},${y},${rectWidth},${rectHeight}:${context.fillStyle}`),
    strokeRect: (x: number, y: number, rectWidth: number, rectHeight: number) => calls.push(`strokeRect:${x},${y},${rectWidth},${rectHeight}:${context.strokeStyle}:${context.lineWidth}`),
    fillText: (text: string, x: number, y: number) => calls.push(`fillText:${text}:${x},${y}:${context.fillStyle}:${context.font}`),
    clearRect: (x: number, y: number, rectWidth: number, rectHeight: number) => calls.push(`clearRect:${x},${y},${rectWidth},${rectHeight}`)
  };
  const canvas: CanvasLike = {
    width,
    height,
    getContext: () => context,
    toDataURL: () => 'data:image/png;base64,AA=='
  };
  return { canvas, calls };
}

const grid: PatternGrid = {
  width: 2,
  height: 1,
  cells: [
    { x: 0, y: 0, colorId: 'perler-red' },
    { x: 1, y: 0, colorId: 'perler-blue' }
  ]
};

describe('renderPatternToCanvas', () => {
  it('draws beads, grid lines, and color labels when enabled', () => {
    const { canvas, calls } = createRecordingCanvas(1, 1);

    renderPatternToCanvas(canvas, grid, BUILT_IN_PALETTE, {
      beadSize: 12,
      showGrid: true,
      showLabels: true
    });

    expect(canvas.width).toBe(24);
    expect(canvas.height).toBe(12);
    expect(calls).toContain('fillRect:0,0,12,12:#f0323c');
    expect(calls).toContain('fillRect:12,0,12,12:#2474bb');
    expect(calls.some((call) => call.startsWith('strokeRect:0.5,0.5,11,11'))).toBe(true);
    expect(calls).toContain('fillText:P05:6,6:#ffffff:6px system-ui, sans-serif');
    expect(calls).toContain('fillText:P12:18,6:#ffffff:6px system-ui, sans-serif');
  });

  it('dims cells that do not match the highlighted color', () => {
    const { canvas, calls } = createRecordingCanvas(1, 1);

    renderPatternToCanvas(canvas, grid, BUILT_IN_PALETTE, {
      beadSize: 10,
      highlightColorId: 'perler-red'
    });

    expect(calls).toContain('fillRect:10,0,10,10:rgba(15, 23, 42, 0.58)');
    expect(calls).not.toContain('fillRect:0,0,10,10:rgba(15, 23, 42, 0.58)');
  });
});
