import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { updateBatch, deleteBatch } from "@/lib/services/batchService";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);

  const { id } = await params;            // ✅ Next.js 16 requires await
  const body = await req.json();

  try {
    const updated = await updateBatch(id, body);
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
    await deleteBatch(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}