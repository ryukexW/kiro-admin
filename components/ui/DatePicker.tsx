import type { FieldValues, Path, UseFormRegister } from 'react-hook-form';

interface DatePickerProps<T extends FieldValues> {
  name: Path<T>;
  label: string;
  error?: string;
  register: UseFormRegister<T>;
}

export function DatePicker<T extends FieldValues>({
  name,
  label,
  error,
  register,
}: DatePickerProps<T>) {
  const id = `date-${name}`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        id={id}
        type="date"
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? 'border-red-400' : 'border-gray-300'
        }`}
        {...register(name)}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
