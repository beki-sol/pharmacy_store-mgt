import { z } from "zod";

export const transferItemSchema = z.object({
  batchId: z.string().min(1, "Batch is required"),
  quantity: z.number().int().positive("Quantity must be a positive integer"),
});

export const createTransferSchema = z.object({
  fromStoreId: z.string().min(1, "Source store is required"),
  toStoreId: z.string().min(1, "Destination store is required"),
  items: z.array(transferItemSchema).min(1, "At least one item is required"),
  notes: z.string().optional(),
}).refine(
  (data) => data.fromStoreId !== data.toStoreId,
  { message: "Source and destination stores must be different", path: ["toStoreId"] }
);