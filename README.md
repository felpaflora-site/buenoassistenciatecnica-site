# Bueno Assistência Técnica — site e vitrine

Site da **Bueno Assistência Técnica** (Goiânia - GO): vitrine de celulares, tablets, notebooks, caixas de som e
smartwatches novos e lacrados, com pedidos pelo WhatsApp.

🌐 **https://buenoassistenciatecnica.com.br** · hospedado na **Vercel** · produtos no **Supabase**

## Estrutura

```
├── index.html               Vitrine (página inicial e departamentos)
├── admin.html               Painel do administrador (login + verificação em duas etapas)
├── api/                     Vercel Functions (páginas geradas no servidor)
│   ├── produto.js           /produto/<nome>-<id>  — página de cada produto
│   ├── pagina.js            /celulares, /celulares/xiaomi, /notebooks…
│   ├── sitemap.js           /sitemap.xml sempre atualizado
│   └── _comum.js            leitura do banco e utilidades
├── js/
│   ├── catalogo.js          regras compartilhadas (departamentos, marcas, versões, endereços)
│   ├── vitrine.js           busca, filtros, cartões e formulário da vitrine
│   ├── pagina-produto.js    cliques e "voltar aos resultados" na página de produto
│   ├── admin.js             painel: produtos, fotos, interesses, verificação em duas etapas
│   ├── rastreamento.js      aviso de cookies (LGPD) + Google Tag Manager + Meta Pixel
│   └── vendor/              bibliotecas de terceiros servidas pelo próprio site
├── css/
│   ├── estilos-fonte.css    entrada do Tailwind
│   └── estilos.css          CSS compilado (gerado — não editar à mão)
├── imagens/
│   ├── marca/               logo, ícones e favicon nas cores da marca
│   └── produtos/            imagens ilustrativas de produtos sem foto oficial
├── supabase/migrations/     histórico do banco (tabelas, permissões, gatilhos)
├── .github/                 Dependabot, CodeQL e verificações automáticas dos PRs
├── .well-known/security.txt contato para relatos de segurança
├── vercel.json              rotas e cabeçalhos de segurança (CSP, HSTS…)
├── robots.txt · favicon.ico · google…html (verificação do Search Console)
├── SECURITY.md              como relatar falhas e o que está protegido
└── CLAUDE.md                instruções do projeto para o Claude
```

## Como alterar

1. Crie um branch e edite os arquivos.
2. Se mexer em classes do Tailwind (HTML ou JS), rode `npm install` (uma vez) e `npm run css`.
3. Não coloque JavaScript dentro do HTML (`<script>…</script>` ou `onclick=`): a política de segurança bloqueia. Use os arquivos em `js/`.
4. Abra um Pull Request — as verificações rodam sozinhas — e publique com o merge em `main` (a Vercel atualiza o site).

## Preços

O banco calcula o preço de venda sozinho a partir do valor de atacado: **+R$ 200** celular/tablet/notebook,
**+R$ 150** caixa de som, **+R$ 100** smartwatch, **+R$ 80** celular de teclado (não aparece na vitrine).
Produtos sem preço ficam como "Valor a confirmar" e vão para o fim de cada departamento.
