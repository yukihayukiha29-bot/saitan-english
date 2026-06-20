"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSpeechInput, useSpeech } from "@/lib/useSpeech";
import type { ChatMessage, EnglishLevel, Scenario, SessionSummary } from "@/lib/types";
import { saveConversation } from "@/app/conversation/[slug]/actions";

const KICKOFF = "Let's begin. Please greet me and start the roleplay with a short opening line.";

export function ConversationClient({
  scenario,
  level,
  name,
}: {
  scenario: Scenario;
  level: EnglishLevel;
  name: string;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [ending, setEnding] = useState(false);
  const [showTranslation, setShowTranslation] = useState<Record<number, boolean>>({});
  const startedAt = useRef<number>(Date.now());
  const scrollRef = useRef<HTMLDivElement>(null);
  const { speak } = useSpeech();

  const send = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || thinking) return;
      const next: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
      setMessages(next);
      setDraft("");
      setThinking(true);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode: "reply",
            scenario: { title: scenario.title, system_prompt: scenario.system_prompt },
            level,
            name,
            messages: [{ role: "user", content: KICKOFF }, ...next],
          }),
        });
        const data = await res.json();
        const reply = data.reply ?? "Sorry, could you say that again?";
        setMessages((m) => [...m, { role: "assistant", content: reply }]);
        speak(reply);
      } catch {
        setMessages((m) => [...m, { role: "assistant", content: "Hmm, I had trouble responding. Let's keep going!" }]);
      } finally {
        setThinking(false);
      }
    },
    [messages, thinking, scenario, level, name, speak]
  );

  const { listening, interim, supported, start, stop } = useSpeechInput((finalText) => send(finalText));

  // Opening message from the tutor.
  useEffect(() => {
    (async () => {
      setThinking(true);
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode: "reply",
            scenario: { title: scenario.title, system_prompt: scenario.system_prompt },
            level,
            name,
            messages: [{ role: "user", content: KICKOFF }],
          }),
        });
        const data = await res.json();
        const reply = data.reply ?? `Hi ${name}! Let's practice ${scenario.title}.`;
        setMessages([{ role: "assistant", content: reply }]);
        speak(reply);
      } finally {
        setThinking(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autoscroll.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  async function toggleTranslation(index: number) {
    setShowTranslation((s) => ({ ...s, [index]: !s[index] }));
    const msg = messages[index];
    if (!msg || msg.translation) return;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode: "translate", text: msg.content }),
      });
      const data = await res.json();
      setMessages((m) => m.map((mm, i) => (i === index ? { ...mm, translation: data.translation } : mm)));
    } catch {
      /* ignore */
    }
  }

  async function endConversation() {
    const userTurns = messages.filter((m) => m.role === "user").length;
    if (userTurns === 0) {
      router.push("/scenarios");
      return;
    }
    setEnding(true);
    let summary: SessionSummary;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mode: "summary", scenario: { title: scenario.title }, level, messages }),
      });
      summary = await res.json();
    } catch {
      summary = {
        overall: 70, fluency: 70, pronunciation: 70, grammar: 70,
        vocabulary: [], corrections: [], feedback: "Nice work today!",
      };
    }
    const durationSec = Math.round((Date.now() - startedAt.current) / 1000);
    const saved = await saveConversation({
      scenarioId: scenario.id,
      transcript: messages,
      summary,
      durationSec,
    });
    if ("id" in saved) router.push(`/summary/${saved.id}`);
    else {
      setEnding(false);
      alert("Could not save the conversation. Please try again.");
    }
  }

  return (
    <div className="flex h-dvh flex-col bg-white">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <button onClick={() => router.back()} className="text-muted" aria-label="Back">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-lg">{scenario.emoji}</span>
            <h1 className="font-display font-extrabold leading-tight text-ink">{scenario.title}</h1>
          </div>
          <p className="text-xs text-muted">{listening ? "Listening…" : thinking ? "Tutor is typing…" : "Tap the mic and speak"}</p>
        </div>
        <button
          onClick={endConversation}
          className="chip bg-rose-50 text-rose-600 active:scale-95"
        >
          End
        </button>
      </header>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-5 no-scrollbar">
        {messages.map((m, i) => (
          <Bubble
            key={i}
            message={m}
            showTranslation={!!showTranslation[i]}
            onReplay={() => speak(m.content)}
            onTranslate={() => toggleTranslation(i)}
          />
        ))}

        {thinking && <TypingBubble />}
        {listening && interim && (
          <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-brand/60 px-4 py-2.5 text-sm font-semibold text-white">
            {interim}…
          </div>
        )}
      </div>

      {/* Composer */}
      <div className="border-t border-line px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3">
        <div className="flex items-end gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(draft)}
            placeholder={supported ? "Type or tap the mic…" : "Type your reply…"}
            className="h-12 flex-1 rounded-2xl border-2 border-line bg-white px-4 text-[15px] font-medium text-ink outline-none focus:border-brand"
          />
          {draft.trim() ? (
            <button
              onClick={() => send(draft)}
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand text-white shadow-btn active:translate-y-[3px] active:shadow-none"
              aria-label="Send"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="m3 11 18-8-8 18-2-7-8-3Z" /></svg>
            </button>
          ) : (
            <button
              onClick={listening ? stop : start}
              disabled={!supported}
              className={cn(
                "relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-btn transition-colors active:translate-y-[3px] active:shadow-none disabled:opacity-40",
                listening ? "bg-flame" : "bg-brand"
              )}
              aria-label={listening ? "Stop" : "Speak"}
            >
              {listening && <span className="absolute inset-0 animate-pulse-ring rounded-2xl bg-flame" />}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v5a3 3 0 0 0 3 3Z" />
                <path d="M19 11a7 7 0 0 1-14 0M12 18v3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          )}
        </div>
        {!supported && (
          <p className="mt-2 text-center text-xs text-muted">
            Voice input needs Chrome or Safari. You can still type your replies.
          </p>
        )}
      </div>

      {/* Ending overlay */}
      {ending && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-white/90 backdrop-blur">
          <div className="text-center">
            <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-line border-t-brand" />
            <p className="mt-4 font-display font-extrabold text-ink">Scoring your conversation…</p>
            <p className="text-sm text-muted">Counting your XP 🎉</p>
          </div>
        </div>
      )}
    </div>
  );
}

