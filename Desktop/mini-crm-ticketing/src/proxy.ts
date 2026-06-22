import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "./lib/auth";

export default async function proxy(request: NextRequest) {
  const user = getSessionUser(request);
  const isLoginPage = request.nextUrl.pathname.startsWith("/login");

  // If user is not logged in and attempts to access CRM pages, redirect to /login
  if (!user && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // If user is logged in and attempts to access the /login page, redirect to Dashboard
  if (user && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - rls_policies_secure.sql
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.svg$|.*\\.sql$).*)",
  ],
};
