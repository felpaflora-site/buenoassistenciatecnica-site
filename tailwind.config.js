/** Gera css/estilos.css a partir das classes usadas no site, no painel e nas páginas do servidor. Rode: npm run css */
module.exports = {
  content: ["./index.html", "./admin.html", "./js/*.js", "./api/**/*.js"],
  theme: { extend: {} },
  plugins: [],
};
