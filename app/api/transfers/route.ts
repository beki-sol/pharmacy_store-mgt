import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { getTransfers, createTransfer } from "@/lib/services/transferService";
import { TransferStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const url = new URL(req.url);
  const storeId = url.searchParams.get("storeId") || undefined;

  // Safely convert the status string to the TransferStatus enum
  const statusParam = url.searchParams.get("status");
  const status = statusParam &&
    Object.values(TransferStatus).includes(statusParam as TransferStatus)
      ? (statusParam as TransferStatus)
      : undefined;

  const transfers = await getTransfers({ storeId, status });
  return NextResponse.json(transfers);
}

export async function POST(req: NextRequest) {
  const user = await requireRole(["PHARMACIST", "STORE_MANAGER", "SUPER_ADMIN"]);
  const body = await req.json();
  try {
    const transfer = await createTransfer(body, user);
    return NextResponse.json(transfer, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}