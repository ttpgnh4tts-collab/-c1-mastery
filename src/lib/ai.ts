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
  const response = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      task: input.task,
      message: input.message,
      context: input.context || '',
    }),
    signal: input.signal,
  });
  const payload = await response.json().catch(() => ({})) as { answer?: string; error?: string };
  if (!response.ok || !payload.answer) {
    throw new Error(payload.error || 'تعذر الاتصال بالمساعد الذكي.');
  }
  return payload.answer;
}
