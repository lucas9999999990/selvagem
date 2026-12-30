'use strict';
/* ============================================================
   MUNDO: imagens, mapa, colisão, luz, clima e desenho da cena
   ============================================================ */
const FOLHAS = ['mato', 'icones', 'peixes', 'vila', 'fazenda', 'icones2', 'lendasi', 'toca', 'icones3', 'icones4', 'icones5', 'tiros', 'regioes', 'coisas2', 'ef_luz', 'ef_peca', 'ef_chao', 'ef_traco'], Img = {};
/* casas, moradores e inimigos novos vêm em folhas próprias. FOLHA_DE diz em qual cada um está */
const FOLHA_DE = {}; for (const n in ARTE.gente) FOLHA_DE[n] = 'g_' + n; for (const n in ARTE.bichos) FOLHA_DE[n] = 'b_' + n; for (const n in VILA.mato) { VILA.mato[n].fl = 'vila'; ARTE.mato[n] = VILA.mato[n]; } for (const n in VILA.povo) { FOLHA_DE[n] = 'g_' + n; ARTE.gente[n] = VILA.povo[n]; } for (const n in VILA.feras) { FOLHA_DE[n] = 'b_' + n; ARTE.bichos[n] = VILA.feras[n]; }
for (const n in FAZEND.mato) { FAZEND.mato[n].fl = 'fazenda'; ARTE.mato[n] = FAZEND.mato[n]; } for (const n in NOVO.mato) { NOVO.mato[n].fl = 'coisas2'; ARTE.mato[n] = NOVO.mato[n]; } for (const n in REGIOES.mato) { REGIOES.mato[n].fl = 'regioes'; ARTE.mato[n] = REGIOES.mato[n]; } for (const n in FAZEND.feras) { FOLHA_DE[n] = 'b_' + n; ARTE.bichos[n] = FAZEND.feras[n]; } for (const n in FAZEND.gente) { FOLHA_DE[n] = 'g_' + n; ARTE.gente[n] = FAZEND.gente[n]; } for (const n in FAZEND.ui) { FAZEND.ui[n].fl = 'icones2'; ARTE.ui[n] = FAZEND.ui[n]; }
ARTE.heroi.c_gorro = LENDA.gorro; for (const n in LENDA.feras) { FOLHA_DE[n] = 'b_' + n; ARTE.bichos[n] = LENDA.feras[n]; } for (const n in LENDA.ui) { LENDA.ui[n].fl = 'lendasi'; ARTE.ui[n] = LENDA.ui[n]; }
const imgDe = e => folha(FOLHA_DE[e.pele || e.tipo]);
/* os desenhos têm DEN pontos para cada ponto do mapa. as medidas das folhas ficam em pontos do mapa; só o recorte usa DEN */
const DEN = ARTE.den || 1, emMedida = o => { if (Array.isArray(o) && typeof o[0] === 'number') { for (let i = 0; i < 6; i++) o[i] /= DEN; } else if (o && typeof o === 'object') for (const k in o) emMedida(o[k]); };
for (const k of ['heroi', 'gente', 'bichos', 'mato', 'ui', 'peixes']) emMedida(ARTE[k]); emMedida(REGIOES.enf);
const pintar = (g, im, s, x, y, w = s[2], h = s[3]) => { if (!im) return; const l = g.imageSmoothingEnabled; if (w !== s[2]) g.imageSmoothingEnabled = true; g.drawImage(im, s[0] * DEN, s[1] * DEN, s[2] * DEN, s[3] * DEN, x, y, w, h); if (w !== s[2]) g.imageSmoothingEnabled = l; };
const meio = v => Math.round(v * 2) / 2;   // meio ponto do mapa é um ponto inteiro do desenho
const Tela = { R: 2,  VW: 480, VH: 300, k: 2, final: null, gf: null, cena: null, g: null, luz: null, gl: null };
let S = null, P = null;                      // S = jogo salvo, P = jogador
const J = { t: 0, est: 'titulo', bichos: [], gente: [], proj: [], part: [], txt: [], fx: [], caido: [], luzes: [], tremor: 0, congela: 0, chuva: 0, chuvaAlvo: 0, chefe: null, perigo: 0 };
const cam = { x: 0, y: 0, ax: 0, ay: 0 };
const camQ = v => Math.floor(v / (Tela.par || 1)) * (Tela.par || 1);   // canto da cena: de 2 em 2 quando a tela é pintada em 1,5; de 4 em 4 em 1,25

function carregarImagem(n) { return new Promise((ok, erro) => { const i = new Image(); i.onload = async () => { try { await Promise.race([i.decode(), new Promise(r => setTimeout(r, 2500))]); } catch (e) {} Img[n] = i; ok(); }; /* abre a imagem antes de usar, para não engasgar andando */ i.onerror = () => erro(new Error('Imagem não carregou: ' + n)); i.src = 'img/' + n + '.webp'; }); }
/* folhas soltas: chão, peças do herói (h_), armaduras (arm_), bichos (b_) e gente (g_). o arquivo fica guardado fechado e só abre quando a coisa está por perto.
   aberta, uma imagem ocupa umas 20 vezes mais memória, e com tudo aberto ao mesmo tempo o jogo engasga */
