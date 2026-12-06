import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const BOT_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|wget|python-requests|headlesschrome/i;

export function middleware(request: NextRequest) {
  const requestId =
    request.headers.get("x-request-id")?.trim() || crypto.randomUUID();

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("x-request-id", requestId);

  const botHint = request.headers.get("x-bot");
  const ua = request.headers.get("user-agent") ?? "";
  if (botHint || BOT_UA.test(ua)) {
    console.info(
      JSON.stringify({
        level: "info",
        msg: "bot-like request",
        requestId,
        path: request.nextUrl.pathname,
        botHint: botHint ?? undefined,
        ua: ua.slice(0, 120),
      })
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf|eot)$).*)",
  ],
};