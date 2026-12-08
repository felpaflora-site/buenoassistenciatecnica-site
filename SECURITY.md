# Segurança

Encontrou uma falha de segurança no site da Bueno Assistência Técnica?

- **Não abra uma issue pública.** Use o botão **"Report a vulnerability"** na aba *Security* deste repositório
  ou escreva para **bueno.assistencia2@gmail.com**.
- Conte o que encontrou, como reproduzir e o impacto. Respondemos em até 5 dias úteis.
- Dados pessoais envolvidos em um incidente são tratados conforme a LGPD e a Resolução CD/ANPD nº 15/2024
  (comunicação à ANPD e aos titulares em até 3 dias úteis quando houver risco relevante).

## O que já está protegido

| Camada | Proteção |
|---|---|
| Navegador | CSP sem scripts inline, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (em `vercel.json`) |
| Banco (Supabase) | RLS em todas as tabelas; visitantes só leem produtos ativos (sem valor de atacado) e só registram interesse; limite de envios anti-spam; funções privilegiadas em esquema privado com `search_path` fixo |
| Fotos (Storage) | Só o administrador envia/altera; apenas JPEG/PNG/WebP até 5 MB |
| Painel | Login do Supabase Auth com verificação em duas etapas (TOTP) e `noindex` |
| Repositório | Varredura de segredos com bloqueio de push, Dependabot e CodeQL |
| Privacidade | Aviso de cookies (LGPD/ANPD) — estatísticas e anúncios só após o aceite |
| Pagamentos | O site não recebe dados de cartão: a venda é fechada pelo WhatsApp |
