/** Gera css/estilos.css a partir das classes usadas no site, no painel e nas páginas do servidor. Rode: npm run css */
module.exports = {
  content: ["./modelo.html", "./js/*.js", "./api/**/*.js"],
  theme: {
    extend: {
      // Movimento curto e igual no site todo (classes "transition")
      transitionDuration: { DEFAULT: "200ms" },
      transitionTimingFunction: { DEFAULT: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
