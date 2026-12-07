/** Gera o estilos.css a partir das classes usadas no site, no painel e nas páginas geradas no servidor. Rode: npm run css */
module.exports = {
  content: ["./index.html", "./admin.html", "./catalogo.js", "./rastreamento.js", "./api/**/*.js"],
  theme: { extend: {} },
  plugins: [],
};
