import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { getUsers, createUser } from "@/lib/services/userService";

export async function GET() {
  await requireRole(["SUPER_ADMIN"]);
  const users = await getUsers();
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  await requireRole(["SUPER_ADMIN"]);
  try {
    const body = await req.json();
    const user = await createUser(body);
    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}