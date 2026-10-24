import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("access")?.value;
  const { pathname } = req.nextUrl;

  const isDashboardDemo = pathname === "/dashboard-demo";
  const isDashboard =
    pathname.startsWith("/dashboard") && !isDashboardDemo;
  const isLogin = pathname === "/login";
  const isRoot = pathname === "/";

  if (token) {
    if ((isLogin || isRoot || isDashboardDemo) && !isDashboard) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  if (isDashboard) {
    return NextResponse.redirect(new URL("/dashboard-demo", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard/:path*", "/dashboard-demo"],
};