import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

function withNoIndex(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const method = request.method.toUpperCase();

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const authenticated = await verifySessionToken(token);

  // Protect admin pages and always mark noindex
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") {
      if (authenticated) {
        return withNoIndex(NextResponse.redirect(new URL("/admin", request.url)));
      }
      return withNoIndex(NextResponse.next());
    }

    if (!authenticated) {
      return withNoIndex(NextResponse.redirect(new URL("/admin/login", request.url)));
    }
    return withNoIndex(NextResponse.next());
  }

  // Protect upload endpoint
  if (pathname.startsWith("/api/upload") && !pathname.startsWith("/api/uploads/")) {
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }
    return NextResponse.next();
  }

  // Protect content write methods
  if (pathname.startsWith("/api/content") && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    if (!authenticated) {
      return NextResponse.json({ error: "Yetkisiz erişim" }, { status: 401 });
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/content/:path*", "/api/upload"],
};
