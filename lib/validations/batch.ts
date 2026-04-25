import { z } from "zod";

export const createBatchSchema = z.object({
  drugId: z.string().min(1),
  batchNumber: z.string().min(1),
  expiryDate: z.string().datetime(),
  quantity: z.number().int().positive(),
  costPrice: z.number().positive().or(z.string().min(1).transform(Number)),
  storeId: z.string().min(1),
});