function Bubble({
  message,
  showTranslation,
  onReplay,
  onTranslate,
}: {
  message: ChatMessage;
  showTranslation: boolean;
  onReplay: () => void;
  onTranslate: () => void;
}) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex flex-col gap-1", isUser ? "items-end" : "items-start")}>
      <div
        className={cn(
          "max-w-[82%] rounded-2xl px-4 py-2.5 text-[15px] font-medium leading-relaxed",
          isUser ? "rounded-tr-md bg-brand text-white" : "rounded-tl-md bg-surface text-ink"
        )}
      >
        {message.content}
      </div>

      {!isUser && (
        <div className="flex items-center gap-3 pl-1">
          <button onClick={onReplay} className="flex items-center gap-1 text-xs font-bold text-muted hover:text-brand-700">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M11 5 6 9H3v6h3l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8 8 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            Replay
          </button>
          <button onClick={onTranslate} className="flex items-center gap-1 text-xs font-bold text-muted hover:text-brand-700">
            <span className="font-jp">あ</span>
            {showTranslation ? "Hide" : "日本語"}
          </button>
        </div>
      )}

      {!isUser && showTranslation && (
        <div className="max-w-[82%] rounded-xl bg-brand-50 px-3 py-2 font-jp text-sm text-brand-800">
          {message.translation ?? "翻訳中…"}
        </div>
      )}
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-surface px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 animate-bounce rounded-full bg-muted/50"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
