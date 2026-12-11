import { useState } from 'react';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { authApi } from '../api/authApi';
import { Button, Input } from '../components';
import './LoginForm.css';

interface LoginFormValues {
  username: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSuccess?: () => void;
}

const getErrorMessage = (error: unknown): string => {
  if (!axios.isAxiosError(error)) {
    return 'Unable to login. Try again';
  }

  const status = error.response?.status;
  if (status === 401) {
    return 'Inavalid login or password';
  }
  if (status === 429) {
    return 'Rate limit error. Try again later';
  }

  const serverMessage = (error.response?.data as { message?: string } | undefined)?.message;
  return serverMessage || 'Unable to enter. Try again';
};

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  const onSubmit = async (data: LoginFormValues) => {
    setServerError(null);

    try {
      await authApi.signIn({
        username: data.username.trim(),
        password: data.password,
      });
      onSuccess?.();
    } catch (error) {
      setServerError(getErrorMessage(error));
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit(onSubmit)}>
      <h2 className="card-title">Login</h2>

      <Input
        label="Login"
        placeholder="Enter Login"
        fullWidth
        error={errors.username?.message}
        {...register('username', {
          required: 'Enter login',
          minLength: {
            value: 3,
            message: '3 minimum',
          },
        })}
      />

      <Input
        type="password"
        label="Password"
        placeholder="Enter password"
        fullWidth
        error={errors.password?.message}
        {...register('password', {
          required: 'Enter password',
          minLength: {
            value: 6,
            message: '6 minimum',
          },
        })}
      />

      <Input type="checkbox" label="Remember me" {...register('rememberMe')} />

      {serverError && <p className="login-form-error">{serverError}</p>}

      <Button type="submit" variant="primary" fullWidth loading={isSubmitting}>
        Login
      </Button>
    </form>
  );
}