import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required')
  .email('Enter a valid email');

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    restaurantName: z.string().trim().min(2, 'Restaurant name is required'),
    ownerName: z.string().trim().min(2, 'Your name is required'),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine(d => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const menuItemSchema = z.object({
  name: z.string().trim().min(1, 'Item name is required'),
  description: z.string().trim().max(500, 'Description too long').optional().or(z.literal('')),
  price: z
    .number({ error: 'Enter a valid price' })
    .min(0, 'Price must be ≥ 0'),
  category_id: z.string().nullable().optional(),
  available: z.boolean(),
  images: z.array(z.string()).max(3, 'Max 3 images'),
});
export type MenuItemInput = z.infer<typeof menuItemSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required'),
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const tableSchema = z.object({
  table_number: z.string().trim().min(1, 'Table number is required'),
});
export type TableInput = z.infer<typeof tableSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Restaurant name is required'),
  address: z.string().trim().optional().or(z.literal('')),
  phone: z.string().trim().optional().or(z.literal('')),
});
export type ProfileInput = z.infer<typeof profileSchema>;
