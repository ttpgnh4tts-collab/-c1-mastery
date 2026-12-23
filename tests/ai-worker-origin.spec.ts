import { test, expect } from '@playwright/test';
import worker from '../worker/index';

const env = {
  GEMINI_API_KEY: 'test-key-not-used',
  ASSETS: {
    fetch: async () => new Response('asset'),
  },
};

async function postWithOrigin(origin: string) {
  const request = new Request('https://b421e1be-c1-mastery.ebram-a.workers.dev/api/ai', {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ task: 'unsupported-test-task', message: 'test' }),
  });

  return worker.fetch(request, env);
}

test('AI gateway accepts the application’s trusted Cloudflare preview origin', async () => {
  const response = await postWithOrigin('https://b421e1be-c1-mastery.ebram-a.workers.dev');
  // The request passes the Origin gate and reaches task validation.
  expect(response.status).toBe(400);
  const payload = await response.json();
  expect(payload).toMatchObject({ error: 'نوع المساعدة غير مدعوم.' });
});

test('AI gateway accepts the actual Cloudflare branch-preview hostname', async () => {
  const response = await postWithOrigin('https://ttpgnh4tts-collab-patch-2-c1-mastery.ebram-a.workers.dev');
  // Cloudflare names this preview from the Git branch slug, not an eight-character hash.
  expect(response.status).toBe(400);
  const payload = await response.json();
  expect(payload).toMatchObject({ error: 'نوع المساعدة غير مدعوم.' });
});

test('AI gateway continues to reject unrelated origins', async () => {
  const response = await postWithOrigin('https://untrusted-example.invalid');
  expect(response.status).toBe(403);
  const payload = await response.json();
  expect(payload).toMatchObject({ error: 'Origin not allowed.' });
});
