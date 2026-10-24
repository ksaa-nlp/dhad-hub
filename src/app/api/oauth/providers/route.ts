import { oauthAvailability } from "@/lib/oauth-config";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Booleans only (replaces Auth.js /api/auth/providers, which now returns 404).
export function GET() {
  return Response.json(oauthAvailability(), {
    headers: { "Cache-Control": "no-store" },
  });
}