const SOLTA = /^(arvore$|(chao|arm|h|b|g|mapa)_)/;
const Folhas = {
  arq: {}, uso: {}, vez: {}, bit: typeof createImageBitmap === 'function' && typeof fetch === 'function', prox: 0,
  baixa(n) { return this.arq[n] || (this.arq[n] = fetch('img/' + n + '.webp').then(r => { if (!r.ok) throw new Error('Imagem não carregou: ' + n); return r.blob(); }).catch(e => { delete this.arq[n]; throw e; })); },
  abre(n) {
    if (Img[n]) return Promise.resolve(); if (this.vez[n]) return this.vez[n]; const v = (async () => { this.uso[n] = performance.now(); if (this.bit && SOLTA.test(n)) { let b = null; try { b = await this.baixa(n); } catch (e) { this.falha = (this.falha || 0) + 1; if (this.falha > 2 && !this.deu) this.bit = false; } if (b) try { Img[n] = await createImageBitmap(b); this.deu = 1; return; } catch (e) { this.bit = false; } } await carregarImagem(n); })();
    this.vez[n] = v; const fim = () => { delete this.vez[n]; }; v.then(fim, () => { setTimeout(fim, 1500); }); return v;
  },
  // o que está perto da tela abre antes de aparecer; o que ficou 20 segundos sem uso fecha
  cuida(ts) {
    if (ts < this.prox) return; this.prox = ts + 200; const M_ = Tela.cheio > 1.8 ? 230 : 380, lx = Math.max(820, Tela.VW / 2 + 280), ly = Math.max(640, Tela.VH / 2 + 280), a = Math.max(0, cam.x - M_ >> 9), b = Math.max(0, cam.y - M_ >> 9), q = []; for (let j = b; j <= Math.min(CH - 1, cam.y + Tela.VH + M_ >> 9); j++) for (let i = a; i <= Math.min(CW - 1, cam.x + Tela.VW + M_ >> 9); i++) if (temChao(i, j)) q.push(`chao_${i}_${j}`);
    if (P && S && J.est === 'jogo') { q.push(...folhasDoHeroi(), 'b_caramelo'); for (const e of J.bichos) if (Math.abs(e.x - P.x) < lx && Math.abs(e.y - P.y) < ly) { const f = FOLHA_DE[e.pele || e.tipo]; if (f) q.push(f); } for (const e of J.gente) if (Math.abs(e.x - P.x) < lx && Math.abs(e.y - P.y) < ly) q.push(FOLHA_DE[e.spr || e.pele]); if (P.monta) q.push('b_cavalos'); for (const f of this.extra()) q.push(f); }
    // no título, já abre quem mora perto de onde a pessoa parou
    else if (this.salvo) { const [x, y] = this.salvo; for (const [t, bx, by] of MAPA.bichos) if (Math.abs(bx - x) < 760 && Math.abs(by - y) < 560) q.push(FOLHA_DE[t]); q.push('b_caramelo', 'g_zefa', 'g_nina', 'g_tiao'); }
    for (const n of new Set(q)) if (n) { if (Img[n]) this.uso[n] = ts; else this.abre(n).catch(() => {}); }
    if (this.bit) for (const n in Img) if (SOLTA.test(n) && ts - (this.uso[n] || 0) > 20000 && Img[n].close) { Img[n].close(); delete Img[n]; }
  },
  extra: () => []
};
/* a folha pedida, se já estiver aberta. se não estiver, manda abrir */
const folha = n => { const i = Img[n]; if (i) { Folhas.uso[n] = performance.now(); return i; } if (n) Folhas.abre(n).catch(() => {}); };
/* o chão vem em quadros de 512: primeiro os de perto, o resto baixa enquanto você joga */
// o mundo tem a forma do Brasil: nem todo quadro existe
const _tem = new Set(MAPA.tem), temChao = (i, j) => _tem.has(i + '_' + j);
const CW = MAPA.W / 512, CH = MAPA.H / 512, NW = MAPA.W / 128, NH = MAPA.H / 128;
const chaoPerto = (x, y, r = 1) => { const o = [], a = x >> 9, b = y >> 9; for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) if (temChao(i, j)) o.push(`chao_${i}_${j}`); return o; };
/* com o jogo aberto, baixa o resto sem abrir: primeiro o herói e os bichos, depois o chão, do mais perto ao mais longe */
async function baixarFundo() {
  if (!Folhas.bit) return; const x = P ? P.x : MAPA.lugares.acampamento[0], y = P ? P.y : MAPA.lugares.acampamento[1], l = [...Object.keys(ARTE.heroi).map(n => 'h_' + n), 'h_monta', ...new Set(Object.values(FOLHA_DE))], c = []; for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) if (temChao(i, j)) c.push([dist(i * 512 + 256, j * 512 + 256, x, y), `chao_${i}_${j}`]); c.sort((a, b) => a[0] - b[0]); const fila = ['mapa_papel', ...l, ...c.map(q => q[1]), ...MAPA.arte.tem.map(q => 'mapa_' + q)];
  await Promise.all([1, 2, 3].map(async () => { while (fila.length && Folhas.bit) { const n = fila.shift(); await Folhas.baixa(n).catch(() => new Promise(r => setTimeout(r, 1500)).then(() => Folhas.baixa(n).catch(() => {}))); } }));
}
async function carregarTudo(aviso) { const s = Save.ler(), [ax, ay] = MAPA.lugares.acampamento, l = [...new Set([...FOLHAS, 'minimapa', 'b_caramelo', ...chaoPerto(ax, ay, 1), ...(s && s.x ? chaoPerto(s.x, s.y, 1) : []), ...folhasDaRoupa((s || novoSave()).eq || {})])]; let n = 0; const um = async x => { try { await Folhas.abre(x); } catch (e) { await new Promise(r => setTimeout(r, 1600)); await Folhas.abre(x); } aviso(++n / l.length); }; if (s && s.x) Folhas.salvo = [s.x, s.y]; else Folhas.salvo = [ax, ay]; const fila = l.slice(); await Promise.all(Array.from({ length: 6 }, async () => { while (fila.length) await um(fila.shift()); })); }

