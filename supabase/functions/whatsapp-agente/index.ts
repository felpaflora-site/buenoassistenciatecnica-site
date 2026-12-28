// Agente de atendimento no WhatsApp: recebe os avisos da Meta e responde com Claude ou Gemini.
import { createClient } from '@supabase/supabase-js';
import config from './config.json' with { type: 'json' };
import { comClaude, comGemini } from './ia.ts';
import { atender, destino, lerAviso, lerEntregas, type Fala, type Portas, type Produto } from './nucleo.ts';

declare const EdgeRuntime: { waitUntil(p: Promise<unknown>): void };
const env = (n: string) => Deno.env.get(n) ?? '';
const semSessao = { auth: { persistSession: false, autoRefreshToken: false } };
const banco = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), semSessao);
// A vitrine é lida como visitante: o preço de atacado nem chega aqui.
const vitrine = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), semSessao);
const certo = <T>(r: { data: T; error: { message: string } | null }): T => { if (r.error) throw new Error(`banco: ${r.error.message}`); return r.data; };

const portas: Portas = {
  async registrar(id, contato, autor, texto) {
    const linhas = certo(await banco.from('wa_mensagens').upsert({ id, contato, autor, texto }, { onConflict: 'id', ignoreDuplicates: true }).select('id'));
    return (linhas?.length ?? 0) > 0;
  },
  async ultimaDoCliente(contato) {
    return certo(await banco.from('wa_mensagens').select('id').eq('contato', contato).eq('autor', 'cliente').order('seq', { ascending: false }).limit(1))?.[0]?.id ?? null;
  },
  async historico(contato, limite) {
    const desde = new Date(Date.now() - 24 * 3600_000).toISOString();
    return ((certo(await banco.from('wa_mensagens').select('autor, texto').eq('contato', contato).gte('criado_em', desde).order('seq', { ascending: false }).limit(limite)) ?? []) as Fala[]).reverse();
  },
  async respostas(contato) { return certo(await banco.rpc('wa_respostas', { p_contato: contato }).single()) as { hoje: number; mes: number }; },
  async pausado(contato) {
    const ate = certo(await banco.from('wa_pausas').select('ate').eq('contato', contato).maybeSingle())?.ate;
    return !!ate && new Date(ate) > new Date();
  },
  async pausar(contato, horas, motivo) { certo(await banco.from('wa_pausas').upsert({ contato, motivo, ate: new Date(Date.now() + horas * 3600_000).toISOString() })); },
  async informacoes() { return certo(await banco.from('wa_config').select('ligado, texto').single()) as { ligado: boolean; texto: string }; },
  async produtos() { return (certo(await vitrine.from('produtos').select('nome, info, preco_venda, em_estoque').eq('em_estoque', true).order('nome').limit(300)) ?? []) as Produto[]; },
  perguntarIA(sistema, falas) {
    if (env('ANTHROPIC_API_KEY')) return comClaude(env('ANTHROPIC_API_KEY'), sistema, falas);
    if (env('GEMINI_API_KEY')) return comGemini(env('GEMINI_API_KEY'), sistema, falas);
    return Promise.reject(new Error('falta a chave da IA'));
  },
  async enviar(contato, texto) {
    const r = await fetch(`https://graph.facebook.com/${config.graph}/${env('WHATSAPP_NUMERO_ID')}/messages`, {
      method: 'POST', signal: AbortSignal.timeout(15_000),
      headers: { authorization: `Bearer ${env('WHATSAPP_TOKEN')}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', ...destino(contato), type: 'text', text: { body: texto } }),
    });
    const j = await r.json().catch(() => null);
    if (!r.ok) throw new Error(`whatsapp ${r.status} ${j?.error?.code ?? ''}`);
    return j.messages[0].id;
  },
  esperar: ms => new Promise(r => setTimeout(r, ms)),
};

async function assinaturaCerta(corpo: Uint8Array<ArrayBuffer>, cabecalho: string | null): Promise<boolean> {
  const segredo = env('WHATSAPP_APP_SECRET'), h = /^sha256=([0-9a-f]{64})$/.exec(cabecalho ?? '')?.[1];
  if (!segredo || !h) return false;
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(segredo), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  return crypto.subtle.verify('HMAC', chave, Uint8Array.from(h.match(/../g)!, x => parseInt(x, 16)), corpo);
}

Deno.serve(async q => {
  if (q.method === 'GET') {
    const p = new URL(q.url).searchParams, token = env('WHATSAPP_VERIFY_TOKEN');
    const ok = token && p.get('hub.mode') === 'subscribe' && p.get('hub.verify_token') === token;
    return ok ? new Response(p.get('hub.challenge') ?? '') : new Response('Não autorizado', { status: 403 });
  }
  if (q.method !== 'POST') return new Response(null, { status: 405 });
  const bruto = new Uint8Array(await q.arrayBuffer());
  if (!(await assinaturaCerta(bruto, q.headers.get('x-hub-signature-256')))) return new Response('Não autorizado', { status: 401 });
  let corpo: unknown;
  try { corpo = JSON.parse(new TextDecoder().decode(bruto)); } catch { return new Response(null, { status: 400 }); }
  for (const s of lerEntregas(corpo)) console.log('entrega', s);
  // A Meta quer resposta rápida; o atendimento continua depois dela. O registro leva só o resultado, sem dado do cliente.
  EdgeRuntime.waitUntil(Promise.all(lerAviso(corpo, env('WHATSAPP_NUMERO_ID')).map(e =>
    atender(e, portas, config).then(r => console.log('atendimento', r), x => console.error('atendimento', x instanceof Error ? x.message : 'erro')))));
  return new Response('ok');
});
