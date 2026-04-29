# Pindou Core MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-only MVP that imports an image, converts it into a bead color grid, lets users inspect/edit basic pattern data, and exports usable project artifacts.

**Architecture:** Create a Vite + React + TypeScript SPA with pure domain modules for palette matching, grid generation, project serialization, storage adapters, and exports. Keep image-processing and UI orchestration separated so core behavior is unit-testable without a browser canvas.

**Tech Stack:** React, TypeScript, Vite, Vitest, Testing Library, Canvas APIs, IndexedDB wrapper, browser Blob/File APIs.

---

## Scope Notes

This plan intentionally implements the first working local tool slice from the broader design spec. WebDAV, S3, Git sync, advanced PDF pagination, worker offloading, and full-feature drawing tools are separate follow-up plans because they are independent subsystems with different failure modes.

The MVP includes:

- Project scaffold and test setup.
- Built-in bead palette data.
- Color conversion and nearest-color matching.
- Deterministic grid generation from sampled pixels.
- Project model serialization.
- Local project persistence with IndexedDB and in-memory fallback.
- Main React workflow for upload, generation settings, preview, stats, and exports.
- CSV, PNG, and `.pindou` export.

## File Structure

- `package.json` — scripts and dependencies.
- `index.html` — Vite entry shell.
- `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`, `vitest.setup.ts` — TypeScript, Vite, and test configuration.
- `src/main.tsx` — React bootstrap.
- `src/App.tsx` — top-level workflow state and page composition.
- `src/styles.css` — application styling.
- `src/domain/color.ts` — RGB, XYZ, LAB, DeltaE, and HEX helpers.
- `src/domain/palette.ts` — built-in palette and lookup helpers.
- `src/domain/pattern.ts` — bead grid generation and statistics.
- `src/domain/project.ts` — serializable project model and validators.
- `src/domain/exporters.ts` — CSV, JSON project, and PNG export helpers.
- `src/storage/projectStore.ts` — IndexedDB-backed project persistence with memory fallback.
- `src/image/imageData.ts` — browser image loading, resizing, and pixel sampling helpers.
- `src/components/ImageImporter.tsx` — image upload UI.
- `src/components/GeneratorControls.tsx` — size and color-limit controls.
- `src/components/PatternPreview.tsx` — grid preview canvas.
- `src/components/ColorStats.tsx` — bead usage table.
- `src/components/ExportPanel.tsx` — download buttons.
- `src/__tests__/color.test.ts` — color math tests.
- `src/__tests__/pattern.test.ts` — grid generation tests.
- `src/__tests__/project.test.ts` — project serialization tests.
- `src/__tests__/exporters.test.ts` — export tests.
- `src/__tests__/projectStore.test.ts` — storage tests.

---

### Task 1: Scaffold App And Tests

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `vite.config.ts`
- Create: `vitest.setup.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create package scripts and dependencies**

Create `package.json`:

```json
{
  "name": "pindou",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "jsdom": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Add Vite HTML entry**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>拼豆图纸生成器</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 3: Add TypeScript config**

Create `tsconfig.json`:

```json
{
  "files": [],
  "references": [{ "path": "./tsconfig.node.json" }],
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

Create `tsconfig.node.json`:

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Add Vite and Vitest config**

Create `vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
    globals: true
  }
});
```

Create `vitest.setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 5: Add React bootstrap**

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

Create `src/App.tsx`:

```tsx
export function App() {
  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Pindou Pattern Studio</p>
        <h1>拼豆图纸生成器</h1>
        <p>导入图片，在浏览器本地生成可统计、可导出的拼豆图纸。</p>
      </section>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  color: #1f2937;
  background: #f8fafc;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
}

body {
  margin: 0;
}

button,
input,
select {
  font: inherit;
}

.app-shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 32px 20px 48px;
}

.hero {
  border-radius: 28px;
  padding: 36px;
  color: white;
  background: linear-gradient(135deg, #7c3aed, #f97316);
  box-shadow: 0 24px 60px rgba(124, 58, 237, 0.25);
}

.eyebrow {
  margin: 0 0 8px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.8;
}

.hero h1 {
  margin: 0 0 12px;
  font-size: clamp(2.2rem, 6vw, 4.5rem);
}

.hero p:last-child {
  margin: 0;
  font-size: 1.1rem;
}
```

- [ ] **Step 6: Install dependencies**

Run: `npm install`

Expected: `package-lock.json` is created and dependencies install without errors.

- [ ] **Step 7: Verify scaffold**

Run: `npm test`

Expected: Vitest exits successfully with no test files or a no-tests message configured by Vitest.

Run: `npm run build`

