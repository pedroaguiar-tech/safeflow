export type DepartmentId = 'tech' | 'office' | 'operations' | 'generic';

export type StepNumber = 1 | 2 | 3;

export interface MaskRule {
  id: string;
  label: string;
  placeholderPrefix: string;
  regex: RegExp;
}

export interface MaskResult {
  maskedText: string;
  vault: Record<string, string>;
  counts: Record<string, number>;
  totalMasked: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface HandoffField {
  key: string;
  label: string;
  placeholder: string;
  multiline?: boolean;
}

export interface DepartmentTemplate {
  id: DepartmentId;
  name: string;
  description: string;
  fields: HandoffField[];
  defaultChecklist: string[];
}

export interface SessionData {
  rawText: string;
  maskedText: string;
  customTerms: string;
  vault: Record<string, string>;
  counts: Record<string, number>;
  department: DepartmentId;
  responsibleName: string;
  handoffFields: Record<string, string>;
  checklist: ChecklistItem[];
  protocolCode: string;
  redactedImageDataUrl?: string | null;
}