import { Controller, useForm } from 'react-hook-form';
import './TaskModal.css';
import { Button, Input, Modal, Select } from '..';
import { FlagStatus } from '../../types/IconTypes';
import { BoardColumn, BoardTask, ColumnId } from '../TaskBoard';
import { INPUT_FIELDS, STATUS_OPTIONS } from './taskModalFields';
import { Datepicker } from '../DatePicker';

interface TaskFormValues {
  title: string;
  description: string;
  tag: string;
  date: string;
  status: FlagStatus;
  column: ColumnId;
}

export interface TaskModalProps {
  isOpen: boolean;
  columns: BoardColumn[];
  defaultColumn: ColumnId;
  initialTask?: BoardTask | null;
  defaultAvatars?: string[];
  onClose: () => void;
  onSubmit: (taskData: Omit<BoardTask, 'id'>) => void;
  onDelete?: () => void;
}

export const TaskModal = ({
  isOpen,
  columns,
  defaultColumn,
  initialTask,
  defaultAvatars = [],
  onClose,
  onSubmit,
  onDelete,
}: TaskModalProps) => {
  const isEditMode = Boolean(initialTask);

  const { control, handleSubmit } = useForm<TaskFormValues>({
    defaultValues: {
      title: initialTask?.title ?? '',
      description: initialTask?.description ?? '',
      tag: initialTask?.tag ?? '',
      date: initialTask?.date ?? '',
      status: initialTask?.status ?? 'done',
      column: initialTask?.column ?? defaultColumn,
    },
  });

  const handleFormSubmit = (data: TaskFormValues) => {
    onSubmit({
      column: data.column,
      title: data.title.trim(),
      description: data.description.trim(),
      date: data.date.trim(),
      tag: data.tag.trim() || undefined,
      status: data.status,
      avatars: initialTask?.avatars ?? defaultAvatars,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditMode ? 'Edit task' : 'New task'}>
      <form className="task-modal-form" onSubmit={handleSubmit(handleFormSubmit)}>
        {INPUT_FIELDS.map((fieldConfig) => (
          <Controller
            key={fieldConfig.name}
            name={fieldConfig.name}
            control={control}
            rules={
              fieldConfig.required
                ? {
                    required: fieldConfig.errorText,
                    validate: (val) => val.trim().length > 0 || fieldConfig.errorText,
                  }
                : undefined
            }
            render={({ field, fieldState }) => (
              <Input
                ref={field.ref}
                name={field.name}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                autoFocus={fieldConfig.name === 'title'}
                label={fieldConfig.label}
                placeholder={fieldConfig.placeholder}
                fullWidth
                error={fieldState.error?.message}
              />
            )}
          />
        ))}

        <Controller
          name="date"
          control={control}
          rules={{
            required: 'Select date',
            validate: (val) => val.trim().length > 0 || 'Select date',
          }}
          render={({ field, fieldState }) => (
            <Datepicker
              label="Date"
              placeholder="Select date"
              fullWidth
              value={field.value}
              error={fieldState.error?.message}
              onChange={field.onChange}
            />
          )}
        />

        <Controller
          name="column"
          control={control}
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              label="Column"
              fullWidth
              options={columns.map((col) => ({ value: col.id, label: col.title }))}
            />
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <Select
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              label="Status"
              fullWidth
              options={STATUS_OPTIONS}
            />
          )}
        />

        <div className="task-modal-actions">
          {isEditMode && onDelete && (
            <Button variant="danger" className="task-modal-delete-btn" onClick={onDelete}>
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {isEditMode ? 'Save' : 'Create'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
