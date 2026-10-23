import { handlers } from "@/lib/auth";
import { disabledOAuthPath } from "@/lib/oauth-config";
import type { NextRequest } from "next/server";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  return disabledOAuthPath(request.url)
    ? new Response(null, { status: 404 })
    : handlers.GET(request);
}
export async function POST(request: NextRequest) {
  return disabledOAuthPath(request.url)
    ? new Response(null, { status: 404 })
    : handlers.POST(request);
}
