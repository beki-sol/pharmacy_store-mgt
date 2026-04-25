// proxy.ts
import { auth } from "@/lib/auth";

// Named export "proxy" (Next.js 16 requirement)
export async function proxy(request: Request) {
  const session = await auth();
  const url = new URL(request.url);

  // If the user is not logged in, redirect to /login
  if (!session && url.pathname !== "/login") {
    return Response.redirect(new URL("/login", request.url));
  }

  // Otherwise let the request continue
  return null; // or return Response.next()
}

// Optional: restrict which paths the proxy runs on
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|login).*)",
  ],
};