Expected: TypeScript and Vite build complete successfully.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json index.html tsconfig.json tsconfig.node.json vite.config.ts vitest.setup.ts src/main.tsx src/App.tsx src/styles.css
git commit -m "chore: scaffold pindou app"
```

---

### Task 2: Color Math And Palette Matching

**Files:**
- Create: `src/domain/color.ts`
- Create: `src/domain/palette.ts`
- Test: `src/__tests__/color.test.ts`

- [ ] **Step 1: Write failing color tests**

Create `src/__tests__/color.test.ts`:

```ts
import { deltaE76, hexToRgb, nearestPaletteColor, rgbToLab } from '../domain/color';
import { BUILT_IN_PALETTE } from '../domain/palette';

it('converts hex colors to RGB', () => {
  expect(hexToRgb('#ff7f00')).toEqual({ red: 255, green: 127, blue: 0 });
  expect(hexToRgb('0033aa')).toEqual({ red: 0, green: 51, blue: 170 });
});

it('converts black and white into distant LAB values', () => {
  const black = rgbToLab({ red: 0, green: 0, blue: 0 });
  const white = rgbToLab({ red: 255, green: 255, blue: 255 });

  expect(black.lightness).toBeCloseTo(0, 1);
  expect(white.lightness).toBeGreaterThan(99);
  expect(deltaE76(black, white)).toBeGreaterThan(99);
});

it('finds the nearest built-in bead color by perceptual distance', () => {
  const color = nearestPaletteColor({ red: 248, green: 37, blue: 44 }, BUILT_IN_PALETTE);

  expect(color.id).toBe('perler-red');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/__tests__/color.test.ts`

Expected: FAIL because `../domain/color` and `../domain/palette` do not exist.

- [ ] **Step 3: Implement color math**

Create `src/domain/color.ts`:

```ts
import type { PaletteColor } from './palette';

export type RgbColor = {
  red: number;
  green: number;
  blue: number;
};

export type LabColor = {
  lightness: number;
  a: number;
  b: number;
};

export function hexToRgb(hex: string): RgbColor {
  const normalized = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid HEX color: ${hex}`);
  }

  return {
    red: Number.parseInt(normalized.slice(0, 2), 16),
    green: Number.parseInt(normalized.slice(2, 4), 16),
    blue: Number.parseInt(normalized.slice(4, 6), 16)
  };
}

function pivotRgb(value: number): number {
  const channel = value / 255;
  return channel > 0.04045 ? Math.pow((channel + 0.055) / 1.055, 2.4) : channel / 12.92;
}

function pivotXyz(value: number): number {
  return value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116;
}

export function rgbToLab(rgb: RgbColor): LabColor {
  const red = pivotRgb(rgb.red);
  const green = pivotRgb(rgb.green);
  const blue = pivotRgb(rgb.blue);

  const x = (red * 0.4124 + green * 0.3576 + blue * 0.1805) / 0.95047;
  const y = red * 0.2126 + green * 0.7152 + blue * 0.0722;
  const z = (red * 0.0193 + green * 0.1192 + blue * 0.9505) / 1.08883;

  const fx = pivotXyz(x);
  const fy = pivotXyz(y);
  const fz = pivotXyz(z);

  return {
    lightness: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz)
  };
}

export function deltaE76(left: LabColor, right: LabColor): number {
  return Math.sqrt(
    Math.pow(left.lightness - right.lightness, 2) +
      Math.pow(left.a - right.a, 2) +
      Math.pow(left.b - right.b, 2)
  );
}

export function nearestPaletteColor(rgb: RgbColor, palette: PaletteColor[]): PaletteColor {
  if (palette.length === 0) {
    throw new Error('Cannot match color against an empty palette.');
  }

  const lab = rgbToLab(rgb);
  return palette.reduce((nearest, candidate) => {
    const nearestDistance = deltaE76(lab, rgbToLab(nearest.rgb));
    const candidateDistance = deltaE76(lab, rgbToLab(candidate.rgb));
    return candidateDistance < nearestDistance ? candidate : nearest;
  });
}
```

- [ ] **Step 4: Implement built-in palette**

Create `src/domain/palette.ts`:

```ts
import { hexToRgb, type RgbColor } from './color';

export type PaletteColor = {
  id: string;
  brand: string;
  code: string;
  name: string;
  hex: string;
  rgb: RgbColor;
  aliases: string[];
  discontinued: boolean;
  sortOrder: number;
};

function color(id: string, code: string, name: string, hex: string, sortOrder: number): PaletteColor {
  return {
    id,
    brand: 'Perler',
    code,
    name,
    hex,
    rgb: hexToRgb(hex),
    aliases: [],
    discontinued: false,
    sortOrder
  };
}

export const BUILT_IN_PALETTE: PaletteColor[] = [
  color('perler-white', 'P01', 'White', '#f7f7f2', 1),
  color('perler-black', 'P18', 'Black', '#222222', 2),
  color('perler-red', 'P05', 'Red', '#f0323c', 3),
  color('perler-orange', 'P04', 'Orange', '#f58220', 4),
  color('perler-yellow', 'P03', 'Yellow', '#ffd447', 5),
  color('perler-green', 'P10', 'Green', '#2fa84f', 6),
  color('perler-blue', 'P12', 'Blue', '#2474bb', 7),
  color('perler-purple', 'P17', 'Purple', '#7d4ba8', 8),
  color('perler-pink', 'P06', 'Pink', '#f3a0bb', 9),
  color('perler-brown', 'P20', 'Brown', '#7b4b2a', 10),
  color('perler-tan', 'P21', 'Tan', '#d6ad78', 11),
  color('perler-gray', 'P19', 'Gray', '#8b8f94', 12)
];

export function getPaletteColor(id: string, palette = BUILT_IN_PALETTE): PaletteColor | undefined {
  return palette.find((entry) => entry.id === id);
}
```

- [ ] **Step 5: Run tests to verify pass**

Run: `npm test -- src/__tests__/color.test.ts`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/domain/color.ts src/domain/palette.ts src/__tests__/color.test.ts
git commit -m "feat: add bead palette color matching"
```

---

### Task 3: Pattern Grid Generation

**Files:**
- Create: `src/domain/pattern.ts`
- Test: `src/__tests__/pattern.test.ts`

- [ ] **Step 1: Write failing pattern tests**

Create `src/__tests__/pattern.test.ts`:

```ts
import { BUILT_IN_PALETTE } from '../domain/palette';
import { createPatternGrid, getColorStats } from '../domain/pattern';

const pixels = new Uint8ClampedArray([
  250, 40, 50, 255,
  250, 40, 50, 255,
  25, 25, 25, 255,
  240, 240, 235, 255
]);

it('maps sampled pixels into nearest palette color ids', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 12
  });

  expect(grid.width).toBe(2);
  expect(grid.height).toBe(2);
  expect(grid.cells.map((cell) => cell.colorId)).toEqual([
    'perler-red',
    'perler-red',
    'perler-black',
    'perler-white'
  ]);
});

