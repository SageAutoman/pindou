export type PreviewOptions = {
  showGrid: boolean;
  showLabels: boolean;
  zoom: number;
};

type PreviewToolbarProps = {
  options: PreviewOptions;
  disabled: boolean;
  onChange: (options: PreviewOptions) => void;
};

export function PreviewToolbar({ options, disabled, onChange }: PreviewToolbarProps) {
  return (
    <div className="preview-toolbar" aria-label="预览控制">
      <label className="switch-row">
        <input
          type="checkbox"
          checked={options.showGrid}
          disabled={disabled}
          onChange={(event) => onChange({ ...options, showGrid: event.target.checked })}
        />
        显示网格
      </label>
      <label className="switch-row">
        <input
          type="checkbox"
          checked={options.showLabels}
          disabled={disabled}
          onChange={(event) => onChange({ ...options, showLabels: event.target.checked })}
        />
        显示色号
      </label>
      <label className="zoom-control">
        缩放
        <input
          type="range"
          aria-label="缩放"
          min="6"
          max="28"
          value={options.zoom}
          disabled={disabled}
          onChange={(event) => onChange({ ...options, zoom: Number(event.target.value) })}
        />
        <span>{options.zoom}px</span>
      </label>
    </div>
  );
}
