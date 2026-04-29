import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PaletteControls } from '../components/PaletteControls';
import { BUILT_IN_PALETTE } from '../domain/palette';

describe('PaletteControls', () => {
  it('toggles a palette color and reports the new enabled color ids', () => {
    const onChange = vi.fn();

    render(
      <PaletteControls
        palette={BUILT_IN_PALETTE}
        enabledColorIds={new Set(BUILT_IN_PALETTE.map((color) => color.id))}
        highlightColorId={null}
        onEnabledColorIdsChange={onChange}
        onHighlightColorIdChange={() => undefined}
      />
    );

    fireEvent.click(screen.getByRole('checkbox', { name: /Red P05/i }));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0]).not.toContain('perler-red');
    expect(onChange.mock.calls[0][0]).toContain('perler-blue');
  });

  it('highlights a color from the usage list', () => {
    const onHighlight = vi.fn();

    render(
      <PaletteControls
        palette={BUILT_IN_PALETTE}
        enabledColorIds={new Set(BUILT_IN_PALETTE.map((color) => color.id))}
        highlightColorId={null}
        usage={[{ colorId: 'perler-red', count: 3 }]}
        onEnabledColorIdsChange={() => undefined}
        onHighlightColorIdChange={onHighlight}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /高亮 Red/i }));

    expect(onHighlight).toHaveBeenCalledWith('perler-red');
  });
});
