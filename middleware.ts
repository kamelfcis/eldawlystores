import { NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-doly-path", request.nextUrl.pathname);
  const nextRequest = new NextRequest(request, { headers: requestHeaders });
  const response = await updateSession(nextRequest);
  if (response instanceof NextResponse) {
    response.headers.set("x-doly-path", request.nextUrl.pathname);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
