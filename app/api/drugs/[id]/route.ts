import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { updateDrug, deleteDrug } from "@/lib/services/drugService";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const { id } = await params;

  const drug = await prisma.drug.findUnique({
    where: { id },
    include: {
      category: true,
      supplier: true,
      batches: {
        include: { store: true },
        orderBy: { expiryDate: "asc" },
      },
    },
  });

  if (!drug) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(drug);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  const { id } = await params;
  try {
    const body = await req.json();
    const updated = await updateDrug(id, body);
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
  await deleteDrug(id);
  return NextResponse.json({ success: true });
}