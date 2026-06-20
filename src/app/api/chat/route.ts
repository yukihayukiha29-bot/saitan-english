import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { ChatMessage, EnglishLevel, SessionSummary } from "@/lib/types";

export const runtime = "nodejs";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const API_KEY = process.env.ANTHROPIC_API_KEY;

const LEVEL_GUIDE: Record<EnglishLevel, string> = {
  beginner: "Use very simple words and short sentences (5-8 words). Speak slowly. Avoid idioms.",
  elementary: "Use simple, common vocabulary and short sentences. Introduce one new word occasionally.",
  intermediate: "Use natural everyday English at a comfortable pace. Some idioms are fine.",
  advanced: "Speak naturally and fluently, including idioms and nuance, like a native speaker.",
};

/** Low-level Anthropic call. Returns plain text. */
async function anthropic(system: string, messages: { role: "user" | "assistant"; content: string }[], maxTokens = 400) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": API_KEY!,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return (data.content ?? [])
    .filter((b: any) => b.type === "text")
    .map((b: any) => b.text)
    .join("\n")
    .trim();
}

export async function POST(req: Request) {
  // Require an authenticated session — this route spends tokens.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const mode: "reply" | "translate" | "summary" = body.mode ?? "reply";

  try {
    if (!API_KEY) return NextResponse.json(offlineFallback(mode, body));

    // ── REPLY: continue the roleplay ──────────────────────────────────────
    if (mode === "reply") {
      const { scenario, level, name, messages } = body as {
        scenario: { title: string; system_prompt?: string };
        level: EnglishLevel;
        name?: string;
        messages: ChatMessage[];
      };

      const system = [
        `You are a warm, encouraging English conversation tutor inside "SAITAN English", an app for Japanese learners.`,
        `Roleplay scenario: ${scenario.title}.`,
        scenario.system_prompt ?? "",
        `The learner's name is ${name || "the learner"} and their level is ${level}.`,
        LEVEL_GUIDE[level] ?? LEVEL_GUIDE.beginner,
        `Stay fully in character for the roleplay. Reply with ONE natural conversational turn — usually 1-2 sentences ending with a question to keep the conversation going.`,
        `Never break character to give grammar lessons; corrections come later in a summary. No emoji spam (at most one).`,
      ]
        .filter(Boolean)
        .join("\n");

      const reply = await anthropic(
        system,
        messages.map((m) => ({ role: m.role, content: m.content })),
        300
      );
      return NextResponse.json({ reply });
    }

    // ── TRANSLATE: English → Japanese ─────────────────────────────────────
    if (mode === "translate") {
      const { text } = body as { text: string };
      const translation = await anthropic(
        "Translate the user's English text into natural Japanese. Output ONLY the Japanese translation, nothing else.",
        [{ role: "user", content: text }],
        300
      );
      return NextResponse.json({ translation });
    }

    // ── SUMMARY: analyze the whole transcript ─────────────────────────────
    if (mode === "summary") {
      const { scenario, level, messages } = body as {
        scenario: { title: string };
        level: EnglishLevel;
        messages: ChatMessage[];
      };

      const transcript = messages
        .map((m) => `${m.role === "user" ? "Learner" : "Tutor"}: ${m.content}`)
        .join("\n");

      const system = `You are an English assessment engine for Japanese learners (level: ${level}).
Analyze the learner's turns in this "${scenario.title}" roleplay and return ONLY a JSON object (no markdown, no preamble) with this exact shape:
{
  "overall": <int 0-100>,
  "fluency": <int 0-100>,
  "pronunciation": <int 0-100>,
  "grammar": <int 0-100>,
  "vocabulary": [{"word": "<useful word/phrase the learner could use>", "meaning": "<short Japanese meaning>"}],
  "corrections": [{"original": "<learner sentence>", "corrected": "<improved version>", "note": "<short Japanese explanation>"}],
  "feedback": "<2-3 warm sentences of encouragement and one concrete tip, in English>"
}
Base pronunciation loosely on word choice/complexity since you only see text. Keep vocabulary to 3-5 items and corrections to 1-4 items. Be kind and encouraging.`;

      const raw = await anthropic(system, [{ role: "user", content: transcript }], 900);
      const json = extractJson(raw);
      const summary = normalizeSummary(json);
      return NextResponse.json(summary);
    }

    return NextResponse.json({ error: "Unknown mode" }, { status: 400 });
  } catch (err: any) {
    console.error("[/api/chat]", err?.message);
    // Fall back gracefully so the UI never hard-crashes.
    return NextResponse.json(offlineFallback(mode, body));
  }
}

// ── Helpers ────────────────────────────────────────────────────────────────

function extractJson(text: string): any {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start >= 0 && end > start) {
    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      /* fall through */
    }
  }
  return {};
}

function clampScore(n: any, fallback = 70): number {
  const v = Number(n);
  if (Number.isFinite(v)) return Math.max(0, Math.min(100, Math.round(v)));
  return fallback;
}

function normalizeSummary(j: any): SessionSummary {
  return {
    overall: clampScore(j.overall, 72),
    fluency: clampScore(j.fluency, 70),
    pronunciation: clampScore(j.pronunciation, 70),
    grammar: clampScore(j.grammar, 70),
    vocabulary: Array.isArray(j.vocabulary) ? j.vocabulary.slice(0, 6) : [],
    corrections: Array.isArray(j.corrections) ? j.corrections.slice(0, 5) : [],
    feedback: typeof j.feedback === "string" ? j.feedback : "Great effort! Keep practicing every day.",
  };
}

/** Used when ANTHROPIC_API_KEY is not set so the app stays demoable. */
function offlineFallback(mode: string, body: any) {
  if (mode === "reply") {
    const lines = [
      "That's interesting! Can you tell me more?",
      "Nice! And how do you feel about that?",
      "Got it. What would you like to do next?",
      "Good job! Why do you think so?",
    ];
    return { reply: lines[Math.floor(Math.random() * lines.length)], offline: true };
  }
  if (mode === "translate") {
    return { translation: "（翻訳にはAIキーの設定が必要です）", offline: true };
  }
  // summary
  const summary: SessionSummary & { offline: boolean } = {
    overall: 78,
    fluency: 75,
    pronunciation: 80,
    grammar: 74,
    vocabulary: [
      { word: "Could you...", meaning: "〜していただけますか（丁寧な依頼）" },
      { word: "I'd like to", meaning: "〜したいです" },
    ],
    corrections: [
      { original: "I go to there yesterday.", corrected: "I went there yesterday.", note: "過去形 + there（to不要）" },
    ],
    feedback: "Great session! Set ANTHROPIC_API_KEY to unlock real AI feedback. Keep showing up every day.",
    offline: true,
  };
  return summary;
}