/* ------------------------ Tela ------------------------ */
function ajustarTela() {
  const dpr = Math.min(3, window.devicePixelRatio || 1), w = Math.max(200, innerWidth * dpr), h = Math.max(200, innerHeight * dpr);
  const longe = J.C && J.C.xe === 'harpia' && J.est === 'jogo'; // o capacete da harpia afasta a câmera
  // com zoom 2, cada ponto do desenho cai num ponto da tela; em tela grande de computador mostra um pouco mais da mata
  const z0 = Math.sqrt(w * h / 215000), base = Math.max(1, Math.round((dpr < 2 && z0 > 2.25 ? Math.max(2, z0 * .87) : z0) * 2) / 2 - (longe ? .5 : 0)); Nit.lembra();
  // a roda do mouse aproxima e afasta: Visao guarda a escolha. o texto dos golpes não encolhe junto
  const z = Visao.zoom(base, w * h); Tela.base = base; Tela.kt = clamp(z, base * .75, base * 1.25);
  // placa fraca com a câmera afastada: pinta direto no tamanho da tela, sem desenhar grande para depois encolher
  // e bem do alto também: cabe muito mais mata na tela, e desenhar tudo no dobro do tamanho pesaria
  const R = Tela.R = J.op && J.op.leve ? 1 : z < 1.5 || Nit.lento && z < DEN ? z : DEN; Tela.par = R % 1 === 0 ? 1 : R * 2 % 1 === 0 ? 2 : 4;
  Tela.VW = Math.ceil(w / z); Tela.VH = Math.ceil(h / z); Tela.k = z; Tela.z = z; Tela.dpr = dpr; Tela.meia = Math.hypot(Tela.VW, Tela.VH) / 2; Tela.cheio = clamp(Tela.VW * Tela.VH / 190000, 1, 4); const f = Tela.final; f.width = Math.round(w); f.height = Math.round(h); f.style.width = f.width / dpr + 'px'; f.style.height = f.height / dpr + 'px'; f.style.imageRendering = 'auto';
  Tela.lz = Tela.cheio > 1.8 ? 4 : 2; for (const [n, d] of [['cena', 1 / R], ['luz', Tela.lz]]) { const c = Tela[n] = document.createElement('canvas'); c.width = Math.ceil((Tela.VW + 1 + Tela.par) / d); c.height = Math.ceil((Tela.VH + 1 + Tela.par) / d); }
  Tela.nit = Nit.vale(); Tela.direto = z === R && !Tela.nit; if (Tela.direto) Tela.cena.width = Tela.cena.height = 1; // cada ponto do desenho cai num ponto da tela: pinta direto, sem cópia
  Tela.g = (Tela.direto ? f : Tela.cena).getContext('2d', { alpha: false }); Tela.gl = Tela.luz.getContext('2d', { alpha: false }); Tela.gf = f.getContext('2d', { alpha: false }); Tela.g.setTransform(R, 0, 0, R, 0, 0); Tela.liso = R !== DEN; Tela.vin = null; Tela.suja = 1;
}
const doMundo = (px, py) => { [px, py] = Visao.ponto(px, py); return [px * Tela.dpr / Tela.z + cam.x, py * Tela.dpr / Tela.z + cam.y]; };

/* ------------------------ Mapa e colisão ------------------------ */
const abrirBits = b => { const s = atob(b), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return o; };
const bit = (a, i) => a[i >> 3] >> (7 - (i & 7)) & 1;
const M = {
  G: MAPA.G, gw: MAPA.gw, gh: MAPA.gh, grade: abrirBits(MAPA.grade), ag: abrirBits(MAPA.agua), aw: MAPA.gw / 2, L: MAPA.lugares, blocos: [], props: [], nos: [], balde: new Map(),
  solido(x, y) { const i = x / this.G | 0, j = y / this.G | 0; if (i < 0 || j < 0 || i >= this.gw || j >= this.gh) return true; return bit(this.grade, j * this.gw + i) === 1; },
  agua(x, y) { const i = x / 8 | 0, j = y / 8 | 0; if (i < 0 || j < 0 || i >= this.aw || j >= this.gh / 2) return false; return bit(this.ag, j * this.aw + i) === 1; },
  // blocos guardados por região: só os vizinhos entram na conta
  perto(x, y) { if (this._r !== this.blocos || this._n !== this.blocos.length) { this._r = this.blocos; this._n = this.blocos.length; this._ind = new Map(); this._sol = []; for (const b of this.blocos) { if (b.dono || b.x1 !== undefined) { this._sol.push(b); continue; } for (let j = b.y - b.ry - 26 >> 7; j <= b.y + b.ry + 26 >> 7; j++) for (let i = b.x - b.rx - 26 >> 7; i <= b.x + b.rx + 26 >> 7; i++) { const k = j * 64 + i; if (!this._ind.has(k)) this._ind.set(k, []); this._ind.get(k).push(b); } } this._jun = new Map(); } const k = (y >> 7) * 64 + (x >> 7); let l = this._jun.get(k); if (!l) { const q = this._ind.get(k); l = q ? this._sol.concat(q) : this._sol; this._jun.set(k, l); } return l; },
  // elipse de raio r cabe em (x,y)?
  livre(x, y, r, e) {
    for (let i = 0; i < 8; i++) { const a = x + PC[i][0] * r, c = y + PC[i][1] * r * .66; if (this.solido(a, c) && !(e && e === P && J.C.nada && Rio.passa(a, c))) return false; }
    if (Faz.bate(x, y, r, e)) return false; for (const b of this.perto(x, y)) { if (b.dono === e && e) continue; if (b.x1 !== undefined) { if (x + r > b.x0 && x - r < b.x1 && y + r * .66 > b.y0 && y - r * .66 < b.y1) return false; } else { const dx = (x - b.x) / (b.rx + r), dy = (y - b.y) / (b.ry + r * .66); if (dx * dx + dy * dy < 1) return false; } } return true;
  },
  lugar(x, y) { for (const k in this.L) { const [a, b, r] = this.L[k]; if (dist(x, y, a, b) < r * 1.05) return k; } return null; }
};
const PC = Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU), Math.sin(i / 8 * TAU)]);
const NOMES_LUGAR = { acampamento: 'Pouso do Ipê', mae: 'Clareira da Mãe', ruinas: 'Pedras da Caipora', derrubada: 'Derrubada do Rufino', toca: 'Toca das Queixadas', grota: 'Grota do Urro', cais: 'Cais do Tião', brejo: 'Brejo do Sapo-Boi', ipes: 'Ipês Velhos', ilha: 'Ilha da Lua', virada: 'Mata Virada', cachoeira: 'Cachoeira do Véu', seringal: 'Seringal Velho', lagoa: 'Lagoa da Iara', igapo: 'Igapó das Sombras', campina: 'Campina do Redemoinho', igarape: 'Igarapé das Pedras', praia: 'Praia do Boto', capela: 'Capela Queimada', tapera: 'Tapera da Cuca', urucum: 'Aldeia Urucum', tambor: 'Quilombo do Tambor', canoas: 'Vila das Canoas', arara: 'Aldeia da Arara', arraial: 'Arraial do Buriti', vale: 'Vale Verde', mirante: 'Portal de Pedra', queimado: 'Campo Queimado', cupinzal: 'Cupinzal Aceso', vereda: 'Vereda dos Buritis', lobeira: 'Toca do Lobo', acude: 'Açude Velho', ponte: 'Ponte do Araguaia', pantanal: 'Baía do Tuiuiú', corixo: 'Corixo das Garças' };
// anda e escorrega nas paredes; devolve true se bateu
/* bateu num toco, arbusto ou quina: traça um desvio curto rente ao obstáculo, pelos dois lados, e guarda o menor.
   Parede grande não tem desvio curto, então o personagem só para. */
