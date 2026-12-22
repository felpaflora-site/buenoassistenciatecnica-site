// Gera as versões pequenas (260 e 400 px) de cada foto WebP de imagens/produtos/ em imagens/produtos/260/ e 400/,
// mantendo o mesmo nome (galeria em 260/galeria/ e 400/galeria/). Os cartões usam srcset: o navegador escolhe
// 260 px nos carrosséis do celular, 400 px na grade e a original (até 800 px) em telas maiores. Só cria as que faltam.
// Uso: npm install --no-save sharp && npm run fotos
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const RAIZ = "imagens/produtos";
for (const tamanho of [260, 400]) {
  const destino = path.join(RAIZ, String(tamanho));
  let feitas = 0;
  for (const sub of ["", "galeria"]) {
    const pasta = path.join(RAIZ, sub);
    if (!fs.existsSync(pasta)) continue;
    fs.mkdirSync(path.join(destino, sub), { recursive: true });
    for (const nome of fs.readdirSync(pasta)) {
      if (!nome.endsWith(".webp")) continue;
      const saida = path.join(destino, sub, nome);
      if (fs.existsSync(saida)) continue;
      await sharp(path.join(pasta, nome)).resize(tamanho, tamanho, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toFile(saida);
      feitas++;
    }
  }
  console.log(`Fotos de ${tamanho} px criadas: ${feitas}`);
}
