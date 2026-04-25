import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth-helpers";
import { deleteUser } from "@/lib/services/userService";

// Optional: GET single user (if needed later)
// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   await requireRole(["SUPER_ADMIN"]);
//   const { id } = await params;
//   const user = await prisma.user.findUnique({ where: { id } }); // you'd need to import prisma
//   if (!user) return NextResponse.json({ error: "Not found" }, { status: 404 });
//   return NextResponse.json(user);
// }

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await requireRole(["SUPER_ADMIN"]);
  const { id } = await params;
  try {
    await deleteUser(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}