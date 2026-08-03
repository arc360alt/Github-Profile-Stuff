export interface RenderContext {
  username: string;
  name: string;
  bio: string;
  origin: string;
}

export type FieldKind =
  | 'text'
  | 'textarea'
  | 'url'
  | 'number'
  | 'select'
  | 'color'
  | 'icon-picker'
  | 'social-picker'
  | 'range';

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldSchema {
  key: string;
  label: string;
  kind: FieldKind;
  placeholder?: string;
  options?: FieldOption[];
  min?: number;
  max?: number;
  step?: number;
  /** Only show this field when the block's data satisfies this predicate (e.g. widget === 'langcard'). */
  showIf?: (data: Record<string, string>) => boolean;
}

export interface BlockType {
  id: string;
  label: string;
  description: string;
  fields: FieldSchema[];
  defaultData: () => Record<string, string>;
  toMarkdown: (data: Record<string, string>, ctx: RenderContext) => string;
  toHtml: (data: Record<string, string>, ctx: RenderContext) => string;
  /** True for small blocks (e.g. Badge) meant to flow inline with adjacent inline blocks instead of each getting its own paragraph. */
  inline?: boolean;
}

export interface BlockInstance {
  uid: string;
  typeId: string;
  data: Record<string, string>;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  build: () => Array<Pick<BlockInstance, 'typeId' | 'data'>>;
}
