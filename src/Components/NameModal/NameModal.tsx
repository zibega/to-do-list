import { Controller, useForm } from 'react-hook-form';
import './NameModal.css';
import { Button, Input, Modal } from '..';

interface NameFormValues {
  name: string;
}

export interface NameModalProps {
  isOpen: boolean;
  title: string;
  label: string;
  placeholder: string;
  errorText: string;
  initialValue?: string;
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
  onDelete?: () => void;
}

export const NameModal = ({
  isOpen,
  title,
  label,
  placeholder,
  errorText,
  initialValue,
  submitLabel,
  onClose,
  onSubmit,
  onDelete,
}: NameModalProps) => {
  const isEditMode = initialValue !== undefined;

  const { control, handleSubmit } = useForm<NameFormValues>({
    defaultValues: { name: initialValue ?? '' },
  });

  const handleFormSubmit = (data: NameFormValues) => {
    onSubmit(data.name.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form className="name-modal-form" onSubmit={handleSubmit(handleFormSubmit)}>
        <Controller
          name="name"
          control={control}
          rules={{
            required: errorText,
            validate: (val) => val.trim().length > 0 || errorText,
          }}
          render={({ field, fieldState }) => (
            <Input
              ref={field.ref}
              name={field.name}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              autoFocus
              label={label}
              placeholder={placeholder}
              fullWidth
              error={fieldState.error?.message}
            />
          )}
        />

        <div className="name-modal-actions">
          {isEditMode && onDelete && (
            <Button variant="danger" className="name-modal-delete-btn" onClick={onDelete}>
              Delete
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {submitLabel ?? (isEditMode ? 'Save' : 'Create')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
