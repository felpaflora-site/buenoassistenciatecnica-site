// Gera js/min/*.js (sem comentários nem espaços) a partir de js/*.js. O navegador baixa os de js/min/;
// o servidor (api/) e as pessoas usam os de js/. Nunca edite js/min/ à mão.
// Uso: npm run versao (já roda este script e depois atualiza os ?v=)
import fs from "node:fs";
import { minify } from "terser";

fs.rmSync("js/min", { recursive: true, force: true });
fs.mkdirSync("js/min", { recursive: true });
for (const nome of fs.readdirSync("js").filter(f => f.endsWith(".js"))) {
  const { code } = await minify(fs.readFileSync(`js/${nome}`, "utf8"), { compress: true, mangle: true, format: { comments: false } });
  fs.writeFileSync(`js/min/${nome}`, code + "\n");
}
