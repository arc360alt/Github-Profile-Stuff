import type { FieldSchema } from '../readme/types';

export type { FieldKind, FieldOption, FieldSchema } from '../readme/types';

export interface ProjectContext {
  repo: string;
  owner: string;
  name: string;
  description: string;
  origin: string;
}

export interface ProjectBlockType {
  id: string;
  label: string;
  description: string;
  fields: FieldSchema[];
  defaultData: () => Record<string, string>;
  toMarkdown: (data: Record<string, string>, ctx: ProjectContext) => string;
  toHtml: (data: Record<string, string>, ctx: ProjectContext) => string;
  /** True for small blocks (e.g. Badge) meant to flow inline with adjacent inline blocks instead of each getting its own paragraph. */
  inline?: boolean;
}

export interface ProjectBlockInstance {
  uid: string;
  typeId: string;
  data: Record<string, string>;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  build: () => Array<Pick<ProjectBlockInstance, 'typeId' | 'data'>>;
}
