import { type NextRequest, NextResponse } from "next/server";

import { updateSession } from "@/utils/supabase/proxy";

export async function proxy(request: NextRequest) {
  // The exact public demo route is isolated from the real app and never reads user data.
  // All other routes continue through the existing session/authentication handling.
  if (request.nextUrl.pathname === "/demo" || request.nextUrl.pathname === "/demo/") {
    return NextResponse.next();
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
