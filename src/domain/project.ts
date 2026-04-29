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
