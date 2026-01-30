import { z } from 'zod';

export const createPlanSchema = z.object({
  name: z.string().min(2, 'Plan name must be at least 2 characters'),
  description: z.string().optional(),
  durationMonths: z.number().int().positive('Duration must be a positive integer'),
  price: z.number().positive('Price must be positive'),
  coursesPerMonth: z.number().int().positive().nullable().optional(), // null = unlimited
  features: z.array(z.string()).optional(),
  isBestSeller: z.boolean().optional(),
});

export const updatePlanSchema = createPlanSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export type CreatePlanInput = z.infer<typeof createPlanSchema>;
export type UpdatePlanInput = z.infer<typeof updatePlanSchema>;
