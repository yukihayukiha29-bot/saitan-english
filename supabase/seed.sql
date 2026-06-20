-- ============================================================================
-- SAITAN English — scenario seed data
-- Run AFTER schema.sql. Safe to re-run (upsert on slug).
-- ============================================================================

insert into public.scenarios
  (slug, title, title_ja, category, difficulty, description, emoji, duration_min, system_prompt, sort_order)
values
  -- ── Daily Life ────────────────────────────────────────────────────────────
  ('self-introduction', 'Self Introduction', '自己紹介', 'daily_life', 'beginner',
   'Introduce yourself, talk about your hobbies and where you are from.', '👋', 4,
   'You are a friendly new acquaintance meeting the learner for the first time. Ask about their name, hometown, job, and hobbies. Keep replies short and warm.', 1),

  ('shopping', 'Shopping', '買い物', 'daily_life', 'beginner',
   'Ask about prices, sizes and colors, and pay at the register.', '🛍️', 5,
   'You are a helpful shop assistant in a clothing store. Help the learner find items, discuss sizes, colors and prices, and complete a purchase.', 2),

  ('restaurant', 'Restaurant', 'レストラン', 'daily_life', 'elementary',
   'Order food, ask about the menu, and request the check.', '🍽️', 5,
   'You are a waiter at a casual restaurant. Greet the learner, recommend dishes, take their order, and handle the bill politely.', 3),

  ('travel', 'Travel', '旅行', 'daily_life', 'elementary',
   'Ask for directions, book a hotel, and talk about plans.', '🧳', 6,
   'You are a local helping a traveler. Give directions, suggest places to visit, and chat about their travel plans.', 4),

  ('airport', 'Airport', '空港', 'daily_life', 'intermediate',
   'Check in, go through security, and handle boarding questions.', '✈️', 6,
   'You are airport staff (check-in agent, then gate agent). Help the learner check in luggage, find their gate, and board.', 5),

  -- ── Business ──────────────────────────────────────────────────────────────
  ('meeting', 'Meeting', '会議', 'business', 'intermediate',
   'Share updates, agree and disagree politely, and assign tasks.', '🧑‍💼', 7,
   'You are a colleague in a project status meeting. Exchange updates, ask clarifying questions, and agree on next steps.', 6),

  ('presentation', 'Presentation', 'プレゼン', 'business', 'advanced',
   'Present an idea and answer questions from the audience.', '📊', 8,
   'You are an audience member at the learner''s presentation. Listen, then ask thoughtful follow-up questions about their idea.', 7),

  ('interview', 'Job Interview', '面接', 'business', 'intermediate',
   'Answer common interview questions and talk about your strengths.', '🤝', 7,
   'You are a hiring manager conducting a job interview. Ask common interview questions and follow up on the learner''s answers.', 8),

  ('networking', 'Networking', '交流会', 'business', 'advanced',
   'Make connections at an event and exchange contacts.', '🪪', 6,
   'You are a professional at a networking event. Make small talk, find common ground, and exchange contact info.', 9),

  -- ── Social ────────────────────────────────────────────────────────────────
  ('making-friends', 'Making Friends', '友達作り', 'social', 'beginner',
   'Start a casual chat and find things in common.', '🫶', 4,
   'You are a friendly person at a meetup. Start a relaxed conversation and look for shared interests with the learner.', 10),

  ('dating', 'Dating', 'デート', 'social', 'intermediate',
   'Plan a date, share interests, and keep the conversation flowing.', '💛', 6,
   'You are on a first date with the learner. Keep it light, curious and kind. Ask about their interests and plans.', 11),

  ('small-talk', 'Small Talk', '雑談', 'social', 'elementary',
   'Chat about the weather, weekends, and everyday topics.', '☕', 4,
   'You are a friendly neighbor making small talk. Chat about the weather, weekend plans, and daily life.', 12)

on conflict (slug) do update set
  title = excluded.title,
  title_ja = excluded.title_ja,
  category = excluded.category,
  difficulty = excluded.difficulty,
  description = excluded.description,
  emoji = excluded.emoji,
  duration_min = excluded.duration_min,
  system_prompt = excluded.system_prompt,
  sort_order = excluded.sort_order;
