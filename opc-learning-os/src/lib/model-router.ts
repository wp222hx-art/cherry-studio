/**
 * Model Router — maps catalogue model ids to a runnable backend.
 *
 * The OPC Experience Center exposes ~40 SOTA models from many vendors.
 * Sandbox-licensed providers (OPENAI_BASE_URL = genspark llm proxy) only
 * accept the gpt-5* family for chat completions, plus image/video/audio
 * generation tools surfaced separately.
 *
 * This router translates a catalogue id into:
 *   - kind: 'chat' (OpenAI-compatible LLM) | 'image' | 'video' | 'audio'
 *   - target: the api_model_id we should actually invoke
 *   - proxied: true if the requested vendor is mapped to an equivalent model
 */

import { getDb } from './db';

export type RunKind = 'chat' | 'image' | 'video' | 'audio';

export interface RoutedModel {
  kind: RunKind;
  target: string;       // OpenAI-compatible model id for chat; tool model id otherwise
  proxied: boolean;     // true when we substitute a different real model
  realName: string;     // friendly name shown in UI
}

const SUPPORTED_OPENAI = new Set([
  'gpt-5',
  'gpt-5.1',
  'gpt-5.2',
  'gpt-5.3',
  'gpt-5-mini',
  'gpt-5-nano',
  'gpt-5-codex',
  'gpt-5.2-codex',
  'gpt-5.3-codex'
]);

export function routeModel(catalogId: string): RoutedModel {
  const db = getDb();
  const row = db
    .prepare('SELECT id, name, category, api_model_id FROM llm_models WHERE id = ?')
    .get(catalogId) as any;

  if (!row) {
    return { kind: 'chat', target: 'gpt-5.2', proxied: true, realName: 'GPT-5.2 (默认)' };
  }

  const apiId: string = row.api_model_id || 'gpt-5.2';

  if (apiId.startsWith('image:')) {
    return { kind: 'image', target: apiId.slice(6), proxied: false, realName: row.name };
  }
  if (apiId.startsWith('video:')) {
    return { kind: 'video', target: apiId.slice(6), proxied: false, realName: row.name };
  }
  if (apiId.startsWith('audio:')) {
    return { kind: 'audio', target: apiId.slice(6), proxied: false, realName: row.name };
  }

  if (SUPPORTED_OPENAI.has(apiId)) {
    return { kind: 'chat', target: apiId, proxied: false, realName: row.name };
  }

  // Unknown id — fall back to gpt-5.2 and label as proxied
  return { kind: 'chat', target: 'gpt-5.2', proxied: true, realName: row.name };
}

export function listSupportedChatTargets(): string[] {
  return Array.from(SUPPORTED_OPENAI);
}
