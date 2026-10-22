import { currentUser } from "@/lib/auth";
import { fetchHF } from "@/lib/network";
import { rateLimit } from "@/lib/api-keys";
export async function GET(req: Request) {
  const u = await currentUser();
  if (!u) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rate = await rateLimit("hf:" + u.id);
  if (!rate.allowed)
    return Response.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: rate.headers },
    );
  try {
    const result = await fetchHF(new URL(req.url).searchParams.get("id") || "");
    return Response.json(result, {
      status: result.metadata.fetched ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Invalid model ID" }, { status: 400 });
  }
}
