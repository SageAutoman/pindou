import type { PaletteColor } from '../domain/palette';
import type { PatternGrid } from '../domain/pattern';
import { getColorStats } from '../domain/pattern';

type ColorStatsProps = {
  grid: PatternGrid | null;
  palette: PaletteColor[];
};

export function ColorStats({ grid, palette }: ColorStatsProps) {
  if (!grid) {
    return null;
  }

  const colors = new Map(palette.map((color) => [color.id, color]));
  return (
    <section className="panel">
      <h2>颜色用量</h2>
      <table>
        <thead>
          <tr><th>色号</th><th>名称</th><th>数量</th></tr>
        </thead>
        <tbody>
          {getColorStats(grid).map((stat) => {
            const color = colors.get(stat.colorId);
            return <tr key={stat.colorId}><td>{color?.code ?? stat.colorId}</td><td>{color?.name ?? stat.colorId}</td><td>{stat.count}</td></tr>;
          })}
        </tbody>
      </table>
    </section>
  );
}
