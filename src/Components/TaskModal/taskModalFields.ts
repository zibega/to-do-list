export type InputFieldName = 'title' | 'description' | 'tag';

export interface InputFieldConfig {
  name: InputFieldName;
  label: string;
  placeholder: string;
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
    placeholder: 'Describe task',
    required: true,
    errorText: 'Enter task description',
  },
  {
    name: 'tag',
    label: 'Tag',
    placeholder: 'Example: Sprint 9',
  },
];

export const STATUS_OPTIONS = [
  { value: 'done', label: 'done' },
  { value: 'in progress', label: 'in progress' },
  { value: 'reject', label: 'reject' },
];
