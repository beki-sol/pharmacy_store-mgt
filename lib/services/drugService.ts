import { prisma } from "@/lib/prisma";
import { z } from "zod";
import type { Prisma } from "@prisma/client";

// ── Validation ─────────────────────────────────────────────
export const createDrugSchema = z.object({
  name: z.string().min(1, "Name is required"),
  genericName: z.string().optional(),
  brand: z.string().optional(),
  categoryId: z.string().optional(),
  dosage: z.string().min(1, "Dosage is required"),
  unit: z.string().min(1, "Unit is required"),
  price: z.number().positive("Price must be positive"),
  costPrice: z.number().positive("Cost price must be positive"),
  minStockLevel: z.number().int().positive().optional().default(10),
  maxStockLevel: z.number().int().positive().optional().default(100),
  reorderPoint: z.number().int().positive().optional().default(20),
  supplierId: z.string().optional(),
  barcode: z.string().optional(),
  description: z.string().optional(),
  sideEffects: z.string().optional(),
  storageCondition: z.string().optional(),
});

export const updateDrugSchema = createDrugSchema.partial();

// ── CRUD Functions ─────────────────────────────────────────

/** Get paginated list with search, filters, and expiry information */
export async function getDrugsPaginated({
  page = 1,
  limit = 10,
  search,
  categoryId,
  supplierId,
  isActive,
  expiredOnly,
}: {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  supplierId?: string;
  isActive?: boolean;
  expiredOnly?: boolean;
}) {
  const where: Prisma.DrugWhereInput = {};

  // Search across multiple fields
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { genericName: { contains: search, mode: "insensitive" } },
      { brand: { contains: search, mode: "insensitive" } },
      { barcode: { contains: search, mode: "insensitive" } },
    ];
  }

  if (categoryId) where.categoryId = categoryId;
  if (supplierId) where.supplierId = supplierId;
  if (typeof isActive === "boolean") where.isActive = isActive;

  // If expiredOnly, show only drugs that have at least one expired batch
  if (expiredOnly) {
    where.batches = {
      some: {
        expiryDate: { lt: new Date() },
      },
    };
  }

  const [drugs, total] = await Promise.all([
    prisma.drug.findMany({
      where,
      include: {
        category: true,
        supplier: true,
        batches: {
          select: {
            id: true,
            batchNumber: true,
            expiryDate: true,
            remaining: true,
            store: { select: { id: true, name: true } },
          },
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { name: "asc" },
    }),
    prisma.drug.count({ where }),
  ]);

  // Enrich drugs with computed stats
  const drugsWithStats = drugs.map((drug) => {
    const now = new Date();
    const expiredBatches = drug.batches.filter(
      (b) => new Date(b.expiryDate) < now
    ).length;
    const nearExpiryBatches = drug.batches.filter(
      (b) =>
        new Date(b.expiryDate) > now &&
        new Date(b.expiryDate) <
          new Date(now.setMonth(now.getMonth() + 3))
    ).length;
    const totalStock = drug.batches.reduce(
      (sum, b) => sum + b.remaining,
      0
    );

    return {
      ...drug,
      totalStock,
      expiredBatches,
      nearExpiryBatches,
    };
  });

  return { drugs: drugsWithStats, total, page, limit };
}

/** Create a new drug */
export async function createDrug(data: unknown) {
  const parsed = createDrugSchema.parse(data);
  return prisma.drug.create({ data: parsed });
}

/** Update a drug by ID */
export async function updateDrug(id: string, data: unknown) {
  const parsed = updateDrugSchema.parse(data);
  return prisma.drug.update({
    where: { id },
    data: parsed,
  });
}

/** Soft‑deactivate a drug (mark as inactive) */
export async function deleteDrug(id: string) {
  return prisma.drug.update({
    where: { id },
    data: { isActive: false },
  });
}