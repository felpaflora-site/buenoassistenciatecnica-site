import Anthropic from '@anthropic-ai/sdk';
import config from './config.json' with { type: 'json' };
import type { Fala } from './nucleo.ts';

export async function comClaude(chave: string, sistema: string, falas: Fala[]): Promise<string> {
  const m = await new Anthropic({ apiKey: chave, maxRetries: 1, timeout: 40_000 }).messages.create({
    model: config.claude, max_tokens: 2000, system: sistema, output_config: { effort: 'low' },
    messages: falas.map(f => ({ role: f.autor === 'cliente' ? 'user' as const : 'assistant' as const, content: f.texto })),
  });
  if (m.stop_reason !== 'end_turn') throw new Error(`claude parou: ${m.stop_reason}`);
  return m.content.flatMap(b => (b.type === 'text' ? [b.text] : [])).join('\n');
}

export async function comGemini(chave: string, sistema: string, falas: Fala[]): Promise<string> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${config.gemini}:generateContent`, {
    method: 'POST', signal: AbortSignal.timeout(40_000),
    headers: { 'content-type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: sistema }] },
      contents: falas.map(f => ({ role: f.autor === 'cliente' ? 'user' : 'model', parts: [{ text: f.texto }] })),
      generationConfig: { maxOutputTokens: 2000 },
    }),
  });
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  const c = (await r.json())?.candidates?.[0];
  if (c?.finishReason !== 'STOP') throw new Error(`gemini parou: ${c?.finishReason}`);
  return (c.content?.parts ?? []).filter((x: { thought?: boolean }) => !x.thought).map((x: { text?: string }) => x.text ?? '').join('');
}
