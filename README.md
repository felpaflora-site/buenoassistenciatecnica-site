# Bueno Assistência Técnica — site e vitrine

Site da **Bueno Assistência Técnica** (Goiânia - GO): vitrine de celulares, tablets, notebooks, caixas de som e
smartwatches, com pedidos pelo WhatsApp.

🌐 **https://buenoassistenciatecnica.com.br** · hospedado na **Vercel** · produtos no **Supabase**

## Estrutura

```
├── modelo.html              Modelo da vitrine (o servidor gera a inicial, departamentos, assistência, dúvidas, privacidade e termos)
├── api/                     Vercel Functions (páginas geradas no servidor)
│   ├── produto.js           /produto/<nome>-<id>  — página de cada produto
│   ├── pagina.js            /, /celulares, /celulares/xiaomi, /notebooks…, /assistencia, /duvidas, /privacidade, /termos
│   ├── produtos.js          /api/produtos — lista da vitrine com cache (2 min)
│   ├── ofertas.js           /api/ofertas — ofertas do dia com cache (2 min)
│   ├── sitemap.js           /sitemap.xml sempre atualizado
│   └── _comum.js            leitura do banco e utilidades
├── js/
│   ├── catalogo.js          regras compartilhadas (departamentos, marcas, versões, endereços)
│   ├── vitrine.js           busca, filtros, cartões e formulário da vitrine
│   ├── pagina-produto.js    cliques e "voltar aos resultados" na página de produto
│   ├── min/                 versões compactadas que o navegador baixa (geradas — não editar à mão)
│   └── rastreamento.js      aviso de cookies (LGPD) + Google Tag Manager + Meta Pixel
├── css/
│   ├── estilos-fonte.css    entrada do Tailwind
│   └── estilos.css          CSS compilado (gerado — não editar à mão)
├── imagens/
│   ├── marca/               logo, ícones e favicon nas cores da marca
│   └── produtos/            fotos WebP (até 800 px); 260/ e 400/ = cópias menores para o celular
├── fontes/                 fonte Inter (só letras latinas), hospedada no site
├── testes/                 api.test.js — rotas do servidor com banco simulado (roda em todo PR)
├── scripts/                versao.mjs (?v= dos CSS/JS) e fotos-menores.mjs (cópias de 260 e 400 px), minificar.mjs (gera js/min/)
├── supabase/migrations/     histórico do banco (tabelas, permissões, gatilhos)
├── supabase/functions/      atendente de WhatsApp com IA (desligado; liga em `wa_config.ligado`)
├── .github/                 Dependabot, CodeQL, verificações dos PRs, monitor de hora em hora e backup semanal do banco
├── .well-known/security.txt contato para relatos de segurança
├── vercel.json              rotas e cabeçalhos de segurança (CSP, HSTS…)
├── robots.txt · favicon.ico · google…html (verificação do Search Console)
├── SECURITY.md              como relatar falhas e o que está protegido
└── CLAUDE.md                instruções do projeto para o Claude
```

## Como alterar

1. Crie um branch e edite os arquivos.
2. Se mexer em classes do Tailwind (HTML ou JS) ou em qualquer arquivo de `css/` e `js/`, rode `npm install` (uma vez) e `npm run css` (atualiza também `js/min/` e os `?v=`; só JS: `npm run versao`). Foto nova: `npm install --no-save sharp && npm run fotos`.
3. Não coloque JavaScript dentro do HTML (`<script>…</script>` ou `onclick=`): a política de segurança bloqueia. Use os arquivos em `js/`.
4. Abra um Pull Request — as verificações rodam sozinhas — e publique com o merge em `main` (a Vercel atualiza o site).

## Preços

O banco calcula o preço de venda sozinho a partir do valor de atacado: **+R$ 200** celular/tablet/notebook,
**+R$ 150** caixa de som, **+R$ 100** smartwatch, **+R$ 80** celular de teclado (não aparece na vitrine).
Produtos sem preço aparecem como "Consultar disponibilidade" (botão "Consultar", que abre o WhatsApp) e vão para o fim de cada departamento (decisão do dono em 30/12/2026).
