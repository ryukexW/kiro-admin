'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TextInput } from '@/components/ui/TextInput';
import { SelectInput } from '@/components/ui/SelectInput';
import { CreateOrderSchema, type CreateOrderFormValues } from '@/types/schemas';
import type { Order } from '@/types';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

interface OrderFormProps {
  order?: Order;
  onSubmit: (data: CreateOrderFormValues) => Promise<void>;
  onCancel: () => void;
}

export function OrderForm({ order, onSubmit, onCancel }: OrderFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormValues>({
    resolver: zodResolver(CreateOrderSchema),
    defaultValues: order
      ? {
          customerName: order.customerName,
          status: order.status,
          totalAmount: order.totalAmount,
          paymentStatus: order.paymentStatus,
          lineItems: order.lineItems,
          shippingAddress: order.shippingAddress,
        }
      : {
          customerName: '',
          status: 'pending',
          totalAmount: 0,
          paymentStatus: 'unpaid',
          lineItems: [],
          shippingAddress: { street: '', city: '', state: '', zip: '', country: '' },
        },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <TextInput<CreateOrderFormValues>
        name="customerName"
        label="Customer Name"
        register={register}
        error={errors.customerName?.message}
      />

      <SelectInput<CreateOrderFormValues>
        name="status"
        label="Status"
        register={register}
        options={STATUS_OPTIONS}
        error={errors.status?.message}
      />

      <TextInput<CreateOrderFormValues>
        name="totalAmount"
        label="Total Amount"
        type="number"
        register={register}
        error={errors.totalAmount?.message}
      />

      <TextInput<CreateOrderFormValues>
        name="paymentStatus"
        label="Payment Status"
        register={register}
        error={errors.paymentStatus?.message}
      />

      {/* Shipping address */}
      <fieldset className="space-y-3 rounded-md border border-gray-200 p-3">
        <legend className="px-1 text-sm font-medium text-gray-700">Shipping Address</legend>

        <TextInput<CreateOrderFormValues>
          name="shippingAddress.street"
          label="Street"
          register={register}
          error={errors.shippingAddress?.street?.message}
        />
        <div className="grid grid-cols-2 gap-3">
          <TextInput<CreateOrderFormValues>
            name="shippingAddress.city"
            label="City"
            register={register}
            error={errors.shippingAddress?.city?.message}
          />
          <TextInput<CreateOrderFormValues>
            name="shippingAddress.state"
            label="State"
            register={register}
            error={errors.shippingAddress?.state?.message}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <TextInput<CreateOrderFormValues>
            name="shippingAddress.zip"
            label="ZIP"
            register={register}
            error={errors.shippingAddress?.zip?.message}
          />
          <TextInput<CreateOrderFormValues>
            name="shippingAddress.country"
            label="Country"
            register={register}
            error={errors.shippingAddress?.country?.message}
          />
        </div>
      </fieldset>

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
          {isSubmitting ? 'Saving…' : order ? 'Update Order' : 'Create Order'}
        </button>
      </div>
    </form>
  );
}
