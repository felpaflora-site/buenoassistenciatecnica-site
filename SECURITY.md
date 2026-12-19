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
| Banco (Supabase) | RLS em todas as tabelas; visitantes só leem produtos ativos (sem valor de atacado) e só registram interesse; ninguém lê contatos de clientes nem altera dados pela internet; limite de envios anti-spam; funções privilegiadas em esquema privado com `search_path` fixo |
| Fotos (Storage) | Leitura pública; envio e alteração só pelo servidor; apenas JPEG/PNG/WebP até 5 MB |
| Administração | Não há painel no site nem contas de login (cadastro bloqueado no banco): as alterações são feitas direto no banco |
| Abuso | Hora dos registros sempre a do banco; limite de contatos por pessoa (código do IP com sal diário, apagado em 2 dias) e por telefone; 1 clique por pessoa por produto por dia |
| Operação | Monitor de hora em hora (GitHub Actions), cópia semanal criptografada do banco, teste das rotas `api/` em todo PR |
| Repositório | Varredura de segredos com bloqueio de push, Dependabot e CodeQL |
| Privacidade | Aviso de cookies (LGPD/ANPD) — estatísticas e anúncios só após o aceite, "Aceitar" e "Rejeitar" com o mesmo destaque, cookies do Google/Meta apagados ao revogar e nova pergunta a cada 12 meses |
| Guarda de dados | Tarefa diária no banco apaga contatos com mais de 6 meses e cliques com mais de 12 meses; cada contato guarda data, hora e versão do texto de autorização |
| Pagamentos | O site não recebe dados de cartão: a venda é fechada pelo WhatsApp |
