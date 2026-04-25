import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export type SessionUser = {
  id: string;
  email?: string;
  name?: string;
  role: string;
  storeId?: string | null;
};

export async function getSession() {
  return await auth();
}

export async function requireRole(allowedRoles: string[]) {
  const session = await auth();
  if (!session?.user || !allowedRoles.includes(session.user.role)) {
    throw new Response("Unauthorized", { status: 401 });
  }
  return session.user as SessionUser;
}