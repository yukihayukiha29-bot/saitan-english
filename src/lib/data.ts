import type { EnglishLevel, ScenarioCategory } from "./types";

export const LEVELS: {
  key: EnglishLevel;
  label: string;
  labelJa: string;
  badge: string;
  description: string;
  cefr: string;
  color: string;
}[] = [
  {
    key: "beginner",
    label: "Beginner",
    labelJa: "初級",
    badge: "A1",
    cefr: "CEFR A1",
    description: "Start from zero. Single words, set phrases, and lots of encouragement.",
    color: "#43C7BB",
  },
  {
    key: "elementary",
    label: "Elementary",
    labelJa: "初中級",
    badge: "A2",
    cefr: "CEFR A2",
    description: "Build short sentences and handle simple, everyday situations.",
    color: "#22A99D",
  },
  {
    key: "intermediate",
    label: "Intermediate",
    labelJa: "中級",
    badge: "B1",
    cefr: "CEFR B1",
    description: "Hold real conversations, explain opinions, and recover from mistakes.",
    color: "#178A80",
  },
  {
    key: "advanced",
    label: "Advanced",
    labelJa: "上級",
    badge: "B2+",
    cefr: "CEFR B2+",
    description: "Discuss nuanced topics fluently with natural pace and idioms.",
    color: "#0F6F68",
  },
];

export const CATEGORIES: {
  key: ScenarioCategory;
  label: string;
  labelJa: string;
  emoji: string;
  blurb: string;
}[] = [
  { key: "daily_life", label: "Daily Life", labelJa: "日常生活", emoji: "🌿", blurb: "The situations you meet every day." },
  { key: "business", label: "Business", labelJa: "ビジネス", emoji: "💼", blurb: "Speak with confidence at work." },
  { key: "social", label: "Social", labelJa: "ソーシャル", emoji: "✨", blurb: "Connect and make friends." },
];

export const LEVEL_LABEL: Record<EnglishLevel, string> = {
  beginner: "Beginner",
  elementary: "Elementary",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const LEVEL_BADGE: Record<EnglishLevel, string> = {
  beginner: "A1",
  elementary: "A2",
  intermediate: "B1",
  advanced: "B2+",
};

export const GOALS: { key: string; label: string; emoji: string }[] = [
  { key: "travel", label: "Travel abroad", emoji: "🧳" },
  { key: "business", label: "Work & business", emoji: "💼" },
  { key: "exam", label: "Pass an exam (TOEIC/IELTS)", emoji: "🎓" },
  { key: "daily", label: "Daily conversation", emoji: "💬" },
  { key: "moving", label: "Living overseas", emoji: "🌏" },
  { key: "fun", label: "Just for fun", emoji: "🎉" },
];
