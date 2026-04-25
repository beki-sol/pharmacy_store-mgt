import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import {
  getStoreById,
  updateStore,
  deleteStore,
} from "@/lib/services/storeService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const { id } = await params;
  const store = await getStoreById(id);
  if (!store) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(store);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN"]);
  const { id } = await params;
  try {
    const body = await req.json();
    const store = await updateStore(id, body);
    return NextResponse.json(store);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN"]);
  const { id } = await params;
  try {
    await deleteStore(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}