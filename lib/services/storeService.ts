import { prisma } from "@/lib/prisma";
import { z } from "zod";

export const createStoreSchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().optional(),
});

export const updateStoreSchema = createStoreSchema.partial();
export async function getStoreById(id: string) {
  return prisma.store.findUnique({
    where: { id },
    include: {
      batches: {
        include: {
          drug: { select: { name: true, dosage: true } },
        },
        orderBy: { expiryDate: "asc" },
      },
      users: {
        select: { id: true, name: true, email: true, role: true },
      },
    },
  });
}

export async function createStore(data: unknown) {
  const parsed = createStoreSchema.parse(data);
  return prisma.store.create({ data: parsed });
}

export async function updateStore(id: string, data: unknown) {
  const parsed = updateStoreSchema.parse(data);
  return prisma.store.update({ where: { id }, data: parsed });
}

export async function deleteStore(id: string) {
  // Optional: check if store has active batches/users before deleting
  return prisma.store.delete({ where: { id } });
}

export async function getStoresPaginated({
  page = 1,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const where: any = {};
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { address: { contains: search, mode: "insensitive" } },
    ];
  }

  const [stores, total] = await Promise.all([
    prisma.store.findMany({
      where,
      include: {
        _count: { select: { batches: true, users: true } },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.store.count({ where }),
  ]);

  return { stores, total, page, limit };
}