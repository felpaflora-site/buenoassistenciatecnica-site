// Coloca a "impressão digital" de cada CSS/JS no endereço (?v=xxxxxxxx) em modelo.html e api/*.js.
// Assim esses arquivos podem ficar guardados no navegador por 1 ano: quando mudam, o endereço muda.
// Uso: node scripts/versao.mjs            (atualiza)
//      node scripts/versao.mjs --verificar (só confere; falha se algum ?v= estiver velho)
import fs from "node:fs";
import crypto from "node:crypto";

const verificar = process.argv.includes("--verificar");
const ALVOS = ["modelo.html", ...fs.readdirSync("api").filter(f => f.endsWith(".js")).map(f => "api/" + f)];
const RE = /\/(css\/[\w-]+\.css|js\/(?:min\/)?[\w-]+\.js)\?v=[\w]+/g;
const cache = new Map();
function impressao(arq) {
  if (!cache.has(arq)) cache.set(arq, crypto.createHash("sha1").update(fs.readFileSync(arq)).digest("hex").slice(0, 8));
  return cache.get(arq);
}
let velhos = 0;
for (const alvo of ALVOS) {
  const antes = fs.readFileSync(alvo, "utf8");
  const depois = antes.replace(RE, (_, arq) => `/${arq}?v=${impressao(arq)}`);
  if (depois !== antes) {
    velhos++;
    if (verificar) console.error(`Versão desatualizada em ${alvo}`);
    else fs.writeFileSync(alvo, depois);
  }
}
if (verificar && velhos) { console.error("Rode 'npm run versao' e inclua os arquivos no commit."); process.exit(1); }
if (!verificar) console.log(velhos ? `Versões atualizadas em ${velhos} arquivo(s).` : "Versões já estavam em dia.");
