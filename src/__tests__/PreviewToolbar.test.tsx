import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PreviewToolbar } from '../components/PreviewToolbar';

describe('PreviewToolbar', () => {
  it('updates grid, label, and zoom controls', () => {
    const onChange = vi.fn();

    render(
      <PreviewToolbar
        options={{ showGrid: true, showLabels: false, zoom: 16 }}
        onChange={onChange}
        disabled={false}
      />
    );

    fireEvent.click(screen.getByRole('checkbox', { name: '显示网格' }));
    expect(onChange).toHaveBeenLastCalledWith({ showGrid: false, showLabels: false, zoom: 16 });

    fireEvent.click(screen.getByRole('checkbox', { name: '显示色号' }));
    expect(onChange).toHaveBeenLastCalledWith({ showGrid: true, showLabels: true, zoom: 16 });

    fireEvent.change(screen.getByLabelText('缩放'), { target: { value: '20' } });
    expect(onChange).toHaveBeenLastCalledWith({ showGrid: true, showLabels: false, zoom: 20 });
  });
});
