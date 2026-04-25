// app/api/transfers/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { getTransferById } from "@/lib/services/transferService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);

  const { id } = await params; // ✅ unwrap the promise
  const transfer = await getTransferById(id);

  if (!transfer) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json(transfer);
}