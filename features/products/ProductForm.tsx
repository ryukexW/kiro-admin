'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextInput } from '@/components/ui/TextInput';
import { SelectInput } from '@/components/ui/SelectInput';
import { CreateProductSchema, type CreateProductFormValues } from '@/types/schemas';
import type { Product } from '@/types';

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

interface ProductFormProps {
  product?: Product;
  onSubmit: (data: CreateProductFormValues) => Promise<void>;
  onCancel: () => void;
}

export function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(CreateProductSchema),
    defaultValues: product
      ? {
          name: product.name,
          sku: product.sku,
          category: product.category,
          price: product.price,
          stock: product.stock,
          status: product.status,
          images: product.images,
          description: product.description,
        }
      : {
          name: '',
          sku: '',
          category: '',
          price: 0,
          stock: 0,
          status: 'active',
          images: [],
          description: '',
        },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextInput<CreateProductFormValues>
        name="name"
        label="Name"
        register={register}
        error={errors.name?.message}
      />

      <TextInput<CreateProductFormValues>
        name="sku"
        label="SKU"
        register={register}
        error={errors.sku?.message}
      />

      <TextInput<CreateProductFormValues>
        name="category"
        label="Category"
        register={register}
        error={errors.category?.message}
      />

      <div className="grid grid-cols-2 gap-3">
        <TextInput<CreateProductFormValues>
          name="price"
          label="Price"
          type="number"
          register={register}
          error={errors.price?.message}
        />

        <TextInput<CreateProductFormValues>
          name="stock"
          label="Stock"
          type="number"
          register={register}
          error={errors.stock?.message}
        />
      </div>

      <SelectInput<CreateProductFormValues>
        name="status"
        label="Status"
        register={register}
        options={STATUS_OPTIONS}
        error={errors.status?.message}
      />

      <TextInput<CreateProductFormValues>
        name="description"
        label="Description"
        register={register}
        error={errors.description?.message}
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
          {isSubmitting ? 'Saving…' : product ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
