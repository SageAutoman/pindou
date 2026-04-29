import type { PaletteColor } from '../domain/palette';

type PaletteUsage = Array<{ colorId: string; count: number }>;

type PaletteControlsProps = {
  palette: PaletteColor[];
  enabledColorIds: Set<string>;
  highlightColorId: string | null;
  usage?: PaletteUsage;
  onEnabledColorIdsChange: (colorIds: string[]) => void;
  onHighlightColorIdChange: (colorId: string | null) => void;
};

export function PaletteControls({ palette, enabledColorIds, highlightColorId, usage = [], onEnabledColorIdsChange, onHighlightColorIdChange }: PaletteControlsProps) {
  function toggleColor(colorId: string, enabled: boolean) {
    const next = new Set(enabledColorIds);
    if (enabled) {
      next.add(colorId);
    } else if (next.size > 2) {
      next.delete(colorId);
    }
    onEnabledColorIdsChange(palette.filter((color) => next.has(color.id)).map((color) => color.id));
  }

  const colorsById = new Map(palette.map((color) => [color.id, color]));
  const enabledCount = palette.filter((color) => enabledColorIds.has(color.id)).length;

  return (
    <section className="panel palette-panel">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Palette</p>
          <h2>3. 调色板与高亮</h2>
        </div>
        <span className="pill">{enabledCount}/{palette.length} 色启用</span>
      </div>
      <div className="palette-grid" aria-label="可用颜色">
        {palette.map((color) => (
          <label key={color.id} className="color-toggle" style={{ '--swatch': color.hex } as React.CSSProperties}>
            <input
              type="checkbox"
              checked={enabledColorIds.has(color.id)}
              onChange={(event) => toggleColor(color.id, event.target.checked)}
              aria-label={`${color.name} ${color.code}`}
            />
            <span className="swatch" />
            <span>{color.name}</span>
            <small>{color.code}</small>
          </label>
        ))}
      </div>
      {usage.length > 0 ? (
        <div className="usage-list">
          <div className="usage-title">
            <strong>用量排行</strong>
            {highlightColorId ? <button className="ghost-button" onClick={() => onHighlightColorIdChange(null)}>取消高亮</button> : null}
          </div>
          {usage.map((item) => {
            const color = colorsById.get(item.colorId);
            return (
              <button
                key={item.colorId}
                className={`usage-chip${highlightColorId === item.colorId ? ' active' : ''}`}
                onClick={() => onHighlightColorIdChange(highlightColorId === item.colorId ? null : item.colorId)}
                aria-label={`高亮 ${color?.name ?? item.colorId}`}
              >
                <span className="mini-swatch" style={{ background: color?.hex ?? '#000000' }} />
                <span>{color?.code ?? item.colorId}</span>
                <strong>{item.count}</strong>
              </button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
