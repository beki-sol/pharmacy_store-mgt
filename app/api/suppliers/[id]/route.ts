import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import {
  getSupplierById,
  updateSupplier,
  deleteSupplier,
} from "@/lib/services/supplierService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const { id } = await params;
  const supplier = await getSupplierById(id);
  if (!supplier) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(supplier);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await updateSupplier(id, body);
    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  const { id } = await params;
  try {
    await deleteSupplier(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}