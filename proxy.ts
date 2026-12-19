import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
     const { pathname } = request.nextUrl;

     // Allow public routes and Better Auth API endpoints
     if (
          pathname === "/" ||
          pathname === "/error" ||
          pathname.startsWith("/login") ||
          pathname.startsWith("/signup") ||
          pathname.startsWith("/api/auth")
     ) {
          return NextResponse.next();
     }

     const sessionCookie = getSessionCookie(request);
     if (!sessionCookie) {
          const url = request.nextUrl.clone();
          url.pathname = "/login";
          return NextResponse.redirect(url);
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
           */
          "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
     ],
};
