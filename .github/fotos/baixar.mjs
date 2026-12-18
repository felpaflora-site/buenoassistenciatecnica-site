// Lê .github/fotos/lista.json ([{id, url}]), baixa cada foto, converte para WebP (até 800 px)
// e grava em imagens/produtos/. Para celulares, tablets e relógios tenta também as fotos extras
// da página de imagens do GSMArena (galeria). Resultado em .github/fotos/resultado.json.
import fs from "node:fs/promises";
import crypto from "node:crypto";
import sharp from "sharp";

const lista = JSON.parse(await fs.readFile(".github/fotos/lista.json", "utf8"));
const PASTA = "imagens/produtos";
await fs.mkdir(`${PASTA}/galeria`, { recursive: true });
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const espera = ms => new Promise(r => setTimeout(r, ms));

async function baixar(url) {
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": UA, Accept: "image/avif,image/webp,image/*,*/*" }, redirect: "follow" });
      if (r.status === 404) return null;
      if (!r.ok) { await espera(1500 * (t + 1)); continue; }
      const tipo = r.headers.get("content-type") || "";
      if (!/image/.test(tipo)) return null;
      return Buffer.from(await r.arrayBuffer());
    } catch { await espera(1500 * (t + 1)); }
  }
  return null;
}

async function salvar(buf, caminho) {
  await sharp(buf).rotate().resize(800, 800, { fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(caminho);
  return "/" + caminho;
}

// Nome-base do modelo a partir da URL atual (nanoreview ou gsmarena)
function slugGsm(url) {
  let m = url.match(/nanoreview\.net\/common\/images\/(?:phone|tablet)\/(.+?)-mini@2x/);
  if (m) return m[1];
  m = url.match(/gsmarena\.com\/vv\/bigpic\/(.+?)\.jpg/);
  if (m) return m[1].replace(/-$/, "");
  return null;
}

const porUrl = new Map(), galerias = new Map(), resultado = {};
for (const { id, url } of lista) {
  if (!porUrl.has(url)) {
    const nome = crypto.createHash("sha1").update(url).digest("hex").slice(0, 12);
    const buf = await baixar(url);
    porUrl.set(url, buf ? await salvar(buf, `${PASTA}/${nome}.webp`).catch(() => null) : null);
    await espera(300);
  }
  const slug = slugGsm(url);
  if (slug && !galerias.has(slug)) {
    const marca = slug.split("-")[0];
    const fotos = [];
    for (let n = 1; n <= 6; n++) {
      const buf = await baixar(`https://fdn2.gsmarena.com/vv/pics/${marca}/${slug}-${n}.jpg`);
      await espera(400);
      if (!buf) { if (n >= 2) break; else continue; }
      const p = await salvar(buf, `${PASTA}/galeria/${slug}-${n}.webp`).catch(() => null);
      if (p) fotos.push(p);
    }
    galerias.set(slug, fotos);
  }
  resultado[id] = { de: url, foto: porUrl.get(url), galeria: slug ? galerias.get(slug) : [] };
}
await fs.writeFile(".github/fotos/resultado.json", JSON.stringify(resultado, null, 1));
const ok = Object.values(resultado).filter(r => r.foto).length;
const comGaleria = Object.values(resultado).filter(r => r.galeria?.length).length;
console.log(`Fotos: ${ok}/${lista.length} baixadas; ${comGaleria} produtos com galeria.`);