function contorno(e, ux, uy, r, max) {
  let melhor = null; const G = Math.PI / 12;
  for (const q of [1, -1]) { let x = e.x, y = e.y, a = 0; const rota = [];
    for (let i = 0; i < max; i++) { let ok = false; for (let k = Math.max(0, a - 3); k <= 11; k++) { const g = k * G * q, c = Math.cos(g), s = Math.sin(g), nx = x + (ux * c - uy * s) * 1.6, ny = y + (ux * s + uy * c) * 1.6; if (M.livre(nx, ny, r, e)) { x = nx; y = ny; a = k; ok = true; break; } } if (!ok) break; rota.push([x, y]); if ((x - e.x) * ux + (y - e.y) * uy > 6) { if (!melhor || rota.length < melhor.length) melhor = rota; break; } } }
  return melhor;
}
function mover(e, dx, dy, r = e.r) {
  const v = Math.hypot(dx, dy); let R = e.rota; if (R && R.p.length && Math.abs(R.p[0][0] - e.x) + Math.abs(R.p[0][1] - e.y) > 16) R = e.rota = null;   // foi levado para longe: o desvio antigo não vale mais
  if (R) { if (v > .3 && dx / v * R.ux + dy / v * R.uy > .97) { let n = Math.max(1, Math.round(v / 1.6)); while (n-- && R.p.length) { const [x, y] = R.p.shift(); if (!M.livre(x, y, r, e)) { R.p.length = 0; break; } e.x = x; e.y = y; } if (!R.p.length) e.rota = null; return false; } if (v > .3) e.rota = null; }
  let bateu = false; const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 3)); dx /= n; dy /= n; const jaPreso = !M.livre(e.x, e.y, r, e), x0 = e.x, y0 = e.y;
  for (let i = 0; i < n; i++) {
    if (dx) { if (jaPreso || M.livre(e.x + dx, e.y, r, e)) e.x += dx; else bateu = true; }
    if (dy) { if (jaPreso || M.livre(e.x, e.y + dy, r, e)) e.y += dy; else bateu = true; }
  }
  if (jaPreso) desentalar(e, r);
  else if (bateu && v > .3 && Math.hypot(e.x - x0, e.y - y0) < v * .25) { if (e.semRota > 0) e.semRota--; else { const ux = dx * n / v, uy = dy * n / v, p = contorno(e, ux, uy, r, e === P && J.alvo ? 9 : 17); if (p) e.rota = { ux, uy, p }; else e.semRota = 8; } }
  e.x = clamp(e.x, 20, MAPA.W - 20); e.y = clamp(e.y, 40, MAPA.H - 10); return bateu;
}
function desentalar(e, r) { if (M.livre(e.x, e.y, r, e)) return; for (let d = 2; d < 90; d += 3) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d; if (M.livre(x, y, r, e)) { e.x = x; e.y = y; return; } } }

/* objetos fixos do mapa, guardados por região para desenhar só o que aparece */
function prepararMapa() { const o = MAPA.obj; for (let i = 0; i < o.length; i += 3) { const n = MAPA.nomes[o[i]], s = ARTE.mato[n], b = { n, x: o[i + 1], y: o[i + 2], s, k: o[i + 2] + s[6], a: 1, copa: /^(arv|fun|ipe|bur|bam|aca|tor|jeq|quar|paub|embau|juc|arau|butia|juaz|umbu|coq|mang|cara\d|carn)/.test(n), f: s[7] }, c = (b.x >> 8) + ',' + (b.y >> 8); if (!M.balde.has(c)) M.balde.set(c, []); M.balde.get(c).push(b); } }
/* objetos que mudam com a história: acampamento, portão, pontos de coleta */
const prop = (n, x, y, op = {}) => { const s = ARTE.mato[n], o = { n, x, y, s, k: y + s[6] + (op.dk || 0), a: 1, f: s[7], ...op }; M.props.push(o); if (!op.semBloco) for (const c of s[8]) M.blocos.push({ x: x + c[0], y: y + c[1], rx: c[2], ry: c[3] }); return o; };
function montarProps() {
  M.props = []; M.blocos = M.blocos.filter(b => b.dono); const [ax, ay] = M.L.acampamento, c = S.obras, f = S.flags;
  prop(c.barraca ? 'barraca2' : 'barraca', ax - 70, ay - 62, { id: 'barraca' }); prop('fogueira', ax, ay + 40, { id: 'fogueira', fogo: S.fogo });
  if (c.bancada) prop('bancada', ax + 62, ay - 30, { id: 'bancada' }); if (c.varal) prop('varal', ax + 128, ay + 40, { id: 'varal' }); if (c.pilao) prop('pilao', ax + 122, ay - 22, { id: 'pilao' }); { const [ex, ey] = M.L.capela; prop(f.espada ? 'espadaV' : 'espadaP', ex - 12, ey + 50, { id: 'espadaP' }); } if (c.horta) prop('horta', ax - 158, ay + 86, { id: 'horta' });
  const [mx, my] = M.L.mae; if (f.maeCaiu) prop('maetoco', mx, my - 14, { id: 'mae' }); else prop('mae', mx, my - 14, { id: 'mae', mae: 1 });
  const g = MAPA.portao, py = (g.y0 + g.y1) / 2; if (f.grota) prop('raizesA', g.x, py, { semBloco: 1 }); else { prop('raizes', g.x, py, { id: 'raizes', semBloco: 1 }); M.blocos.push({ x0: g.x - 16, x1: g.x + 16, y0: g.y0 - 4, y1: g.y1 + 4 }); }
  for (const [q, o] of [['cais', MAPA.cais], ['ilha', MAPA.caisI], ['leste', MAPA.caisL], ['vila', MAPA.caisV]]) if (S.canoa === q) prop('canoa', o.canoa[0], o.canoa[1], { id: 'canoa', semBloco: 1, boia: 1 });
  if (f.armadilhaSolta) prop('armadilha', M.L.grota[0] + 40, M.L.grota[1] + 30, { semBloco: 1 });
  const [qx, qy] = MAPA.queda; prop('queda0', qx, qy, { anim: 'queda', semBloco: 1, dk: -30 }); for (const n in BICHO) prop('tot_' + n, ...BICHO[n].pos, { id: 'totem', bicho: n }); TUNEL.forEach(([, x, y], i) => prop(S.tun[i] ? 'tunelF' : 'terra', x, y, { id: 'tunel', i })); MAPA.urnas.forEach(([x, y], i) => prop(S.urnas[i] ? 'urnaA' : 'urna', x, y, { id: 'urna', i })); Aldeias.props();
  M.nos = MAPA.nos.map(([t, x, y], i) => { const vol = S.nos[i], cheio = !(vol > S.dia), C = COLETA[t], n = t === 'seca' ? 'n_seca' + i % 2 : 'n_' + t; if (!cheio && !C.vazio) return null; const o = prop(cheio ? n : C.vazio, x, y, { no: t, i, cheio, vida: C.bater || 0 }); o.f = 0; return o; }).filter(Boolean);
}

