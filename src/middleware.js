import { NextResponse } from "next/server";

function readCountry(request) {
  try {
    const code = globalThis.Netlify?.context?.geo?.country?.code;
    if (code) return code.toUpperCase();
  } catch {
    // Netlify global only exists on their edge/runtime
  }

  // Prefer platform-set headers only. Do not trust client-spoofable x-country / cf-ipcountry.
  const fromHeader =
    request.headers.get("x-nf-country") ||
    request.headers.get("x-vercel-ip-country") ||
    "";

  return fromHeader ? fromHeader.toUpperCase() : "";
}

/** Basic auth for /ops (any username, password = OPS_PASSWORD). Hidden when unset. */
function guardOps(request) {
  const password = process.env.OPS_PASSWORD?.trim();
  if (!password) return new Response("Not found", { status: 404 });

  const header = request.headers.get("authorization") || "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      const supplied = decoded.slice(decoded.indexOf(":") + 1);
      if (supplied === password) return null;
    } catch {
      // fall through to challenge
    }
  }

  return new Response("Authentication required", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="RT ops", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export function middleware(request) {
  if (request.nextUrl.pathname.startsWith("/ops")) {
    return guardOps(request) || NextResponse.next();
  }

  const country = readCountry(request);
  const headers = new Headers(request.headers);

  if (country) {
    headers.set("x-rt-visitor-country", country);
  }

  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/api/chat", "/api/chatbot", "/ops", "/ops/:path*"],
};
