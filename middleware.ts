import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

const AUTH_SECRET = process.env.NEXTAUTH_SECRET || "your_secure_nextauth_secret_sqr400";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const isAuth = !!token;
    const isAuthPage = req.nextUrl.pathname.startsWith("/login");

    // Security Headers
    const response = NextResponse.next();
    response.headers.set("X-Frame-Options", "DENY");
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    // CSP: Allow scripts, styles, and external QR code providers
    response.headers.set("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://quickchart.io https://api.qrserver.com;");

    const isPublicDocPage =
      req.nextUrl.pathname.startsWith("/doc") ||
      req.nextUrl.pathname.endsWith("/qr") ||
      (/^\/[a-zA-Z0-9_-]+(\/qr)?$/.test(req.nextUrl.pathname) &&
        !["/admin", "/login", "/favicon.ico"].includes(req.nextUrl.pathname));

    if (isAuthPage) {
      if (isAuth) {
        return NextResponse.redirect(new URL("/", req.url));
      }
      return response;
    }

    if (!isAuth && !isPublicDocPage) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (req.nextUrl.pathname.startsWith("/admin") && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return response;
  },
  {
    secret: AUTH_SECRET,
    callbacks: {
      authorized: ({ token }) => true, // We handle redirection inside the middleware function
    },
  }
);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|logos|images|.*\\.(?:png|jpg|jpeg|gif|svg|webp)$|favicon.ico).*)"],
};