/* ------------------------ Partículas e efeitos ------------------------ */
function part(x, y, o = {}) { if (J.part.length > 700 || J.rep) return; J.part.push({ x, y, z: o.z || 0, vx: o.vx || 0, vy: o.vy || 0, vz: o.vz || 0, g: o.g === undefined ? .12 : o.g, at: o.at || .97, t: 0, v: o.v || 30, cor: o.cor || '#fff', r: o.r || 1, brilha: o.brilha, some: o.some }); }
function faiscas(x, y, z, n, cores, f = 2, o = {}) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.3, 1) * f; part(x, y, { z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(.4, 1.6) * f * .7, cor: escolha(cores), r: chance(.3) ? 2 : 1, v: irnd(16, 34), ...o }); } }
const FOLHAS_COR = ['#4b601f', '#677a2b', '#334819', '#87923a'], TERRA_COR = ['#4a3c2a', '#5a4a34', '#6e5b42', '#3b2f21'], SANGUE_COR = ['#7a1c16', '#a02a20', '#4e1210'];
function poeira(x, y, n = 6, f = 1) { for (let i = 0; i < n; i++) part(x + rnd(-6, 6), y + rnd(-3, 3), { vx: rnd(-1, 1) * f, vy: rnd(-.5, .5) * f, vz: rnd(.1, .7), g: .01, cor: escolha(TERRA_COR), r: irnd(1, 3), v: irnd(16, 32), some: 1 }); }
const ponto = (g, x, y, r) => { if (r < 1.5) { g.fillRect(meio(x - .5), meio(y - .5), 1, 1); return; } g.beginPath(); g.arc(x, y, r * .56, 0, TAU); g.fill(); };
const texto = (x, y, t, cor = '#fff', g = 1) => J.txt.push({ x, y, t: String(t), cor, g, a: 0, vx: rnd(-.3, .3) });
const tremer = n => { if (J.op.tremor !== false) J.tremor = Math.min(9, Math.max(J.tremor, n)); }, parar = n => J.congela = Math.max(J.congela, n);
const luz = (x, y, r, cor, i = 1) => { if (x > cam.x - r && x < cam.x + Tela.VW + r && y > cam.y - r && y < cam.y + Tela.VH + r) J.luzes.push(x, y, r, cor, i); };
const _halo = {}; function halo(cor) { if (_halo[cor]) return _halo[cor]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 2, 64, 64, 64); q.addColorStop(0, cor); q.addColorStop(.35, cor + 'a0'); q.addColorStop(.7, cor + '30'); q.addColorStop(1, cor + '00'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return _halo[cor] = c; }
const _omb = {}; function sombra(g, x, y, rx, ry = rx * .5) { const k = Math.round(rx); if (!_omb[k]) { const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), d = q.createRadialGradient(32, 32, 12, 32, 32, 32); d.addColorStop(0, 'rgba(6,9,6,.50)'); d.addColorStop(.6, 'rgba(6,9,6,.40)'); d.addColorStop(1, 'rgba(6,9,6,0)'); q.fillStyle = d; q.fillRect(0, 0, 64, 64); _omb[k] = c; } const l = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; g.drawImage(_omb[k], x - k * 1.18, y - k * .62, k * 2.36, k * 1.24); g.imageSmoothingEnabled = l; }
const _br = document.createElement('canvas'); // para piscar um sprite de branco ou de outra cor
function desCor(g, img, s, x, y, cor, alfa, k = 1) { if (!img) return; const W = s[2] * DEN, H = s[3] * DEN; if (_br.width < W || _br.height < H) { _br.width = Math.max(_br.width, W); _br.height = Math.max(_br.height, H); } const q = _br.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(img, s[0] * DEN, s[1] * DEN, W, H, 0, 0, W, H); q.globalCompositeOperation = 'source-atop'; q.fillStyle = cor; q.fillRect(0, 0, W, H); const a = g.globalAlpha; g.globalAlpha = a * alfa; g.drawImage(_br, 0, 0, W, H, x - s[4] * k, y - s[5] * k, s[2] * k, s[3] * k); g.globalAlpha = a; }
const des = (g, img, s, x, y) => pintar(g, img, s, x - s[4], y - s[5]);

