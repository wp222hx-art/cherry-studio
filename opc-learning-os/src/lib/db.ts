import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = path.join(DATA_DIR, 'opc.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  initSchema(_db);
  return _db;
}

function initSchema(db: Database.Database) {
  db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT,
    avatar TEXT,
    role TEXT NOT NULL DEFAULT 'member', -- admin | staff | member
    member_level TEXT DEFAULT 'trial',   -- trial | standard | senior | incubation
    department TEXT,
    position TEXT,
    phone TEXT,
    status TEXT DEFAULT 'active',
    streak_days INTEGER DEFAULT 0,
    last_active_date TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tracks (
    id TEXT PRIMARY KEY,            -- t1..t8 / core
    code TEXT,
    name TEXT NOT NULL,
    emoji TEXT,
    description TEXT,
    industries TEXT,
    revenue_formula TEXT,
    sort_order INTEGER DEFAULT 0,
    is_core INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,           -- C01, T8-1-1, etc.
    track_id TEXT,
    stage INTEGER DEFAULT 0,       -- 0=core, 1..4 = track stages
    title TEXT NOT NULL,
    subtitle TEXT,
    duration_min INTEGER DEFAULT 30,
    summary TEXT,
    cover_emoji TEXT,
    sort_order INTEGER DEFAULT 0,
    blocks_json TEXT,              -- JSON array of content blocks
    quiz_json TEXT,                -- JSON quiz
    homework_json TEXT,            -- JSON homework
    auto_generated INTEGER DEFAULT 0,
    status TEXT DEFAULT 'published',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(track_id) REFERENCES tracks(id)
  );

  CREATE TABLE IF NOT EXISTS prompts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id TEXT,
    category TEXT,                  -- service | content | sales | analysis | marketing
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    tags TEXT,
    use_count INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS agents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    name TEXT NOT NULL,
    track_id TEXT,
    type TEXT,                       -- service | sales | content | analysis | recommend
    system_prompt TEXT,
    knowledge_ids TEXT,              -- JSON array
    temperature REAL DEFAULT 0.7,
    status TEXT DEFAULT 'draft',     -- draft | running
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS knowledge_docs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_id TEXT,
    title TEXT NOT NULL,
    type TEXT DEFAULT 'doc',         -- doc | faq | spec | sop
    tags TEXT,
    content TEXT,
    source TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS user_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id TEXT NOT NULL,
    completed INTEGER DEFAULT 0,
    progress_pct INTEGER DEFAULT 0,
    last_block INTEGER DEFAULT 0,
    notes TEXT,
    completed_at TEXT,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id),
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT,
    description TEXT,
    condition_json TEXT
  );

  CREATE TABLE IF NOT EXISTS user_achievements (
    user_id INTEGER NOT NULL,
    achievement_id TEXT NOT NULL,
    unlocked_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY(user_id, achievement_id)
  );

  CREATE TABLE IF NOT EXISTS ai_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    provider TEXT,                  -- openai | anthropic | google | custom
    base_url TEXT,
    api_key TEXT,
    default_model TEXT,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS llm_models (
    id TEXT PRIMARY KEY,             -- e.g. gpt-5.1 / claude-4.5-sonnet
    name TEXT NOT NULL,
    vendor TEXT,                     -- OpenAI / Anthropic / Google / DeepSeek / ...
    category TEXT,                   -- chat | reasoning | code | multimodal | image | video | audio | embedding | chinese | opensource
    flagship INTEGER DEFAULT 0,      -- 1 if vendor flagship
    free_tier INTEGER DEFAULT 1,     -- 1 if free to try here
    context_k INTEGER,               -- context window in K tokens
    modalities TEXT,                 -- JSON array: ["text","image","audio","video"]
    strengths TEXT,                  -- JSON array of strength tags
    use_cases TEXT,                  -- JSON array
    pricing TEXT,                    -- short pricing label
    release_date TEXT,
    api_endpoint TEXT,               -- override base_url (optional)
    api_model_id TEXT,               -- the actual provider model id used in api call
    description TEXT,                -- short Chinese description
    docs_url TEXT,
    icon TEXT,                       -- emoji
    sort_order INTEGER DEFAULT 100,
    status TEXT DEFAULT 'active',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS model_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    model_id TEXT,
    prompt TEXT,
    output TEXT,
    elapsed_ms INTEGER,
    prompt_tokens INTEGER,
    completion_tokens INTEGER,
    rating INTEGER,                  -- 1..5 user rating
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS ai_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    purpose TEXT,
    model TEXT,
    prompt_tokens INTEGER,
    completion_tokens INTEGER,
    payload TEXT,
    response TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS timeline (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    type TEXT,                     -- complete | start | quiz | deploy
    course_id TEXT,
    track_id TEXT,
    detail TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
  `);
}

export type DB = ReturnType<typeof getDb>;
