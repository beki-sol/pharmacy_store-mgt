import { z } from "zod";

export const createDrugSchema = z.object({
  name: z.string().min(1),
  genericName: z.string().optional(),
  brand: z.string().optional(),
  categoryId: z.string().optional(),
  dosage: z.string().min(1),
  unit: z.string().min(1),
  price: z.number().positive().or(z.string().min(1).transform(Number)),
  costPrice: z.number().positive().or(z.string().min(1).transform(Number)),
  minStockLevel: z.number().int().optional().default(10),
  maxStockLevel: z.number().int().optional().default(100),
  reorderPoint: z.number().int().optional().default(20),
  supplierId: z.string().optional(),
  barcode: z.string().optional(),
  description: z.string().optional(),
  sideEffects: z.string().optional(),
  storageCondition: z.string().optional(),
});