/* ------------------------ Hora e clima ------------------------ */
const HORAS = [[0, .22, .27, .50], [4.6, .24, .29, .52], [6, .70, .60, .66], [7.6, 1, .97, .90], [12, 1, 1, .97], [16, 1, .96, .86], [17.8, .96, .69, .50], [19.2, .46, .40, .58], [20.6, .23, .28, .51], [24, .22, .27, .50]];
function corHora(h) { for (let i = 1; i < HORAS.length; i++) if (h <= HORAS[i][0]) { const a = HORAS[i - 1], b = HORAS[i], t = suave((h - a[0]) / (b[0] - a[0])); return [1, 2, 3].map(j => lerp(a[j], b[j], t)); } return [1, 1, 1]; }
const ehNoite = () => S.hora >= 19.3 || S.hora < 5.2;
const claridade = () => { const c = corHora(S.hora); return (c[0] + c[1] + c[2]) / 3; };

/* ------------------------ Desenho da cena ------------------------ */
let _nuvem = null, _feixe = null;
function texturas() {
  _nuvem = document.createElement('canvas'); _nuvem.width = _nuvem.height = 256; let g = _nuvem.getContext('2d'); for (let i = 0; i < 34; i++) { const x = rnd(256), y = rnd(256), r = rnd(22, 56); for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) { const q = g.createRadialGradient(x + dx, y + dy, 1, x + dx, y + dy, r); q.addColorStop(0, 'rgba(0,4,10,.30)'); q.addColorStop(1, 'rgba(0,4,10,0)'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2); } }
  _feixe = document.createElement('canvas'); _feixe.width = _feixe.height = 420 * DEN; g = _feixe.getContext('2d'); g.scale(DEN, DEN); for (let i = 0; i < 9; i++) { const x = rnd(420), w = rnd(12, 44), q = g.createLinearGradient(0, 0, 0, 420); const a = rnd(.10, .30); q.addColorStop(0, 'rgba(255,240,190,0)'); q.addColorStop(.25, `rgba(255,240,190,${a})`); q.addColorStop(1, 'rgba(255,240,190,0)'); g.fillStyle = q; for (const d of [0, 420]) { g.beginPath(); g.moveTo(x + d, 0); g.lineTo(x + d + w, 0); g.lineTo(x + d + w * 1.5 - 170, 420); g.lineTo(x + d - 170, 420); g.fill(); } }
}
const _fat = [0, 0, 0, 0], _lista = []; let _brilhos = [];
function desenharCena() {
  const g = Tela.g, pr = Tela.par, X = camQ(cam.x), Y = camQ(cam.y), W = Tela.VW + 1 + pr, H = Tela.VH + 1 + pr, t = J.t, sob = pr > 1 ? 1 : 0, ch_ = Tela.cheio; if (Tela.direto) g.setTransform(Tela.R, 0, 0, Tela.R, -Math.round((cam.x - X) * Tela.k), -Math.round((cam.y - Y) * Tela.k)); g.imageSmoothingEnabled = Tela.liso; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  for (let j = Math.max(0, Y >> 9); j <= Math.min(MAPA.H / 512 - 1, Y + H >> 9); j++) for (let i = Math.max(0, X >> 9); i <= Math.min(MAPA.W / 512 - 1, X + W >> 9); i++) { if (!temChao(i, j)) { g.fillStyle = '#141b10'; g.fillRect(i * 512 - X, j * 512 - Y, 512, 512); continue; } const n = `chao_${i}_${j}`, im = folha(n); if (im) g.drawImage(im, i * 512 - X, j * 512 - Y, 512, 512); else { g.fillStyle = '#141b10'; g.fillRect(i * 512 - X, j * 512 - Y, 512, 512); } }
  Faz.desChao(g, X, Y, W, H); if (P) Cardumes.des(g, X, Y, W, H);
  // brilho da água: riscos curtos que nascem e somem
  if (!J.rep && t % 2 === 0 && _brilhos.length < 90 * ch_) for (let i = 0; i < 5 * ch_; i++) { const x = X + rnd(W), y = Y + rnd(H); if (M.agua(x, y) && M.agua(x + 12, y) && M.agua(x - 12, y)) _brilhos.push({ x, y, t: 0, v: irnd(50, 110), w: irnd(3, 11) }); }
  g.fillStyle = ehNoite() ? '#8fb4d8' : '#8ab0b4'; if (!J.rep) _brilhos = _brilhos.filter(b => ++b.t < b.v); for (const b of _brilhos) { const a = Math.sin(b.t / b.v * PI), w = b.w * a; g.globalAlpha = .26 * a; g.fillRect(b.x - X - w / 2 + Math.sin(t * .03 + b.y) * 1.5, meio(b.y - Y), w, .5); g.fillRect(b.x - X - w * .3 + Math.sin(t * .03 + b.y) * 1.5, meio(b.y - Y) + 1.5, w * .5, .5); } g.globalAlpha = 1;
  if (J.chuva > .05) { g.fillStyle = '#a8c4cc'; for (let i = 0; i < J.chuva * 26 * ch_; i++) { const x = rnd(W), y = rnd(H); g.globalAlpha = .28; g.fillRect(x | 0, y | 0, irnd(1, 3), 1); } g.globalAlpha = 1; }
  Imp.marcas(g, X, Y, W, H); for (const x of J.fx) if (x.chao) x.chao(g, x, X, Y);
  // junta tudo o que tem altura e desenha de trás para a frente
  const l = _lista; l.length = 0; const px = P ? P.x : -999, py = P ? P.y : -999;
  for (let j = Y - 40 >> 8; j <= Y + H + 190 >> 8; j++) for (let i = X - 140 >> 8; i <= X + W + 140 >> 8; i++) { const b = M.balde.get(i + ',' + j); if (b) for (const o of b) { const s = o.s, x = o.x - s[4] - X, y = o.y - s[5] - Y; if (x < W && y < H && x + s[2] > 0 && y + s[3] > 0) l.push(o); } }
  for (const o of M.props) { const s = o.s, x = o.x - s[4] - X, y = o.y - s[5] - Y; if (x < W && y < H && x + s[2] > 0 && y + s[3] > 0) l.push(o); }
  Faz.lista(l, X, Y, W, H); Brasil.lista(l, X, Y, W, H); for (const e of J.caido) if (visivel(e, X, Y, W, H)) { e.k = e.y - 6; l.push(e); } for (const e of J.bichos) if (visivel(e, X, Y, W, H)) { sombraDe(g, e, X, Y); e.k = e.y; l.push(e); if (e.gomos) for (const o of e.gomos) { o.k = o.y; l.push(o); } } for (const e of J.gente) if (!e.fora && visivel(e, X, Y, W, H)) { if (!e.deitado) sombra(g, e.x - X, e.y - Y, 9 * (e.esc || 1)); e.k = e.y; l.push(e); } for (const e of J.proj) { sombra(g, e.x - X, e.y - Y, 3); e.k = e.y; l.push(e); }
  if (P && !P.oculto) { sombra(g, P.x - X, P.y - Y, 9); P.k = P.y; l.push(P); } l.sort((a, b) => a.k - b.k);
  for (const o of l) {
    if (o.des) { Imp.des(o, g, o.x - X, o.y - Y); continue; } const s = o.s, x = o.x - X, y = o.y - Y;
    // o que cobre o jogador fica transparente
    if (o.f) { const cobre = o.k > py + 3 && px > o.x - s[4] + s[2] * .12 && px < o.x - s[4] + s[2] * .88 && py - 14 > o.y - s[5] + 6 && py - 26 < o.y - s[5] + s[3]; if (!J.rep) o.a += ((cobre ? .30 : 1) - o.a) * .14; if (o.a > .985) o.a = 1; } g.globalAlpha = o.a;
    if (o.copa || o.mae) { const h = s[3], b = Math.round(h * .66), v = Math.sin(t * .021 + o.x * .013) + J.vento; const d1 = v * .55, d2 = d1 + Math.sin(t * .037 + o.y) * .55, n = Tela.cheio > 1.8 ? 3 : 5; /* a copa balança em fatias: mais em cima, nada perto do tronco */ for (let i = 0; i < n; i++) { const a = Math.round(b * i / n), z = Math.round(b * (i + 1) / n), q = meio(d2 * (1 - i / n) + d1 * (i / n) * (1 - i / n)); _fat[0] = s[0]; _fat[1] = s[1] + a; _fat[2] = s[2]; _fat[3] = z - a + sob; pintar(g, Img[s.fl || 'mato'], _fat, x - s[4] + q, y - s[5] + a); } _fat[0] = s[0]; _fat[1] = s[1] + b; _fat[2] = s[2]; _fat[3] = h - b; pintar(g, Img[s.fl || 'mato'], _fat, x - s[4], y - s[5] + b); }
    else { const by = o.boia ? meio(Math.sin(t * .04) * 1) : 0, tx = o.bal > 0 ? meio(Math.sin(t * 1.6) * 1.4) : 0; if (o.bal > 0 && !J.rep) o.bal--; const q = o.anim ? ARTE.mato[o.anim + (t / 5 | 0) % 6] : s; if (o.som) sombra(g, x, y, o.som[0], o.som[1]); pintar(g, Img[q.fl || 'mato'], q, x - q[4] + tx, y - q[5] + by); }
    if (o.fogo) { const c = ARTE.mato['chama' + (t / 5 | 0) % 8]; g.globalAlpha = 1; des(g, Img.mato, c, x, y + 2); } if (o.alvo) brilhoAlvo(g, o, x, y);
  }
  g.globalAlpha = 1; for (const x of J.fx) if (x.cima) x.cima(g, x, X, Y);
  for (const p of J.part) { g.globalAlpha = p.some ? 1 - p.t / p.v : p.t > p.v - 8 ? (p.v - p.t) / 8 : 1; g.fillStyle = p.cor; const r = p.some === 2 ? p.r * (1 + p.t / p.v) : p.r; ponto(g, p.x - X, p.y - p.z - Y, r); } g.globalAlpha = 1;
  if (J.chuva > .05) { g.strokeStyle = '#b8d0d8'; g.globalAlpha = .26 * J.chuva; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 90 * J.chuva * ch_; i++) { const x = (i * 97 + t * 5.1) % (W + 40) - 20, y = (i * 61 + t * 11.7 + (i % 7) * 40) % (H + 30) - 20; g.moveTo(x, y); g.lineTo(x - 3, y + 9); } g.stroke(); g.globalAlpha = 1; }
  iluminar(g, X, Y, W, H); Arm.visao(g, X, Y); if (Faz.obra) Faz.desObra(g, X, Y);
}
const visivel = (e, X, Y, W, H) => e.x > X - 90 && e.x < X + W + 90 && e.y > Y - 30 && e.y < Y + H + 130;
const sombraDe = (g, e, X, Y) => { if (e.alfa !== undefined && e.alfa < .4) return; sombra(g, e.x - X, e.y - Y, e.r * 1.35 + 2); };
function brilhoAlvo(g, o, x, y) { g.globalAlpha = .5 + Math.sin(J.t * .1) * .25; desCor(g, Img.mato, o.s, x, y, '#ffe9a8', .28); g.globalAlpha = 1; }
function iluminar(g, X, Y, W, H) {
  const q = Tela.gl, w = Tela.luz.width, h = Tela.luz.height; let c = corHora(S ? S.hora : 17.6); const ch = J.chuva; c = [c[0] * (1 - ch * .30), c[1] * (1 - ch * .24), c[2] * (1 - ch * .14)]; { const s = P ? emCerrado() : 0; if (s) c = [c[0] * (1 + .05 * s), c[1] * (1 - .01 * s), c[2] * (1 - .09 * s)]; } const cl = (c[0] + c[1] + c[2]) / 3;
  q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.fillStyle = `rgb(${c.map(v => clamp(Math.round(v * 255), 0, 255)).join(',')})`; q.fillRect(0, 0, w, h);
  const lz = Tela.lz, n = 840 / lz, ox = -(((X + J.t * .22) / lz) % n + n) % n, oy = -(((Y + J.t * .10) / lz) % n + n) % n; q.globalAlpha = clamp(cl * .62, .2, .6); for (let x = ox; x < w; x += n) for (let y = oy; y < h; y += n) q.drawImage(_nuvem, x, y, n, n); q.globalAlpha = 1;
  q.globalCompositeOperation = 'lighter'; const L = J.luzes, esc = clamp(1.25 - cl, .12, 1); for (let i = 0; i < L.length; i += 5) { const r = L[i + 2] / lz; q.globalAlpha = clamp(L[i + 4] * esc, 0, 1); q.drawImage(halo(L[i + 3]), (L[i] - X) / lz - r, (L[i + 1] - Y) / lz - r * .86, r * 2, r * 1.72); } q.globalAlpha = 1;
  // o escurecido das bordas entra na própria luz
  if (!Tela.vin) { const c = Tela.vin = document.createElement('canvas'); c.width = 160; c.height = 100; const v = c.getContext('2d'), d = v.createRadialGradient(80, 48, 34, 80, 50, 104); d.addColorStop(0, 'rgba(4,8,6,0)'); d.addColorStop(1, 'rgba(4,8,6,.50)'); v.fillStyle = d; v.fillRect(0, 0, 160, 100); } q.globalCompositeOperation = 'source-over'; q.drawImage(Tela.vin, 0, 0, w, h);
  g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(Tela.luz, 0, 0, w * lz, h * lz);
  // feixes de sol entre as copas, de manhã e à tarde
  g.globalCompositeOperation = 'lighter'; if (cl > .6 && ch < .5) { const m = 420, a = clamp(1 - Math.abs(S ? (S.hora < 12 ? S.hora - 8 : S.hora - 16.4) : 0) / 3.4, 0, 1) * .42 * (1 - ch * 2); if (a > .02) { g.globalAlpha = a; const fx = -((X * 1.15 - J.t * .03) % m + m) % m, fy = -((Y * 1.15) % m + m) % m; g.imageSmoothingEnabled = Tela.liso; for (let x = fx; x < W; x += m) for (let y = fy; y < H; y += m) g.drawImage(_feixe, Math.round(x), Math.round(y), m, m); g.imageSmoothingEnabled = true; } }
  for (let i = 0; i < L.length; i += 5) if (L[i + 4] > .9) { const r = L[i + 2] * .55; g.globalAlpha = .13 * (.5 + esc); g.drawImage(halo(L[i + 3]), L[i] - X - r, L[i + 1] - Y - r, r * 2, r * 2); }
  for (const p of J.part) if (p.brilha) { g.globalAlpha = p.t > p.v - 8 ? (p.v - p.t) / 8 : 1; g.fillStyle = p.cor; ponto(g, p.x - X, p.y - p.z - Y, p.r); } for (const x of J.fx) if (x.brilho) x.brilho(g, x, X, Y);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function apresentar() {
  const f = Tela.gf, k = Tela.k, q = k / Tela.R; f.globalAlpha = 1; if (Tela.direto) f.setTransform(1, 0, 0, 1, 0, 0); else if (!Tela.nit || !Nit.passa(f, Tela.cena, Math.round((cam.x - camQ(cam.x)) * k), Math.round((cam.y - camQ(cam.y)) * k), q)) { if (Tela.direto) return; f.imageSmoothingEnabled = true; f.drawImage(Tela.cena, -Math.round((cam.x - camQ(cam.x)) * k), -Math.round((cam.y - camQ(cam.y)) * k), Tela.cena.width * q, Tela.cena.height * q); }
  if (P && P.hp < P.max * .3 && !P.morta) { f.fillStyle = `rgba(120,16,8,${.10 + Math.sin(J.t * .09) * .05})`; f.fillRect(0, 0, Tela.final.width, Tela.final.height); }
  for (const x of J.fx) if (x.tela) x.tela(f, x, Tela.final.width, Tela.final.height);
  // textos em cima, na resolução cheia
  f.textAlign = 'center'; f.lineJoin = 'round'; for (const x of J.txt) { const pq = x.a < 9 ? 1 + .85 * (1 - x.a / 9) ** 2 : 1, tam = Math.round((x.g > 1 ? 16 : 12) * Tela.kt * pq); f.font = `${tam}px Bahiana, sans-serif`; f.globalAlpha = x.a > 34 ? (50 - x.a) / 16 : 1; const X = (x.x - cam.x) * k, Y = (x.y - cam.y) * k; f.lineWidth = 2.6 * Tela.kt; f.strokeStyle = '#12100c'; f.strokeText(x.t, X, Y); f.fillStyle = x.cor; f.fillText(x.t, X, Y); } f.globalAlpha = 1;
  barrasDeVida(f, k);
}
function barrasDeVida(f, k) { Arsenal.barra(f, k); for (const e of J.bichos) { if (e.morto || e === J.chefe || e.hp >= e.max || J.t - (e.dorT || -999) > 260) continue; const w = 26, x = (e.x - cam.x - w / 2) * k, y = (e.y - cam.y - e.alt - 8) * k; f.fillStyle = '#12100c'; f.fillRect(x - k, y - k, (w + 2) * k, 4 * k); f.fillStyle = '#5a1c14'; f.fillRect(x, y, w * k, 2 * k); f.fillStyle = e.venenoT > 0 ? '#8a5ac0' : '#d0543a'; f.fillRect(x, y, w * k * clamp(e.hp / e.max, 0, 1), 2 * k); } }
/* até onde a câmera vai: na Amazônia o mundo tem uma largura, no Cerrado tem outra */
const limCam = () => !P || P.y < 3640 ? [0, 0, MAPA.W, 4096] : [1536, 0, MAPA.W, MAPA.H];
function camera(ja) {
  const lx = P.est === 'livre' ? P.vx * 14 : 0, ly = P.est === 'livre' ? P.vy * 10 : 0; cam.ax = lerp(cam.ax, lx, .03); cam.ay = lerp(cam.ay, ly, .03); let x = P.x + cam.ax - Tela.VW / 2, y = P.y - 20 + cam.ay - Tela.VH / 2; if (J.foco) { x = lerp(x, J.foco.x - Tela.VW / 2, .55); y = lerp(y, J.foco.y - 30 - Tela.VH / 2, .55); }
  const q = ja ? 1 : .09; const [lx0, ly0, lx1, ly1] = limCam(); cam.x = lerp(cam.x, clamp(x, lx0, lx1 - Tela.VW), q); cam.y = lerp(cam.y, clamp(y, ly0, ly1 - Tela.VH), q); if (J.tremor > .3) { cam.x += rnd(-1, 1) * J.tremor * .5; cam.y += rnd(-1, 1) * J.tremor * .5; J.tremor *= .87; }
}
