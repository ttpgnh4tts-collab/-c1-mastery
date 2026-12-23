import { test, expect } from '@playwright/test';
import aiWorker from '../worker/ai-api';

const env = {
  GEMINI_API_KEY: 'test-secret-never-returned',
  AI_RATE_LIMITER: { limit: async () => ({ success: true }) },
};
const origin = 'https://c1-mastery.ebram-a.workers.dev';

function request(body: unknown, requestOrigin = origin) {
  return new Request('https://c1-ai-api.ebram-a.workers.dev/api/ai', {
    method: 'POST',
    headers: { Origin: requestOrigin, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

test('standalone AI Worker exposes a non-sensitive health endpoint', async () => {
  const response = await aiWorker.fetch(
    new Request('https://c1-ai-api.ebram-a.workers.dev/health'),
    env,
  );
  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toEqual({ ok: true, service: 'c1-ai-api' });
});

test('standalone AI Worker rejects untrusted browser origins', async () => {
  const response = await aiWorker.fetch(request({ task: 'tutor', message: 'Hello' }, 'https://untrusted.invalid'), env);
  expect(response.status).toBe(403);
});

test('standalone AI Worker handles preflight only for a trusted origin', async () => {
  const response = await aiWorker.fetch(new Request('https://c1-ai-api.ebram-a.workers.dev/api/ai', {
    method: 'OPTIONS',
    headers: { Origin: origin },
  }), env);
  expect(response.status).toBe(204);
  expect(response.headers.get('Access-Control-Allow-Origin')).toBe(origin);
  expect(response.headers.get('Access-Control-Allow-Methods')).toBe('POST, OPTIONS');
});

test('standalone AI Worker enforces the Cloudflare rate-limit binding', async () => {
  const limitedEnv = {
    ...env,
    AI_RATE_LIMITER: { limit: async () => ({ success: false }) },
  };
  const response = await aiWorker.fetch(request({ task: 'tutor', message: 'Hello' }), limitedEnv);
  expect(response.status).toBe(429);
});

test('standalone AI Worker fails closed when the rate-limit binding errors', async () => {
  const unavailableEnv = {
    ...env,
    AI_RATE_LIMITER: { limit: async () => { throw new Error('binding unavailable'); } },
  };
  const response = await aiWorker.fetch(request({ task: 'tutor', message: 'Hello' }), unavailableEnv);
  expect(response.status).toBe(503);
  await expect(response.json()).resolves.toMatchObject({
    error: 'الخدمة غير متاحة مؤقتًا. حاول مرة أخرى لاحقًا.',
  });
});

test('standalone AI Worker sends the smoke-test-compatible Gemini payload and returns only the answer', async () => {
  const originalFetch = globalThis.fetch;
  let providerBody: Record<string, unknown> | undefined;
  let providerKey = '';

  globalThis.fetch = async (input, init) => {
    expect(String(input)).toContain('/v1beta/models/gemini-3.5-flash-lite:generateContent');
    const headers = new Headers(init?.headers);
    providerKey = headers.get('x-goog-api-key') || '';
    providerBody = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'Tutor answer' }] } }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  try {
    const response = await aiWorker.fetch(request({
      task: 'tutor',
      message: 'Explain the main thesis.',
      context: 'Article text',
    }), env);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({ answer: 'Tutor answer', model: 'gemini-3.5-flash-lite' });
    expect(providerKey).toBe(env.GEMINI_API_KEY);
    expect(providerBody).toMatchObject({
      contents: [{ parts: [{ text: expect.stringContaining('Article text') }] }],
      generationConfig: { maxOutputTokens: 1400 },
    });
    expect(JSON.stringify(providerBody)).not.toContain('test-secret-never-returned');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('standalone AI Worker does not expose provider diagnostics or learner text on Gemini errors', async () => {
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  let logText = '';

  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { status: 'INVALID_ARGUMENT', message: 'provider detail that must stay private' },
  }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  console.error = (...args: unknown[]) => { logText = JSON.stringify(args); };

  try {
    const response = await aiWorker.fetch(request({
      task: 'tutor',
      message: 'learner-private-question',
    }), env);
    expect(response.status).toBe(502);
    const payload = await response.json();
    expect(payload).toMatchObject({ code: 'INVALID_ARGUMENT' });
    expect(JSON.stringify(payload)).not.toContain('provider detail');
    expect(JSON.stringify(payload)).not.toContain('learner-private-question');
    expect(logText).toContain('INVALID_ARGUMENT');
    expect(logText).not.toContain('learner-private-question');
    expect(logText).not.toContain('provider detail');
    expect(logText).not.toContain(env.GEMINI_API_KEY);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
  }
});
