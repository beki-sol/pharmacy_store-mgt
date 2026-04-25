// middleware.ts
export { auth as middleware } from "@/lib/auth";

export const config = {
  // Match every path EXCEPT:
  // - login page
  // - static files, images, Next.js internals
  // - API routes (they are already protected by requireRole)
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|login).*)",
  ],
};