it('limits colors by replacing rare colors with nearest kept colors', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 2
  });

  expect(new Set(grid.cells.map((cell) => cell.colorId)).size).toBeLessThanOrEqual(2);
});

it('calculates color usage statistics', () => {
  const grid = createPatternGrid({
    source: { width: 2, height: 2, pixels },
    targetWidth: 2,
    targetHeight: 2,
    palette: BUILT_IN_PALETTE,
    maxColors: 12
  });

  expect(getColorStats(grid)).toEqual([
    { colorId: 'perler-red', count: 2 },
    { colorId: 'perler-black', count: 1 },
    { colorId: 'perler-white', count: 1 }
  ]);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/__tests__/pattern.test.ts`

Expected: FAIL because `../domain/pattern` does not exist.

- [ ] **Step 3: Implement pattern grid generation**

Create `src/domain/pattern.ts`:

```ts
import { deltaE76, nearestPaletteColor, rgbToLab, type RgbColor } from './color';
import type { PaletteColor } from './palette';

export type PatternCell = {
  x: number;
  y: number;
  colorId: string;
};

export type PatternGrid = {
  width: number;
  height: number;
  cells: PatternCell[];
};

export type ImagePixelSource = {
  width: number;
  height: number;
  pixels: Uint8ClampedArray;
};

export type CreatePatternGridInput = {
  source: ImagePixelSource;
  targetWidth: number;
  targetHeight: number;
  palette: PaletteColor[];
  maxColors: number;
};

function readNearestPixel(source: ImagePixelSource, x: number, y: number): RgbColor {
  const sourceX = Math.min(source.width - 1, Math.floor((x / source.width) * source.width));
  const sourceY = Math.min(source.height - 1, Math.floor((y / source.height) * source.height));
  const offset = (sourceY * source.width + sourceX) * 4;
  return {
    red: source.pixels[offset] ?? 0,
    green: source.pixels[offset + 1] ?? 0,
    blue: source.pixels[offset + 2] ?? 0
  };
}

function colorById(palette: PaletteColor[], id: string): PaletteColor {
  const match = palette.find((color) => color.id === id);
  if (!match) {
    throw new Error(`Palette color not found: ${id}`);
  }
  return match;
}

function applyMaxColors(cells: PatternCell[], palette: PaletteColor[], maxColors: number): PatternCell[] {
  const counts = getColorStats({ width: 0, height: 0, cells });
  const keptIds = new Set(counts.slice(0, Math.max(1, maxColors)).map((stat) => stat.colorId));
  const keptColors = palette.filter((color) => keptIds.has(color.id));

  return cells.map((cell) => {
    if (keptIds.has(cell.colorId)) {
      return cell;
    }

    const original = colorById(palette, cell.colorId);
    const replacement = keptColors.reduce((nearest, candidate) => {
      const originalLab = rgbToLab(original.rgb);
      const nearestDistance = deltaE76(originalLab, rgbToLab(nearest.rgb));
      const candidateDistance = deltaE76(originalLab, rgbToLab(candidate.rgb));
      return candidateDistance < nearestDistance ? candidate : nearest;
    });

    return { ...cell, colorId: replacement.id };
  });
}

export function createPatternGrid(input: CreatePatternGridInput): PatternGrid {
  if (input.targetWidth < 1 || input.targetHeight < 1) {
    throw new Error('Pattern dimensions must be at least 1 bead.');
  }

  const cells: PatternCell[] = [];
  for (let y = 0; y < input.targetHeight; y += 1) {
    for (let x = 0; x < input.targetWidth; x += 1) {
      const sourceX = Math.floor((x / input.targetWidth) * input.source.width);
      const sourceY = Math.floor((y / input.targetHeight) * input.source.height);
      const rgb = readNearestPixel(input.source, sourceX, sourceY);
      cells.push({ x, y, colorId: nearestPaletteColor(rgb, input.palette).id });
    }
  }

  return {
    width: input.targetWidth,
    height: input.targetHeight,
    cells: applyMaxColors(cells, input.palette, input.maxColors)
  };
}

export function getColorStats(grid: PatternGrid): Array<{ colorId: string; count: number }> {
  const counts = new Map<string, number>();
  for (const cell of grid.cells) {
    counts.set(cell.colorId, (counts.get(cell.colorId) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([colorId, count]) => ({ colorId, count }))
    .sort((left, right) => right.count - left.count || left.colorId.localeCompare(right.colorId));
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- src/__tests__/pattern.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/pattern.ts src/__tests__/pattern.test.ts
git commit -m "feat: generate bead pattern grids"
```

---

### Task 4: Project Model And Serialization

**Files:**
- Create: `src/domain/project.ts`
- Test: `src/__tests__/project.test.ts`

- [ ] **Step 1: Write failing project tests**

Create `src/__tests__/project.test.ts`:

```ts
import { createProject, parseProjectFile, serializeProjectFile } from '../domain/project';

it('creates a serializable project with metadata and grid', () => {
  const project = createProject({
    name: '猫咪头像',
    sourceImageName: 'cat.png',
    grid: { width: 2, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }, { x: 1, y: 0, colorId: 'perler-black' }] },
    generation: { targetWidth: 2, targetHeight: 1, maxColors: 8, paletteBrand: 'Perler' }
  });

  expect(project.id).toMatch(/^pindou_/);
  expect(project.version).toBe(1);
  expect(project.sourceImage.name).toBe('cat.png');
});

it('round-trips a .pindou project file', () => {
  const project = createProject({
    name: 'Logo',
    sourceImageName: 'logo.png',
    grid: { width: 1, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-white' }] },
    generation: { targetWidth: 1, targetHeight: 1, maxColors: 4, paletteBrand: 'Perler' }
  });

  const parsed = parseProjectFile(serializeProjectFile(project));

  expect(parsed).toEqual(project);
});

it('rejects invalid project files', () => {
  expect(() => parseProjectFile('{"version":2}')).toThrow('Unsupported project file');
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/__tests__/project.test.ts`

Expected: FAIL because `../domain/project` does not exist.

- [ ] **Step 3: Implement project model**

Create `src/domain/project.ts`:

```ts
import type { PatternGrid } from './pattern';

export type GenerationSettings = {
  targetWidth: number;
  targetHeight: number;
  maxColors: number;
  paletteBrand: string;
};

export type PindouProject = {
  version: 1;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  sourceImage: {
    name: string;
  };
  generation: GenerationSettings;
  grid: PatternGrid;
};

export type CreateProjectInput = {
  name: string;
  sourceImageName: string;
  generation: GenerationSettings;
  grid: PatternGrid;
};

export function createProject(input: CreateProjectInput): PindouProject {
  const now = new Date().toISOString();
  return {
    version: 1,
    id: `pindou_${crypto.randomUUID()}`,
    name: input.name,
    createdAt: now,
    updatedAt: now,
    sourceImage: { name: input.sourceImageName },
    generation: input.generation,
    grid: input.grid
  };
}

export function serializeProjectFile(project: PindouProject): string {
  return JSON.stringify(project, null, 2);
}

export function parseProjectFile(contents: string): PindouProject {
  const parsed = JSON.parse(contents) as Partial<PindouProject>;
  if (parsed.version !== 1 || !parsed.id || !parsed.grid || !parsed.generation) {
    throw new Error('Unsupported project file.');
  }
  return parsed as PindouProject;
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- src/__tests__/project.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/project.ts src/__tests__/project.test.ts
git commit -m "feat: add pindou project serialization"
```

---

### Task 5: Export Helpers

**Files:**
- Create: `src/domain/exporters.ts`
- Test: `src/__tests__/exporters.test.ts`

- [ ] **Step 1: Write failing export tests**

Create `src/__tests__/exporters.test.ts`:

```ts
import { exportColorUsageCsv, exportProjectBlob, exportPatternPngDataUrl } from '../domain/exporters';
import { BUILT_IN_PALETTE } from '../domain/palette';
import { createProject } from '../domain/project';

const project = createProject({
  name: 'Test',
  sourceImageName: 'test.png',
  generation: { targetWidth: 2, targetHeight: 1, maxColors: 8, paletteBrand: 'Perler' },
  grid: { width: 2, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }, { x: 1, y: 0, colorId: 'perler-black' }] }
});

it('exports color usage as CSV', () => {
  expect(exportColorUsageCsv(project, BUILT_IN_PALETTE)).toContain('Brand,Code,Name,Count');
  expect(exportColorUsageCsv(project, BUILT_IN_PALETTE)).toContain('Perler,P05,Red,1');
});

it('exports project JSON as a .pindou blob', async () => {
  const blob = exportProjectBlob(project);

  expect(blob.type).toBe('application/json');
  expect(await blob.text()).toContain('"version": 1');
});

it('exports a PNG data URL using a canvas factory', () => {
  const operations: string[] = [];
  const dataUrl = exportPatternPngDataUrl(project.grid, BUILT_IN_PALETTE, {
    beadSize: 4,
    createCanvas: (width, height) => ({
      width,
      height,
      getContext: () => ({
        fillStyle: '',
        fillRect: (x: number, y: number, w: number, h: number) => operations.push(`${x},${y},${w},${h}`)
      }),
      toDataURL: () => 'data:image/png;base64,test'
    })
  });

  expect(dataUrl).toBe('data:image/png;base64,test');
  expect(operations).toEqual(['0,0,4,4', '4,0,4,4']);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/__tests__/exporters.test.ts`

Expected: FAIL because `../domain/exporters` does not exist.

- [ ] **Step 3: Implement export helpers**

Create `src/domain/exporters.ts`:

```ts
import type { PaletteColor } from './palette';
import type { PatternGrid } from './pattern';
import { getColorStats } from './pattern';
import type { PindouProject } from './project';
import { serializeProjectFile } from './project';

type CanvasLike = {
  width: number;
  height: number;
  getContext: (contextId: '2d') => { fillStyle: string; fillRect: (x: number, y: number, width: number, height: number) => void } | null;
  toDataURL: (type?: string) => string;
};

export type PatternPngOptions = {
  beadSize: number;
  createCanvas?: (width: number, height: number) => CanvasLike;
};

function paletteById(palette: PaletteColor[]): Map<string, PaletteColor> {
  return new Map(palette.map((color) => [color.id, color]));
}

export function exportColorUsageCsv(project: PindouProject, palette: PaletteColor[]): string {
  const colors = paletteById(palette);
  const rows = ['Brand,Code,Name,Count'];

  for (const stat of getColorStats(project.grid)) {
    const color = colors.get(stat.colorId);
    rows.push([color?.brand ?? '', color?.code ?? stat.colorId, color?.name ?? stat.colorId, stat.count].join(','));
  }

  return `${rows.join('\n')}\n`;
}

export function exportProjectBlob(project: PindouProject): Blob {
  return new Blob([serializeProjectFile(project)], { type: 'application/json' });
}

export function exportPatternPngDataUrl(grid: PatternGrid, palette: PaletteColor[], options: PatternPngOptions): string {
  const createCanvas = options.createCanvas ?? ((width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  });

  const canvas = createCanvas(grid.width * options.beadSize, grid.height * options.beadSize);
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable.');
  }

  const colors = paletteById(palette);
  for (const cell of grid.cells) {
    context.fillStyle = colors.get(cell.colorId)?.hex ?? '#000000';
    context.fillRect(cell.x * options.beadSize, cell.y * options.beadSize, options.beadSize, options.beadSize);
  }

  return canvas.toDataURL('image/png');
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- src/__tests__/exporters.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/domain/exporters.ts src/__tests__/exporters.test.ts
git commit -m "feat: add local export helpers"
```

---

### Task 6: Image Loading Helpers

**Files:**
- Create: `src/image/imageData.ts`

- [ ] **Step 1: Create image helper module**

Create `src/image/imageData.ts`:

```ts
import type { ImagePixelSource } from '../domain/pattern';

export type LoadedImage = {
  name: string;
  width: number;
  height: number;
  objectUrl: string;
  pixels: ImagePixelSource;
};

export type ResizePlan = {
  width: number;
  height: number;
  scale: number;
  resized: boolean;
};

export function planImageResize(width: number, height: number, maxPixels = 3_000_000): ResizePlan {
  const pixels = width * height;
  if (pixels <= maxPixels) {
    return { width, height, scale: 1, resized: false };
  }

  const scale = Math.sqrt(maxPixels / pixels);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
    resized: true
  };
}

export async function loadImageFile(file: File): Promise<LoadedImage> {
  const objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.decoding = 'async';
  image.src = objectUrl;
  await image.decode();

  const plan = planImageResize(image.naturalWidth, image.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = plan.width;
  canvas.height = plan.height;
  const context = canvas.getContext('2d');
  if (!context) {
    URL.revokeObjectURL(objectUrl);
    throw new Error('Canvas 2D context is unavailable.');
  }

  context.drawImage(image, 0, 0, plan.width, plan.height);
  const imageData = context.getImageData(0, 0, plan.width, plan.height);

  return {
    name: file.name,
    width: image.naturalWidth,
    height: image.naturalHeight,
    objectUrl,
    pixels: {
      width: plan.width,
      height: plan.height,
      pixels: imageData.data
    }
  };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/image/imageData.ts
git commit -m "feat: load browser image pixel data"
```

---

### Task 7: Local Project Store

**Files:**
- Create: `src/storage/projectStore.ts`
- Test: `src/__tests__/projectStore.test.ts`

- [ ] **Step 1: Write failing storage tests**

Create `src/__tests__/projectStore.test.ts`:

```ts
import { createMemoryProjectStore } from '../storage/projectStore';
import { createProject } from '../domain/project';

function sampleProject() {
  return createProject({
    name: 'Sample',
    sourceImageName: 'sample.png',
    generation: { targetWidth: 1, targetHeight: 1, maxColors: 4, paletteBrand: 'Perler' },
    grid: { width: 1, height: 1, cells: [{ x: 0, y: 0, colorId: 'perler-red' }] }
  });
}

it('saves, lists, reads, and deletes projects in memory', async () => {
  const store = createMemoryProjectStore();
  const project = sampleProject();

  await store.save(project);
  expect(await store.list()).toEqual([project]);
  expect(await store.read(project.id)).toEqual(project);

  await store.delete(project.id);
  expect(await store.list()).toEqual([]);
});
```

- [ ] **Step 2: Run tests to verify failure**

Run: `npm test -- src/__tests__/projectStore.test.ts`

Expected: FAIL because `../storage/projectStore` does not exist.

- [ ] **Step 3: Implement store adapters**

Create `src/storage/projectStore.ts`:

```ts
import type { PindouProject } from '../domain/project';

export type ProjectStore = {
  save: (project: PindouProject) => Promise<void>;
  list: () => Promise<PindouProject[]>;
  read: (id: string) => Promise<PindouProject | undefined>;
  delete: (id: string) => Promise<void>;
};

export function createMemoryProjectStore(): ProjectStore {
  const projects = new Map<string, PindouProject>();
  return {
    async save(project) {
      projects.set(project.id, project);
    },
    async list() {
      return [...projects.values()].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    },
    async read(id) {
      return projects.get(id);
    },
    async delete(id) {
      projects.delete(id);
    }
  };
}

export function createIndexedDbProjectStore(databaseName = 'pindou', storeName = 'projects'): ProjectStore {
  async function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(storeName, { keyPath: 'id' });
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  async function transaction<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const database = await open();
    return new Promise((resolve, reject) => {
      const tx = database.transaction(storeName, mode);
      const request = run(tx.objectStore(storeName));
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      tx.oncomplete = () => database.close();
      tx.onerror = () => reject(tx.error);
    });
  }

  return {
    async save(project) {
      await transaction('readwrite', (store) => store.put(project));
    },
    async list() {
      const projects = await transaction<PindouProject[]>('readonly', (store) => store.getAll());
      return projects.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
    },
    async read(id) {
      return transaction<PindouProject | undefined>('readonly', (store) => store.get(id));
    },
    async delete(id) {
      await transaction('readwrite', (store) => store.delete(id));
    }
  };
}
```

- [ ] **Step 4: Run tests to verify pass**

Run: `npm test -- src/__tests__/projectStore.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/storage/projectStore.ts src/__tests__/projectStore.test.ts
git commit -m "feat: add local project store"
```

---

### Task 8: React Workflow UI

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Create: `src/components/ImageImporter.tsx`
- Create: `src/components/GeneratorControls.tsx`
- Create: `src/components/PatternPreview.tsx`
- Create: `src/components/ColorStats.tsx`
- Create: `src/components/ExportPanel.tsx`

- [ ] **Step 1: Create image importer**

Create `src/components/ImageImporter.tsx`:

```tsx
import type { LoadedImage } from '../image/imageData';

type ImageImporterProps = {
  image: LoadedImage | null;
  error: string | null;
  onFile: (file: File) => void;
};

export function ImageImporter({ image, error, onFile }: ImageImporterProps) {
  return (
    <section className="panel">
      <h2>1. 导入图片</h2>
      <label className="drop-zone">
        <input type="file" accept="image/*" onChange={(event) => event.target.files?.[0] && onFile(event.target.files[0])} />
        <span>选择头像、宠物照、动漫图或 Logo</span>
      </label>
      {image ? <p>已载入 {image.name}，原图 {image.width} × {image.height}</p> : null}
      {error ? <p className="error">{error}</p> : null}
    </section>
  );
}
```

- [ ] **Step 2: Create generator controls**

Create `src/components/GeneratorControls.tsx`:

```tsx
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
```

- [ ] **Step 3: Create preview and stats components**

Create `src/components/PatternPreview.tsx`:

```tsx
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
```

Create `src/components/ColorStats.tsx`:

```tsx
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
```

- [ ] **Step 4: Create export panel**

Create `src/components/ExportPanel.tsx`:

```tsx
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
        <button onClick={() => download(`${project.name}-preview.png`, awaitPngBlob(project, palette))}>下载 PNG 总览</button>
      </div>
    </section>
  );
}

function awaitPngBlob(project: PindouProject, palette: PaletteColor[]): Blob {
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
```

- [ ] **Step 5: Wire top-level workflow**

Replace `src/App.tsx`:

```tsx
import { useMemo, useState } from 'react';
import { ColorStats } from './components/ColorStats';
import { ExportPanel } from './components/ExportPanel';
import { GeneratorControls } from './components/GeneratorControls';
import { ImageImporter } from './components/ImageImporter';
import { PatternPreview } from './components/PatternPreview';
import { BUILT_IN_PALETTE } from './domain/palette';
import { createPatternGrid } from './domain/pattern';
import { createProject, type GenerationSettings, type PindouProject } from './domain/project';
import { loadImageFile, type LoadedImage } from './image/imageData';
import { createIndexedDbProjectStore, createMemoryProjectStore } from './storage/projectStore';

const defaultSettings: GenerationSettings = {
  targetWidth: 48,
  targetHeight: 48,
  maxColors: 12,
  paletteBrand: 'Perler'
};

export function App() {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [settings, setSettings] = useState(defaultSettings);
  const [project, setProject] = useState<PindouProject | null>(null);
  const [error, setError] = useState<string | null>(null);
  const store = useMemo(() => (typeof indexedDB === 'undefined' ? createMemoryProjectStore() : createIndexedDbProjectStore()), []);

  async function handleFile(file: File) {
    setError(null);
    try {
      setImage(await loadImageFile(file));
      setProject(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '图片读取失败。');
    }
  }

  async function handleGenerate() {
    if (!image) return;
    setError(null);
    try {
      const grid = createPatternGrid({ source: image.pixels, targetWidth: settings.targetWidth, targetHeight: settings.targetHeight, palette: BUILT_IN_PALETTE, maxColors: settings.maxColors });
      const nextProject = createProject({ name: image.name.replace(/\.[^.]+$/, '') || 'pindou-project', sourceImageName: image.name, generation: settings, grid });
      setProject(nextProject);
      await store.save(nextProject);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '图纸生成失败。');
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <p className="eyebrow">Pindou Pattern Studio</p>
        <h1>拼豆图纸生成器</h1>
        <p>导入图片，在浏览器本地生成可统计、可导出的拼豆图纸。</p>
      </section>
      <div className="workspace">
        <div className="left-column">
          <ImageImporter image={image} error={error} onFile={handleFile} />
          <GeneratorControls settings={settings} disabled={!image} onChange={setSettings} onGenerate={handleGenerate} />
          <ColorStats grid={project?.grid ?? null} palette={BUILT_IN_PALETTE} />
          <ExportPanel project={project} palette={BUILT_IN_PALETTE} />
        </div>
        <PatternPreview grid={project?.grid ?? null} palette={BUILT_IN_PALETTE} />
      </div>
    </main>
  );
}
```

- [ ] **Step 6: Replace app styles**

Append to `src/styles.css`:

```css
.workspace {
  display: grid;
  grid-template-columns: minmax(300px, 420px) 1fr;
  gap: 20px;
  margin-top: 24px;
  align-items: start;
}

.left-column {
  display: grid;
  gap: 16px;
}

.panel {
  border: 1px solid #e5e7eb;
  border-radius: 20px;
  padding: 20px;
  background: white;
  box-shadow: 0 14px 40px rgba(15, 23, 42, 0.08);
}

.panel h2 {
  margin: 0 0 14px;
  font-size: 1.1rem;
}

.drop-zone {
  display: grid;
  gap: 10px;
  place-items: center;
  min-height: 110px;
  border: 2px dashed #c4b5fd;
  border-radius: 18px;
  background: #faf5ff;
  cursor: pointer;
}

.drop-zone input {
  max-width: 220px;
}

.control-grid {
  display: grid;
  gap: 12px;
}

.control-grid label {
  display: grid;
  gap: 6px;
  color: #4b5563;
}

input {
  box-sizing: border-box;
  width: 100%;
  border: 1px solid #d1d5db;
  border-radius: 12px;
  padding: 10px 12px;
}

button {
  border: 0;
  border-radius: 999px;
  padding: 10px 16px;
  color: white;
  background: #7c3aed;
  cursor: pointer;
}

button:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
}

.button-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.preview-panel {
  overflow: auto;
}

.preview-panel canvas {
  max-width: 100%;
  image-rendering: pixelated;
  border-radius: 14px;
  background: #f3f4f6;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border-bottom: 1px solid #e5e7eb;
  padding: 8px;
  text-align: left;
}

.error {
  color: #dc2626;
}

@media (max-width: 860px) {
  .workspace {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 7: Build and fix compile errors**

Run: `npm run build`

Expected: PASS. If TypeScript reports a compile error, fix only the changed file causing that error and rerun once.

- [ ] **Step 8: Commit**

```bash
git add src/App.tsx src/styles.css src/components/ImageImporter.tsx src/components/GeneratorControls.tsx src/components/PatternPreview.tsx src/components/ColorStats.tsx src/components/ExportPanel.tsx
git commit -m "feat: add local pattern generator UI"
```

---

### Task 9: Final Verification And README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Add user-facing README**

Create `README.md`:

```md
# 拼豆图纸生成器

纯前端拼豆图纸生成器。导入图片后，浏览器本地完成像素化、拼豆色号匹配、颜色用量统计和本地导出。

## 功能

- 本地图片导入。
- 自动缩小过大的工作图。
- Perler 风格内置色卡匹配。
- 按目标豆子宽高生成图纸。
- 颜色用量统计。
- 导出 `.pindou`、CSV 和 PNG 总览。
- IndexedDB 本地保存最近生成的项目。

## 开发

```bash
npm install
npm run dev
```

## 验证

```bash
npm test
npm run build
```

## 当前非目标

WebDAV、S3、Git 同步、专业 PDF 分页、完整图纸编辑器和 Web Worker 离线导出会在后续计划中实现。
```

- [ ] **Step 2: Run full tests**

Run: `npm test`

Expected: PASS for all unit tests.

- [ ] **Step 3: Run production build**

Run: `npm run build`

Expected: PASS and `dist/` is generated.

- [ ] **Step 4: Commit**

```bash
git add README.md
git commit -m "docs: document pindou mvp"
```

---

## Self-Review

### Spec Coverage

Covered in this MVP plan:

- Browser-only static SPA architecture.
- Local image upload.
- Automatic large-image work-copy resizing.
- Target bead dimensions and max color settings.
- Built-in brand palette model.
- LAB/DeltaE-style perceptual matching.
- Pixel grid generation.
- Color usage statistics.
- `.pindou`, CSV, and PNG export.
- IndexedDB local persistence.
- Unit tests for color matching, grid generation, serialization, storage, and exports.

Deferred to follow-up plans:

- WebDAV/S3/Git storage providers.
- Advanced preprocessing controls such as crop, rotate, denoise, sharpen, and protected regions.
- Full drawing editor with brush, fill, undo, redo, and symbol overlays.
- Professional PDF output with A4 pagination and board split lines.
- Web Worker and OffscreenCanvas performance isolation.

### Placeholder Scan

No `TBD`, `TODO`, `implement later`, or undefined task references remain in this plan.

### Type Consistency

Shared types are introduced before use: `RgbColor`, `PaletteColor`, `PatternGrid`, `GenerationSettings`, `PindouProject`, `LoadedImage`, and `ProjectStore` are defined in earlier tasks than the UI task that consumes them.

