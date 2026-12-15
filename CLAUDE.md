# Site Bueno Assistência Técnica

- Site estático: `index.html` (vitrine). **Não há mais painel admin** (removido a pedido do dono em 15/12/2026): produtos, preços, fotos e consulta de interesses/contatos são feitos pelo Claude direto no Supabase. Produtos vêm do Supabase (projeto `qfsrexipmzuyoszusruf`); a lista dentro do `index.html` é só reserva.
- **Organização:** veja o `README.md` (pastas `js/`, `css/`, `imagens/`, `api/`, `supabase/`).
- **CSS compilado:** o visual usa classes do Tailwind, mas o site carrega o arquivo pronto `css/estilos.css`.
  Sempre que adicionar ou mudar classes no HTML ou em `js/`/`api/`, rode `npm install` (uma vez) e depois `npm run css`, e inclua o `css/estilos.css` atualizado no commit.
- **Sem JavaScript inline:** a CSP não aceita `<script>` com código nem `onclick=`/`onerror=` no HTML. Todo script fica em `js/` (vitrine.js, pagina-produto.js). O fallback de foto quebrada é feito por ouvinte de `error` + `Catalogo.imagemReserva()`.
- **Segurança:** ver `SECURITY.md`. Pela internet (chave pública) só dá para ler produtos ativos e registrar interesse; nenhuma conta logada altera dados. Tabela nova não recebe permissão pública automática: conceda só o necessário e ative RLS.
- **Fotos:** produtos sem foto oficial usam imagem ilustrativa em `imagens/produtos/` (marcada "Imagem ilustrativa").
- Regras de celular (mobile-first): alvos de toque com no mínimo 44 px (`min-h-[44px]`), campos de formulário com fonte de 16 px (`text-base`), rótulos visíveis nos campos, sem rolagem horizontal até 320 px, imagens com `width`/`height` e só as primeiras com carregamento imediato.
- Preço de venda = valor de atacado + R$ 200 (celular/tablet/notebook), + R$ 150 (caixa de som), + R$ 100 (smartwatch), + R$ 80 (celular de teclado — fora da vitrine). O banco calcula sozinho (`preco_venda`) e reordena a vitrine por preço.
- **Acessórios** (categoria `acessorios`, tipo `acessorio`): itens com `preco_fixo` (película R$ 20, cabo R$ 20, fonte R$ 35, kit cabo+fonte R$ 45, capinha 3D R$ 20, capinha de privacidade R$ 30) **nunca** mudam com listas de fornecedor. Acessório que vier em lista entra como **produto novo** com atacado + `acrescimo` de R$ 20 a R$ 35 (cabos/películas/capinhas +20, fontes e kits +35).
- **Estrutura de e-commerce:** `js/catalogo.js` (regras compartilhadas: departamentos, marcas, variações, endereços), `js/rastreamento.js` (aviso de cookies LGPD + GTM + Meta Pixel com consentimento), `api/` (Vercel Functions: `produto.js` = página de produto `/produto/<slug>-<id>`, `pagina.js` = departamentos `/celulares`, `/celulares/xiaomi`..., `sitemap.js`). Rotas e cabeçalhos de segurança (CSP) em `vercel.json`: se adicionar um serviço externo (script, imagem de outro domínio já é liberada), inclua o domínio na CSP.
- **Identidade visual (cores da logo):** laranja `#ffaa5a` (fundo do cabeçalho, botões "Pedir") e azul `#0055a5` (logo, menu, botões principais); azul escuro `#003a73` para texto pequeno sobre laranja (contraste). Arquivos da marca em `imagens/marca/` (logo original, `logo-cabecalho.png`, `logo.png`, `icone-*.png`); `favicon.ico` na raiz.
- **Memória do projeto:** decisões e preferências do dono ficam em `.claude/memory/` (regra em `.claude/rules/memory.md`). Leia o índice antes de mudar o site e atualize-o quando surgir uma decisão nova.

@.claude/memory/MEMORY.md
