import { NextResponse, type NextRequest } from "next/server";

// Online demo: when DEMO_SITE_PASSWORD is set, every page and action asks for it first (the browser's sign-in box;
// any user name). DemoMart has one shared demo customer and an /admin page that ships and cancels orders, so it must not
// be open to anyone who finds the link. Unset (on this Mac): no password.

export function proxy(request: NextRequest) {
  const password = process.env.DEMO_SITE_PASSWORD;
  if (!password) return NextResponse.next();
  const header = request.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    const decoded = atob(header.slice(6));
    const given = decoded.slice(decoded.indexOf(":") + 1);
    if (given.length === password.length && timingSafeEqual(given, password)) return NextResponse.next();
  }
  return new NextResponse("DemoMart is a private demo. Enter the password you were given.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="DemoMart demo", charset="UTF-8"' },
  });
}

function timingSafeEqual(a: string, b: string) {
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
