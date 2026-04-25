import { prisma } from "@/lib/prisma";
import { createSupplierSchema } from "@/lib/validations/supplier";

export async function getSuppliers() {
  return prisma.supplier.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { drugs: true } } },
  });
}

export async function getSupplierById(id: string) {
  return prisma.supplier.findUnique({
    where: { id },
    include: { drugs: { select: { id: true, name: true } } },
  });
}

export async function createSupplier(data: unknown) {
  const parsed = createSupplierSchema.parse(data);
  return prisma.supplier.create({ data: parsed });
}

export async function updateSupplier(id: string, data: unknown) {
  const parsed = createSupplierSchema.partial().parse(data);
  return prisma.supplier.update({ where: { id }, data: parsed });
}

export async function deleteSupplier(id: string) {
  return prisma.supplier.delete({ where: { id } });
}