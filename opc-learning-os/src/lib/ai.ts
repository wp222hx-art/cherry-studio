import OpenAI from 'openai';
import fs from 'fs';
import yaml from 'js-yaml';
import os from 'os';
import path from 'path';
import { getDb } from './db';

/**
 * Unified AI client.
 * Multi-provider abstraction: reads provider configs from DB (admin-managed)
 * and falls back to env vars / ~/.genspark_llm.yaml.
 */

export type ChatMessage = { role: 'system' | 'user' | 'assistant'; content: string };

export interface AIRunOptions {
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
  purpose?: string;
  user_id?: number;
}

let _cachedClient: OpenAI | null = null;
let _cachedKey: string | null = null;

function loadFallbackConfig(): { api_key?: string; base_url?: string } {
  try {
    const p = path.join(os.homedir(), '.genspark_llm.yaml');
    if (fs.existsSync(p)) {
      const cfg: any = yaml.load(fs.readFileSync(p, 'utf8'));
      return { api_key: cfg?.openai?.api_key, base_url: cfg?.openai?.base_url };
    }
  } catch {}
  return {};
}

export interface ResolvedProvider {
  apiKey: string;
  baseURL: string;
  defaultModel: string;
  provider: string;
}

export function resolveProvider(): ResolvedProvider {
  // 1) Admin-managed AI config
  try {
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM ai_configs WHERE is_active = 1 ORDER BY id DESC LIMIT 1')
      .get() as any;
    if (row && row.api_key) {
      return {
        apiKey: row.api_key,
        baseURL: row.base_url || 'https://api.openai.com/v1',
        defaultModel: row.default_model || 'gpt-5-mini',
        provider: row.provider || 'openai'
      };
    }
  } catch {}
  // 2) Env vars
  const fb = loadFallbackConfig();
  return {
    apiKey: process.env.OPENAI_API_KEY || fb.api_key || '',
    baseURL: process.env.OPENAI_BASE_URL || fb.base_url || 'https://api.openai.com/v1',
    defaultModel: process.env.OPENAI_DEFAULT_MODEL || 'gpt-5-mini',
    provider: 'openai'
  };
}

export function getAIClient(): { client: OpenAI; defaultModel: string } {
  const resolved = resolveProvider();
  const cacheKey = `${resolved.apiKey}|${resolved.baseURL}`;
  if (_cachedClient && _cachedKey === cacheKey) {
    return { client: _cachedClient, defaultModel: resolved.defaultModel };
  }
  _cachedClient = new OpenAI({
    apiKey: resolved.apiKey || 'sk-noop',
    baseURL: resolved.baseURL
  });
  _cachedKey = cacheKey;
  return { client: _cachedClient, defaultModel: resolved.defaultModel };
}

export async function chat(messages: ChatMessage[], opts: AIRunOptions = {}) {
  const { client, defaultModel } = getAIClient();
  const model = opts.model || defaultModel;
  const t0 = Date.now();
  const params: any = { model, messages };
  // gpt-5* models reject custom temperature/max_tokens
  if (!/^gpt-5/i.test(model)) {
    if (opts.temperature !== undefined) params.temperature = opts.temperature;
    if (opts.max_tokens) params.max_tokens = opts.max_tokens;
  }
  const completion = await client.chat.completions.create(params);
  const text = completion.choices?.[0]?.message?.content || '';
  try {
    const db = getDb();
    db.prepare(
      'INSERT INTO ai_logs (user_id, purpose, model, prompt_tokens, completion_tokens, payload, response) VALUES (?,?,?,?,?,?,?)'
    ).run(
      opts.user_id || null,
      opts.purpose || 'chat',
      model,
      completion.usage?.prompt_tokens || 0,
      completion.usage?.completion_tokens || 0,
      JSON.stringify(messages).slice(0, 4000),
      text.slice(0, 8000)
    );
  } catch {}
  return { text, raw: completion, elapsed_ms: Date.now() - t0 };
}

export async function chatStream(
  messages: ChatMessage[],
  opts: AIRunOptions = {}
): Promise<AsyncIterable<string>> {
  const { client, defaultModel } = getAIClient();
  const model = opts.model || defaultModel;
  const params: any = { model, messages, stream: true };
  if (!/^gpt-5/i.test(model)) {
    if (opts.temperature !== undefined) params.temperature = opts.temperature;
    if (opts.max_tokens) params.max_tokens = opts.max_tokens;
  }
  const stream = await client.chat.completions.create(params);
  async function* iter() {
    for await (const chunk of stream as any) {
      const c = chunk?.choices?.[0]?.delta?.content;
      if (c) yield c as string;
    }
  }
  return iter();
}

/** Generate a structured JSON object via the LLM. */
export async function generateJSON<T = any>(
  systemPrompt: string,
  userPrompt: string,
  opts: AIRunOptions = {}
): Promise<T> {
  const sys =
    systemPrompt +
    '\n\n严格要求：只输出一个完整且可被 JSON.parse 解析的 JSON 对象，不要包含 ```json 代码块、注释或解释性文字。';
  const { text } = await chat(
    [
      { role: 'system', content: sys },
      { role: 'user', content: userPrompt }
    ],
    { ...opts, purpose: opts.purpose || 'gen_json' }
  );
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(json)?/i, '').replace(/```$/, '').trim();
  const start = cleaned.indexOf('{');
  const startA = cleaned.indexOf('[');
  let s = start;
  if (startA >= 0 && (start < 0 || startA < start)) s = startA;
  if (s > 0) cleaned = cleaned.slice(s);
  try {
    return JSON.parse(cleaned) as T;
  } catch (e) {
    throw new Error('AI did not return valid JSON: ' + cleaned.slice(0, 200));
  }
}
