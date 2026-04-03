import { z } from 'zod';

export const LineItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  name: z.string().min(1, 'Name is required'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
  unitPrice: z.number().nonnegative('Unit price must be non-negative'),
  subtotal: z.number().nonnegative('Subtotal must be non-negative'),
});

export const AddressSchema = z.object({
  street: z.string().min(1, 'Street is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zip: z.string().min(1, 'ZIP is required'),
  country: z.string().min(1, 'Country is required'),
});

export const OrderSchema = z.object({
  id: z.string(),
  customerName: z.string().min(1, 'Customer name is required'),
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  totalAmount: z.number().nonnegative('Total amount must be non-negative'),
  createdAt: z.string(),
  lineItems: z.array(LineItemSchema),
  shippingAddress: AddressSchema,
  paymentStatus: z.string().min(1, 'Payment status is required'),
});

export const CreateOrderSchema = OrderSchema.omit({ id: true, createdAt: true });

export const UpdateOrderSchema = CreateOrderSchema.partial();

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().nonnegative('Price must be non-negative'),
  stock: z.number().nonnegative('Stock must be non-negative'),
  status: z.enum(['active', 'inactive']),
  images: z.array(z.string()),
  description: z.string(),
});

export const CreateProductSchema = ProductSchema.omit({ id: true });

export const UpdateProductSchema = CreateProductSchema.partial();

export const UserSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Must be a valid email'),
  role: z.enum(['admin', 'staff', 'customer']),
  createdAt: z.string(),
});

export const CreateUserSchema = UserSchema.omit({ id: true, createdAt: true });

export const UpdateUserSchema = CreateUserSchema.partial();

// Inferred types
export type LineItemFormValues = z.infer<typeof LineItemSchema>;
export type AddressFormValues = z.infer<typeof AddressSchema>;
export type OrderFormValues = z.infer<typeof OrderSchema>;
export type CreateOrderFormValues = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderFormValues = z.infer<typeof UpdateOrderSchema>;
export type ProductFormValues = z.infer<typeof ProductSchema>;
export type CreateProductFormValues = z.infer<typeof CreateProductSchema>;
export type UpdateProductFormValues = z.infer<typeof UpdateProductSchema>;
export type UserFormValues = z.infer<typeof UserSchema>;
export type CreateUserFormValues = z.infer<typeof CreateUserSchema>;
export type UpdateUserFormValues = z.infer<typeof UpdateUserSchema>;
