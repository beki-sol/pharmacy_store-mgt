import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import {
  createDrug,
  getDrugsPaginated,
} from "@/lib/services/drugService";

export async function GET(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);

  const url = req.nextUrl;
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "10");
  const search = url.searchParams.get("search") || undefined;
  const categoryId = url.searchParams.get("categoryId") || undefined;
  const supplierId = url.searchParams.get("supplierId") || undefined;
  const isActiveParam = url.searchParams.get("isActive");
  const expiredOnly = url.searchParams.get("expiredOnly") === "true";

  const isActive =
    isActiveParam === "true" ? true : isActiveParam === "false" ? false : undefined;

  const result = await getDrugsPaginated({
    page,
    limit,
    search,
    categoryId,
    supplierId,
    isActive,
    expiredOnly,
  });

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  try {
    const body = await req.json();
    const drug = await createDrug(body);
    return NextResponse.json(drug, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}