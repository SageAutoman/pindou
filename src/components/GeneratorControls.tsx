import type { GenerationSettings } from '../domain/project';

type GeneratorControlsProps = {
  settings: GenerationSettings;
  disabled: boolean;
  onChange: (settings: GenerationSettings) => void;
  onGenerate: () => void;
};

export function GeneratorControls({ settings, disabled, onChange, onGenerate }: GeneratorControlsProps) {
  return (
    <section className="panel">
      <h2>2. 生成参数</h2>
      <div className="control-grid">
        <label>
          宽度（豆）
          <input type="number" min="1" max="240" value={settings.targetWidth} onChange={(event) => onChange({ ...settings, targetWidth: Number(event.target.value) })} />
        </label>
        <label>
          高度（豆）
          <input type="number" min="1" max="240" value={settings.targetHeight} onChange={(event) => onChange({ ...settings, targetHeight: Number(event.target.value) })} />
        </label>
        <label>
          最大颜色数
          <input type="number" min="2" max="32" value={settings.maxColors} onChange={(event) => onChange({ ...settings, maxColors: Number(event.target.value) })} />
        </label>
      </div>
      <button disabled={disabled} onClick={onGenerate}>生成图纸</button>
    </section>
  );
}
