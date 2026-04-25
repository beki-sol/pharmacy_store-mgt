import { z } from "zod";
export const createSupplierSchema = z.object({
  name: z.string().min(1),
  company: z.string().optional(),
  contactPerson: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
  taxId: z.string().optional(),
  paymentTerms: z.string().optional(),
  creditLimit: z.number().nonnegative().optional(),
  rating: z.number().int().min(1).max(5).optional(),
  notes: z.string().optional(),
});