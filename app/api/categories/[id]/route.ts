import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { updateCategory, deleteCategory } from "@/lib/services/categoryService";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  const { id } = await params;
  try {
    const body = await req.json();
    const category = await updateCategory(id, body);
    return NextResponse.json(category);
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
  await deleteCategory(id);
  return NextResponse.json({ success: true });
}