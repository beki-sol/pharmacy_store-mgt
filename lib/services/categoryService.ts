import { prisma } from "@/lib/prisma";
import { createCategorySchema } from "@/lib/validations/category";

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { drugs: true } },   // number of drugs in this category
    },
  });
}

export async function createCategory(data: unknown) {
  const parsed = createCategorySchema.parse(data);
  return prisma.category.create({ data: parsed });
}

export async function updateCategory(id: string, data: unknown) {
  const parsed = createCategorySchema.parse(data);
  return prisma.category.update({ where: { id }, data: parsed });
}

export async function deleteCategory(id: string) {
  // Check if any drugs reference this category
  const drugsCount = await prisma.drug.count({ where: { categoryId: id } });
  if (drugsCount > 0) {
    throw new Error(
      `Cannot delete category – it is used by ${drugsCount} drug(s). Remove those drugs first.`
    );
  }

  return prisma.category.delete({ where: { id } });
}