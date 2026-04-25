import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { getSuppliers, createSupplier } from "@/lib/services/supplierService";

export async function GET(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const suppliers = await getSuppliers();
  return NextResponse.json(suppliers);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  try {
    const body = await req.json();
    const supplier = await createSupplier(body);
    return NextResponse.json(supplier, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}