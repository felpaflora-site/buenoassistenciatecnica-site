// Gera a versão pequena (400 px) de cada foto WebP de imagens/produtos/ em imagens/produtos/400/,
// mantendo o mesmo nome (galeria em 400/galeria/). Os cartões usam srcset: o celular baixa a de 400 px
// e telas maiores ou de alta densidade a original (até 800 px). Só cria as que faltam.
// Uso: npm install --no-save sharp && npm run fotos
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAIZ = "imagens/produtos";
const DESTINO = path.join(RAIZ, "400");
let feitas = 0;
for (const sub of ["", "galeria"]) {
  const pasta = path.join(RAIZ, sub);
  if (!fs.existsSync(pasta)) continue;
  fs.mkdirSync(path.join(DESTINO, sub), { recursive: true });
  for (const nome of fs.readdirSync(pasta)) {
    if (!nome.endsWith(".webp")) continue;
    const saida = path.join(DESTINO, sub, nome);
    if (fs.existsSync(saida)) continue;
    await sharp(path.join(pasta, nome)).resize(400, 400, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(saida);
    feitas++;
  }
}
console.log(`Fotos de 400 px criadas: ${feitas}`);
