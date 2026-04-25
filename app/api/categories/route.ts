import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import {
  getCategories,
  createCategory,
} from "@/lib/services/categoryService";

export async function GET() {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER", "PHARMACIST"]);
  const categories = await getCategories();
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN", "STORE_MANAGER"]);
  try {
    const body = await req.json();
    const category = await createCategory(body);
    return NextResponse.json(category, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}