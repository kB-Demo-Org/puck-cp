import { NextRequest, NextResponse } from "next/server";

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow access to /puck/api (needed for saving data)
  if (pathname.startsWith("/puck/api")) {
    return NextResponse.next();
  }

  // Block direct access to other /puck routes (should only be accessed via /edit rewrites)
  if (pathname.startsWith("/puck")) {
    return NextResponse.rewrite(new URL("/404", request.url));
  }

  // Rewrite /edit URLs to the Puck editor route
  if (pathname.endsWith("/edit")) {
    const puckPath = pathname.replace(/\/edit$/, "");
    return NextResponse.rewrite(new URL(`/puck${puckPath}`, request.url));
  }

  return NextResponse.next();
}
