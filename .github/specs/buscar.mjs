// Busca a ficha técnica de cada modelo no GSMArena (roda na ação do GitHub).
// Entrada: .github/specs/modelos.json [{busca, ids:[...]}]. Saída: .github/specs/resultado.json
import fs from 'node:fs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const espera = ms => new Promise(r => setTimeout(r, ms));
async function baixar(url) {
  for (let t = 0; t < 3; t++) {
    try {
      const r = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' } });
      if (r.ok) return await r.text();
      if (r.status === 429) await espera(20000);
    } catch {}
    await espera(4000);
  }
  return null;
}
const limpar = s => s.replace(/<br\s*\/?>/g, ' / ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\s+/g, ' ').trim();
const modelos = JSON.parse(fs.readFileSync('.github/specs/modelos.json', 'utf8'));
const saida = {};
for (const m of modelos) {
  await espera(3500);
  const lista = await baixar('https://www.gsmarena.com/results.php3?sQuickSearch=yes&sName=' + encodeURIComponent(m.busca));
  if (!lista) { saida[m.busca] = { erro: 'busca' }; continue; }
  const achados = [...lista.matchAll(/<li><a href="([a-z0-9_]+-\d+\.php)"[^>]*>.*?<strong><span>(.*?)<\/span><\/strong>/gs)].map(x => ({ url: x[1], nome: limpar(x[2]) }));
  if (!achados.length) { saida[m.busca] = { erro: 'nada', trecho: lista.slice(0, 300) + ' ... ' + (lista.match(/makers[\s\S]{0,600}/) || [''])[0] }; if (modelos.indexOf(m) > 2) break; continue; }
  const alvo = m.busca.toLowerCase().replace(/[^a-z0-9]/g, '');
  const escolha = achados.find(a => a.nome.toLowerCase().replace(/[^a-z0-9]/g, '') === alvo.replace(/^(xiaomi|samsung|apple|motorola|realme|huawei|garmin|amazfit)/, '')) || achados.find(a => (a.nome.toLowerCase().replace(/[^a-z0-9]/g, '')).endsWith(alvo.replace(/^(xiaomi|samsung|apple|motorola|realme|huawei|garmin|amazfit)/, ''))) || achados[0];
  await espera(3500);
  const pag = await baixar('https://www.gsmarena.com/' + escolha.url);
  if (!pag) { saida[m.busca] = { erro: 'pagina', url: escolha.url }; continue; }
  const specs = {};
  for (const x of pag.matchAll(/data-spec="([a-z0-9-]+)"[^>]*>(.*?)<\/td>/gs)) specs[x[1]] = limpar(x[2]);
  const titulo = (pag.match(/<h1[^>]*data-spec="modelname"[^>]*>(.*?)<\/h1>/s) || [])[1];
  saida[m.busca] = { ids: m.ids, achado: titulo ? limpar(titulo) : escolha.nome, url: 'https://www.gsmarena.com/' + escolha.url, opcoes: achados.slice(0, 5).map(a => a.nome), specs };
  console.log(m.busca, '→', saida[m.busca].achado);
}
fs.writeFileSync('.github/specs/resultado.json', JSON.stringify(saida, null, 1));
