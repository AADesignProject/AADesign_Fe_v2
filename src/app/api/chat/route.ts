import Anthropic from '@anthropic-ai/sdk';

import { getSystemPrompt } from '@/features/chat/knowledge';
import { hasLocale } from '@/lib/i18n';

export const maxDuration = 60;

const maxMessages = 20;
const maxUserChars = 1000;
const maxAssistantChars = 4000;
const windowMs = 10 * 60 * 1000;
const requestsPerWindow = 20;

// shortcut: per-instance memory, so each serverless instance counts on its
// own; move to a shared store (Upstash, Vercel KV) if the endpoint is abused.
const hits = new Map<string, number[]>();

const isLimited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= requestsPerWindow) return true;
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return false;
};

type ChatMessage = { role: 'user' | 'assistant'; content: string };

// The body comes from the browser: accept only a short, well-formed
// conversation that starts and ends with the visitor.
const parseMessages = (value: unknown): ChatMessage[] | null => {
  if (!Array.isArray(value) || !value.length || value.length > maxMessages) {
    return null;
  }
  const messages = value.map((item) => {
    const { role, content } = (item ?? {}) as Record<string, unknown>;
    const limit = role === 'user' ? maxUserChars : maxAssistantChars;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof content !== 'string') return null;
    const text = content.trim();
    return text && text.length <= limit ? { role, content: text } : null;
  });
  if (messages.some((message) => !message)) return null;
  const valid = messages as ChatMessage[];
  return valid[0].role === 'user' && valid.at(-1)!.role === 'user'
    ? valid
    : null;
};

const json = (status: number, error: string) =>
  Response.json({ error }, { status });

export async function POST(request: Request) {
  // Only this site's pages may spend the API budget.
  const origin = URL.parse(request.headers.get('origin') ?? '');
  if (origin?.host !== request.headers.get('host')) {
    return json(403, 'forbidden');
  }

  const body = (await request.json().catch(() => null)) as {
    locale?: unknown;
    messages?: unknown;
  } | null;
  const locale = typeof body?.locale === 'string' ? body.locale : '';
  const messages = parseMessages(body?.messages);
  if (!hasLocale(locale) || !messages) return json(400, 'invalid');

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (isLimited(ip)) return json(429, 'rate_limited');

  if (!process.env.ANTHROPIC_API_KEY) return json(503, 'not_configured');

  const client = new Anthropic();
  const stream = client.beta.messages.stream(
    {
      model: 'claude-opus-5-5',
      max_tokens: 2048,
      output_config: { effort: 'low' },
      // On a safety decline the API retries on a fallback model itself.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [
        {
          type: 'text',
          text: getSystemPrompt(locale),
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages,
    },
    { signal: request.signal }
  );

  const encoder = new TextEncoder();
  const output = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            controller.enqueue(encoder.encode(event.delta.text));
          }
        }
        controller.close();
      } catch (error) {
        console.error('[chat]', error);
        controller.error(error);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(output, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
