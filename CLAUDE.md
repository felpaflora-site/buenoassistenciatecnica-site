# Site Bueno Assistência Técnica

- Site estático: `index.html` (vitrine) e `admin.html` (painel). Produtos vêm do Supabase (projeto `qfsrexipmzuyoszusruf`); a lista dentro do `index.html` é só reserva.
- **CSS compilado:** o visual usa classes do Tailwind, mas o site carrega o arquivo pronto `estilos.css` (não usa mais o CDN do Tailwind).
  Sempre que adicionar ou mudar classes no `index.html` ou no `admin.html`, rode `npm install` (uma vez) e depois `npm run css`, e inclua o `estilos.css` atualizado no commit. Sem isso, as classes novas ficam sem estilo.
- Regras de celular (mobile-first): alvos de toque com no mínimo 44 px (`min-h-[44px]`), campos de formulário com fonte de 16 px (`text-base`), rótulos visíveis nos campos, sem rolagem horizontal até 320 px, imagens com `width`/`height` e só as primeiras com carregamento imediato.
- Preço de venda = valor de atacado + R$ 200 (celular/tablet/notebook), + R$ 150 (caixa de som), + R$ 100 (smartwatch), + R$ 80 (celular de teclado). O banco calcula sozinho (`preco_venda`) e reordena a vitrine por preço.
- **Estrutura de e-commerce:** `catalogo.js` (regras compartilhadas: departamentos, marcas, variações, endereços), `rastreamento.js` (aviso de cookies LGPD + GTM + Meta Pixel com consentimento), `api/` (Vercel Functions: `produto.js` = página de produto `/produto/<slug>-<id>`, `pagina.js` = departamentos `/celulares`, `/celulares/xiaomi`..., `sitemap.js`). Rotas e cabeçalhos de segurança (CSP) em `vercel.json`: se adicionar um serviço externo (script, imagem de outro domínio já é liberada), inclua o domínio na CSP.
