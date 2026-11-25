export const skillNames = [
  "summarize",
  "translate",
  "ner",
  "sentiment",
] as const;
export type Skill = (typeof skillNames)[number];
export interface SkillProvider {
  run(skill: Skill, text: string, direction?: string): Promise<unknown>;
}
export class NotConfigured extends Error {}
export class HFInferenceProvider implements SkillProvider {
  async run(skill: Skill, text: string, direction = "ar-en") {
    const defaults = {
      summarize: "csebuetnlp/mT5_multilingual_XLSum",
      translate:
        direction === "en-ar"
          ? "Helsinki-NLP/opus-mt-en-ar"
          : "Helsinki-NLP/opus-mt-ar-en",
      ner: "CAMeL-Lab/bert-base-arabic-camelbert-msa-ner",
      sentiment: "CAMeL-Lab/bert-base-arabic-camelbert-da-sentiment",
    };
    const model =
      process.env[`HF_MODEL_${skill.toUpperCase()}`] || defaults[skill];
    const r = await fetch(
      `https://router.huggingface.co/hf-inference/models/${model}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text }),
        signal: AbortSignal.timeout(45000),
      },
    );
    if (!r.ok) throw new Error("Provider unavailable");
    return r.json();
  }
}
export class OpenAICompatibleProvider implements SkillProvider {
  async run(skill: Skill, text: string, direction = "ar-en") {
    const tasks = {
      summarize: "Summarize this Arabic text in Arabic.",
      translate: `Translate this text ${direction === "en-ar" ? "from English into Arabic" : "from Arabic into English"}.`,
      ner: "Extract named entities from this Arabic text. Return JSON.",
      sentiment:
        "Classify the sentiment of this Arabic text. Explain briefly in Arabic.",
    };
    const r = await fetch(
      `${(process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "")}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL,
          messages: [
            { role: "system", content: tasks[skill] },
            { role: "user", content: text },
          ],
        }),
        signal: AbortSignal.timeout(45000),
      },
    );
    if (!r.ok) throw new Error("Provider unavailable");
    return (await r.json()).choices[0].message.content;
  }
}
export function skillProvider(): SkillProvider {
  if (
    process.env.SKILLS_PROVIDER === "openai" &&
    process.env.OPENAI_API_KEY &&
    process.env.OPENAI_MODEL
  )
    return new OpenAICompatibleProvider();
  if (process.env.SKILLS_PROVIDER !== "openai" && process.env.HF_TOKEN)
    return new HFInferenceProvider();
  throw new NotConfigured();
}
