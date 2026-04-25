import { prisma } from "@/lib/prisma";
import { createBatchSchema } from "@/lib/validations/batch";
import { z } from "zod";

export const updateBatchSchema = z.object({
  batchNumber: z.string().min(1).optional(),
  expiryDate: z.string().datetime().optional(),   // kept as string
  costPrice: z.number().positive().optional(),
  quantity: z.number().int().positive().optional(),
  remaining: z.number().int().positive().optional(),
});

export async function getBatches(filter?: { storeId?: string; drugId?: string }) {
  return prisma.drugBatch.findMany({
    where: {
      ...(filter?.storeId && { storeId: filter.storeId }),
      ...(filter?.drugId && { drugId: filter.drugId }),
    },
    include: { drug: { include: { category: true } }, store: true },
    orderBy: { expiryDate: "asc" },
  });
}

export async function createBatch(data: unknown) {
  const parsed = createBatchSchema.parse(data);
  return prisma.drugBatch.create({
    data: {
      ...parsed,
      remaining: parsed.quantity,       // initially remaining = quantity
      expiryDate: parsed.expiryDate,    // ISO string, Prisma accepts it
    },
  });
}

export async function updateBatch(id: string, data: unknown) {
  const parsed = updateBatchSchema.parse(data);
  return prisma.drugBatch.update({ where: { id }, data: parsed });
}

export async function deleteBatch(id: string) {
  return prisma.drugBatch.delete({ where: { id } });
}