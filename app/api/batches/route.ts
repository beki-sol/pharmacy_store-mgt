import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { getBatches, createBatch } from "@/lib/services/batchService";

export async function GET(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);

  const url = new URL(req.url);
  const storeId = url.searchParams.get("storeId") || undefined;
  const drugId = url.searchParams.get("drugId") || undefined;

  const batches = await getBatches({ storeId, drugId });
  return NextResponse.json(batches);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);

  const body = await req.json();
  try {
    const batch = await createBatch(body);
    return NextResponse.json(batch, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}