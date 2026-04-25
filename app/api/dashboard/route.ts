import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { TransferStatus } from "@prisma/client";

export async function GET() {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);

  const [
    totalStores,
    totalDrugs,
    totalCategories,
    totalSuppliers,
    pendingTransfers,
    lowStockBatches,
  ] = await Promise.all([
    prisma.store.count(),
    prisma.drug.count({ where: { isActive: true } }),
    prisma.category.count(),
    prisma.supplier.count({ where: { isActive: true } }),
    prisma.transfer.count({ where: { status: TransferStatus.PENDING } }),
    prisma.drugBatch.count({ where: { remaining: { lte: 10 } } }),
  ]);

  // Last 6 months transfers
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const monthlyTransfers = await prisma.transfer.groupBy({
    by: ["createdAt"],
    where: { createdAt: { gte: sixMonthsAgo } },
    _count: true,
  });

  return NextResponse.json({
    totalStores,
    totalDrugs,
    totalCategories,
    totalSuppliers,
    pendingTransfers,
    lowStockBatches,
    monthlyTransfers,
  });
}