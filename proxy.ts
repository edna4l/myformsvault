import { type NextRequest, NextResponse } from "next/server";

import { isWorkspaceConfigured } from "@/lib/workspace-availability";
import { updateSession } from "@/utils/supabase/proxy";

export async function proxy(request: NextRequest) {
  // The exact public demo route is isolated from the real app and never reads user data.
  // All other routes continue through the existing session/authentication handling.
  if (request.nextUrl.pathname === "/demo" || request.nextUrl.pathname === "/demo/") {
    return NextResponse.next();
  }
  const pathname = request.nextUrl.pathname;
  const isProtected = pathname.startsWith("/dashboard") || pathname.startsWith("/developers");
  if (isProtected && !isWorkspaceConfigured()) {
    // Missing private configuration must not turn off authentication.
    if (request.method !== "GET" && request.method !== "HEAD") {
      return NextResponse.json({ error: "Private workspace unavailable in this environment." }, { status: 503 });
    }
    const login = request.nextUrl.clone();
    login.pathname = "/auth/login";
    login.search = "";
    return NextResponse.redirect(login);
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
