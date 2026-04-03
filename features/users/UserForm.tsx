'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextInput } from '@/components/ui/TextInput';
import { SelectInput } from '@/components/ui/SelectInput';
import { CreateUserSchema, type CreateUserFormValues } from '@/types/schemas';
import type { User } from '@/types';

const ROLE_OPTIONS = [
  { value: 'customer', label: 'Customer' },
  { value: 'staff', label: 'Staff' },
  { value: 'admin', label: 'Admin' },
];

interface UserFormProps {
  user?: User;
  onSubmit: (data: CreateUserFormValues) => Promise<void>;
  onCancel: () => void;
}

export function UserForm({ user, onSubmit, onCancel }: UserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(CreateUserSchema),
    defaultValues: user
      ? { name: user.name, email: user.email, role: user.role }
      : { name: '', email: '', role: 'customer' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextInput<CreateUserFormValues>
        name="name"
        label="Name"
        register={register}
        error={errors.name?.message}
      />

      <TextInput<CreateUserFormValues>
        name="email"
        label="Email"
        type="email"
        register={register}
        error={errors.email?.message}
      />

      <SelectInput<CreateUserFormValues>
        name="role"
        label="Role"
        register={register}
        options={ROLE_OPTIONS}
        error={errors.role?.message}
      />

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Saving…' : user ? 'Update User' : 'Create User'}
        </button>
      </div>
    </form>
  );
}
