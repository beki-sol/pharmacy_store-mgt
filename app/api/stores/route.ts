import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import {
  getStoresPaginated,
  createStore,
} from "@/lib/services/storeService";

export async function GET(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);

  const url = req.nextUrl;
  const page = parseInt(url.searchParams.get("page") || "1");
  const limit = parseInt(url.searchParams.get("limit") || "10");
  const search = url.searchParams.get("search") || undefined;

  const result = await getStoresPaginated({ page, limit, search });
  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN"]);
  try {
    const body = await req.json();
    const store = await createStore(body);
    return NextResponse.json(store, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}