import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { cancelTransfer } from "@/lib/services/transferService";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireRole(["PHARMACIST", "STORE_MANAGER", "SUPER_ADMIN"]);
  const { id } = await params;

  try {
    const result = await cancelTransfer(id, user.id, user.role);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}