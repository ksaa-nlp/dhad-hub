import { authenticateKey, rateLimit } from "@/lib/api-keys";
import { skillNames, skillProvider, NotConfigured, Skill } from "@/lib/skills";
import { currentUser } from "@/lib/auth";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ skill: string }> },
) {
  const { skill } = await params;
  if (!skillNames.includes(skill as Skill))
    return Response.json({ error: "Unknown skill" }, { status: 404 });
  const key = await authenticateKey(req.headers.get("authorization"));
  const origin = req.headers.get("origin");
  if (!key && origin && origin !== new URL(req.url).origin)
    return Response.json({ error: "Origin not allowed" }, { status: 403 });
  const user =
    key?.user ||
    (req.headers.has("authorization") ? null : await currentUser());
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rate = await rateLimit(user.id);
  if (!rate.allowed)
    return Response.json(
      { error: "Rate limit exceeded" },
      { status: 429, headers: rate.headers },
    );
  let body: { text?: unknown; direction?: string };
  try {
    body = await req.json();
    if (!body || typeof body !== "object") throw new Error();
  } catch {
    return Response.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: rate.headers },
    );
  }
  try {
    if (
      typeof body.text !== "string" ||
      !body.text.trim() ||
      body.text.length > 12000
    )
      return Response.json(
        { error: "Text required, maximum 12000 characters" },
        { status: 400 },
      );
    const output = await skillProvider().run(
      skill as Skill,
      body.text,
      body.direction,
    );
    return Response.json({ output }, { headers: rate.headers });
  } catch (e) {
    return Response.json(
      {
        error:
          e instanceof NotConfigured
            ? "الخدمة غير مفعّلة بعد: يحتاج المشرف إضافة مفتاح / Service not configured"
            : "Provider unavailable",
      },
      { status: e instanceof NotConfigured ? 503 : 502, headers: rate.headers },
    );
  }
}
