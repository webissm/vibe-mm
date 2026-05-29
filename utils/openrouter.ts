const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

interface OpenRouterResponse {
  choices: { message: { content: string } }[];
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

export interface CallModelResult {
  content: string;
  latencyMs: number;
  tokenUsage?: { prompt: number; completion: number; total: number };
}

export async function callOpenRouterModel(
  modelId: string,
  prompt: string,
  apiKey: string
): Promise<CallModelResult> {
  const start = Date.now();

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : '',
      'X-Title': 'Study Note Organizer',
    },
    credentials: 'omit',
    body: JSON.stringify({
      model: modelId,
      messages: [{ role: 'user', content: prompt }],
      stream: false,
    }),
  });

  const latencyMs = Date.now() - start;

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    if (response.status === 401) {
      throw new Error('API Key가 올바르지 않습니다. 설정에서 확인하세요.');
    }
    if (response.status === 429) {
      throw new Error('요청이 너무 많습니다. 잠시 후 다시 시도하세요.');
    }
    if (response.status === 404 || errorBody.includes('deactivated')) {
      throw new Error('선택한 모델을 사용할 수 없습니다. 다른 모델을 선택하세요.');
    }
    throw new Error(`요청 실패 (${response.status}): ${errorBody.slice(0, 100)}`);
  }

  const data: OpenRouterResponse = await response.json();
  const content = data.choices?.[0]?.message?.content ?? '';

  if (!content) {
    throw new Error('모델에서 응답을 받지 못했습니다.');
  }

  const tokenUsage = data.usage
    ? {
        prompt: data.usage.prompt_tokens,
        completion: data.usage.completion_tokens,
        total: data.usage.total_tokens,
      }
    : undefined;

  return { content, latencyMs, tokenUsage };
}
