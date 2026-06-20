// ── Domain enums (mirror DB) ────────────────────────────────────────────────
export type EnglishLevel = "beginner" | "elementary" | "intermediate" | "advanced";
export type LearningGoal = "travel" | "business" | "exam" | "daily" | "moving" | "fun";
export type ScenarioCategory = "daily_life" | "business" | "social";

// ── DB rows ─────────────────────────────────────────────────────────────────
export interface Profile {
  id: string;
  email: string | null;
  name: string | null;
  avatar_url: string | null;
  level: EnglishLevel;
  goal: LearningGoal | null;
  xp: number;
  streak: number;
  longest_streak: number;
  last_active_date: string | null;
  total_minutes: number;
  onboarded: boolean;
  created_at: string;
}

export interface Scenario {
  id: string;
  slug: string;
  title: string;
  title_ja: string | null;
  category: ScenarioCategory;
  difficulty: EnglishLevel;
  description: string | null;
  emoji: string;
  duration_min: number;
  system_prompt: string | null;
  sort_order: number;
  created_at: string;
}

export interface VocabItem {
  word: string;
  meaning: string;
}
export interface Correction {
  original: string;
  corrected: string;
  note: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  scenario_id: string | null;
  transcript: ChatMessage[];
  score: number | null;
  fluency_score: number | null;
  pronunciation_score: number | null;
  grammar_score: number | null;
  vocabulary: VocabItem[];
  corrections: Correction[];
  feedback: string | null;
  xp_earned: number;
  duration_sec: number;
  created_at: string;
}

// ── Chat ────────────────────────────────────────────────────────────────────
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  translation?: string;
}

// ── AI summary payload ──────────────────────────────────────────────────────
export interface SessionSummary {
  overall: number;
  fluency: number;
  pronunciation: number;
  grammar: number;
  vocabulary: VocabItem[];
  corrections: Correction[];
  feedback: string;
}
