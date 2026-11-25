import { NextResponse, type NextRequest } from "next/server";
export function proxy(request: NextRequest) {
  const h = new Headers(request.headers);
  h.set(
    "x-dhad-language",
    request.nextUrl.pathname.split("/")[1] === "en" ? "en" : "ar",
  );
  return NextResponse.next({ request: { headers: h } });
}
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
