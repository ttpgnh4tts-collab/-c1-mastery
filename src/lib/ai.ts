export type AiTask =
  | 'tutor'
  | 'explain-sentence'
  | 'vocabulary'
  | 'writing-feedback'
  | 'quiz-feedback'
  | 'study-plan';

export async function askAi(input: {
  task: AiTask;
  message: string;
  context?: string;
  signal?: AbortSignal;
}): Promise<string> {
  const env = (import.meta as ImportMeta & { env?: { VITE_AI_API_URL?: string } }).env;
  const configuredBase = env?.VITE_AI_API_URL?.trim().replace(/\/+$/, '');
  const endpoint = configuredBase ? `${configuredBase}/api/ai` : '/api/ai';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      task: input.task,
      message: input.message,
      context: input.context || '',
    }),
    signal: input.signal,
  });

  const payload = await response.json().catch(() => ({})) as {
    answer?: string;
    error?: string;
  };
  if (!response.ok || !payload.answer) {
    throw new Error(payload.error || 'تعذر الاتصال بالمساعد الذكي.');
  }
  return payload.answer;
}
