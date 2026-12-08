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
  submitLabel?: string;
  onClose: () => void;
  onSubmit: (name: string) => void;
}

export const NameModal = ({
  isOpen,
  title,
  label,
  placeholder,
  errorText,
  submitLabel = 'Create',
  onClose,
  onSubmit,
}: NameModalProps) => {
  const { control, handleSubmit } = useForm<NameFormValues>({
    defaultValues: { name: '' },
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
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary">
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
};