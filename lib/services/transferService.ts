import { prisma } from "@/lib/prisma";
import { createTransferSchema } from "@/lib/validations/transfer";
import { TransferStatus } from "@prisma/client";
import type { SessionUser } from "@/lib/auth-helpers";
import { stringify } from "csv-stringify/sync";

export async function getTransfers(filters?: { storeId?: string; status?: TransferStatus }) {
  const where: any = {};
  if (filters?.storeId) {
    where.OR = [{ fromStoreId: filters.storeId }, { toStoreId: filters.storeId }];
  }
  if (filters?.status) where.status = filters.status;

  return prisma.transfer.findMany({
    where,
    include: {
      fromStore: true,
      toStore: true,
      initiator: { select: { id: true, name: true } },
      approver: { select: { id: true, name: true } },
      items: {
        include: {
          batch: {
            include: { drug: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTransferById(id: string) {
  return prisma.transfer.findUnique({
    where: { id },
    include: {
      fromStore: true,
      toStore: true,
      initiator: { select: { id: true, name: true } },
      approver: { select: { id: true, name: true } },
      items: {
        include: {
          batch: {
            include: {
              drug: {
                include: { category: true }  // ← add this
              }
            }
          }
        }
      }
    }
  });
}

export async function createTransfer(data: unknown, user: SessionUser) {
  const parsed = createTransferSchema.parse(data);

  if (parsed.fromStoreId === parsed.toStoreId) {
    throw new Error("Source and destination stores must be different");
  }

  // Validate stores exist
  const stores = await prisma.store.findMany({ where: { id: { in: [parsed.fromStoreId, parsed.toStoreId] } } });
  if (stores.length !== 2) throw new Error("Invalid store(s)");

  // Only allow initiating from user's store unless SUPER_ADMIN
  if (user.role !== "SUPER_ADMIN" && user.storeId !== parsed.fromStoreId) {
    throw new Error("You can only initiate transfers from your own store");
  }

  // Validate each item: batch exists, belongs to source store, has enough remaining
  for (const item of parsed.items) {
    const batch = await prisma.drugBatch.findUnique({ where: { id: item.batchId } });
    if (!batch || batch.storeId !== parsed.fromStoreId) {
      throw new Error(`Batch ${item.batchId} does not belong to source store`);
    }
    if (batch.remaining < item.quantity) {
      throw new Error(`Insufficient remaining stock for batch ${batch.batchNumber}`);
    }
  }

  return prisma.transfer.create({
    data: {
      fromStoreId: parsed.fromStoreId,
      toStoreId: parsed.toStoreId,
      notes: parsed.notes,
      initiatedById: user.id,
      status: "PENDING",
      items: {
        create: parsed.items.map(i => ({
          batchId: i.batchId,
          quantity: i.quantity,
        })),
      },
    },
    include: { items: true },
  });
}

export async function cancelTransfer(transferId: string, userId: string, userRole: string) {
  const transfer = await prisma.transfer.findUnique({ where: { id: transferId } });
  if (!transfer) throw new Error("Transfer not found");
  if (transfer.initiatedById !== userId && userRole !== "SUPER_ADMIN") {
    throw new Error("Not authorized");
  }
  if (transfer.status !== "PENDING") {
    throw new Error("Only pending transfers can be cancelled");
  }
  return prisma.transfer.update({ where: { id: transferId }, data: { status: "CANCELLED" } });
}

export async function approveTransfer(transferId: string, approver: SessionUser) {
  const transfer = await prisma.transfer.findUnique({
    where: { id: transferId },
    include: { items: true },
  });
  if (!transfer) throw new Error("Transfer not found");
  if (transfer.status !== "PENDING") throw new Error("Transfer is not pending");

  // Authorization: store manager can approve transfers to their own store, SUPER_ADMIN all
  if (approver.role === "STORE_MANAGER") {
    if (approver.storeId !== transfer.toStoreId) {
      throw new Error("You can only approve transfers to your own store");
    }
  } else if (approver.role !== "SUPER_ADMIN") {
    throw new Error("Not authorized");
  }

  // Perform inventory movement in a transaction
  await prisma.$transaction(async (tx) => {
    for (const item of transfer.items) {
      // Deduct from source batch
      const sourceBatch = await tx.drugBatch.update({
        where: { id: item.batchId },
        data: { remaining: { decrement: item.quantity } },
      });

      // Find existing batch in destination store (same drug + batch number)
      const existingDest = await tx.drugBatch.findFirst({
        where: {
          storeId: transfer.toStoreId,
          drugId: sourceBatch.drugId,
          batchNumber: sourceBatch.batchNumber,
        },
      });

      if (existingDest) {
        await tx.drugBatch.update({
          where: { id: existingDest.id },
          data: { remaining: { increment: item.quantity }, quantity: { increment: item.quantity } },
        });
      } else {
        await tx.drugBatch.create({
          data: {
            drugId: sourceBatch.drugId,
            batchNumber: sourceBatch.batchNumber,
            expiryDate: sourceBatch.expiryDate,
            quantity: item.quantity,
            remaining: item.quantity,
            costPrice: sourceBatch.costPrice,
            storeId: transfer.toStoreId,
          },
        });
      }
    }

    await tx.transfer.update({
      where: { id: transferId },
      data: { status: "APPROVED", approvedById: approver.id },
    });
  });

  return getTransferById(transferId);
}

export async function generateCsv(transferId: string) {
  const transfer = await getTransferById(transferId);
  if (!transfer) throw new Error("Transfer not found");

  const rows = transfer.items.map(item => ({
    // Drug details (for pharmacy inventory import)
    drugName: item.batch.drug.name,
    genericName: item.batch.drug.genericName || "",
    category: item.batch.drug.category?.name || "",
    brand: item.batch.drug.brand || "",
    dosage: item.batch.drug.dosage,
    unit: item.batch.drug.unit,
    price: Number(item.batch.drug.price),
    costPrice: Number(item.batch.drug.costPrice),
    barcode: item.batch.drug.barcode || "",
    // Batch info
    batchNumber: item.batch.batchNumber,
    expiryDate: item.batch.expiryDate.toISOString().split("T")[0],
    quantityTransferred: item.quantity,
    // Transfer info
    fromStore: transfer.fromStore.name,
    toStore: transfer.toStore.name,
    transferStatus: transfer.status,
    date: transfer.createdAt.toISOString().split("T")[0],
  }));

  return stringify(rows, {
    header: true,
    columns: [
      "drugName", "genericName", "category","brand", "dosage", "unit",
      "price", "costPrice", "barcode", "batchNumber", "expiryDate",
      "quantityTransferred", "fromStore", "toStore", "transferStatus", "date"
    ],
  });
}