import { prisma } from "@/lib/prisma";
import { createUserSchema } from "@/lib/validations/user";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const resetPasswordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export async function getUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      storeId: true,
      store: { select: { id: true, name: true } },
    },
  });
}

export async function createUser(data: unknown) {
  const parsed = createUserSchema.parse(data);
  const hashed = await bcrypt.hash(parsed.password, 10);
  return prisma.user.create({
    data: { ...parsed, password: hashed },
    select: { id: true, email: true, name: true, role: true },
  });
}

export async function deleteUser(userId: string) {
  return prisma.user.delete({ where: { id: userId } });
}

export async function resetUserPassword(id: string, password: string) {
  const parsed = resetPasswordSchema.parse({ password });
  const hashed = await bcrypt.hash(parsed.password, 10);
  return prisma.user.update({
    where: { id },
    data: { password: hashed },
  });
}