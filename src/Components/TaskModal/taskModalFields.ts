import { ColumnId, COLUMNS } from '../TaskBoard';

export type InputFieldName = 'title' | 'description' | 'tag' | 'attachmentsCount';

export type SelectFieldName = 'column' | 'status';

export interface InputFieldConfig {
  name: InputFieldName;
  label: string;
  placeholder: string;
  type?: string;
  min?: number;
  required?: boolean;
  errorText?: string;
}

export const INPUT_FIELDS: InputFieldConfig[] = [
  {
    name: 'title',
    label: 'Title',
    placeholder: 'Title name',
    required: true,
    errorText: 'Enter task title',
  },
  {
    name: 'description',
    label: 'Description',
    placeholder: 'Descrbe task',
    required: true,
    errorText: 'Enter task description',
  },
  {
    name: 'tag',
    label: 'Tag',
    placeholder: 'Example: Sprint 9',
  },
  {
    name: 'attachmentsCount',
    label: 'Attachments count',
    placeholder: '0',
    type: 'number',
    min: 0,
  },
];

export const SELECT_FIELDS: {
  name: SelectFieldName;
  label: string;
  options: { value: string; label: string }[];
}[] = [
  {
    name: 'column',
    label: 'Column',
    options: COLUMNS.map((col) => ({ value: col.id, label: col.title })),
  },
  {
    name: 'status',
    label: 'Status',
    options: [
      { value: 'done', label: 'done' },
      { value: 'in progress', label: 'in progress' },
      { value: 'reject', label: 'reject' },
    ],
  },
];

export type { ColumnId };
