import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function POST(req: NextRequest) {
  try {
    const { model, messages, userApiKey } = await req.json();

    // 사용자 설정 키 우선, 없으면 서버 환경변수 사용
    const apiKey = userApiKey || process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API Key가 설정되지 않았습니다. 설정 패널에서 입력하거나 서버에 OPENROUTER_API_KEY를 설정하세요.' },
        { status: 401 }
      );
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
        'HTTP-Referer': req.headers.get('origin') ?? '',
        'X-Title': 'Study Note Organizer',
      },
      body: JSON.stringify({ model, messages, stream: false }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      return NextResponse.json(
        { error: errorBody, status: response.status },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
