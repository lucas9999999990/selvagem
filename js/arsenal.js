'use strict';
/* ============================================================
   ARSENAL: seis armas novas, seis amuletos novos e os raios da chuva.
   Para mudar força, preço ou receita, mexa em ARMAS, ROUPAS, RECEITAS e LOJAS logo abaixo.
   ============================================================ */

/* ------------------------ Armas ------------------------ */
Object.assign(ARMAS, {
  gemeas: { nome: 'Peixeiras gêmeas', classe: 'dupla', dano: 26, alc: 33, arco: 115, fol: 5, d: 'Uma em cada mão. Cada corte seguido aumenta o sangramento, até seis vezes.', pesado: 'Dança: três giros cortando em volta, sem parar de andar.' },
  borduna: { nome: 'Borduna', classe: 'borduna', dano: 37, alc: 41, arco: 105, fol: 16, d: 'Pesada. Quebra a defesa e joga longe. Racha pedra e tronco.', pesado: 'Tacada: arremessa o inimigo. Se ele bater em alguma coisa, dói de novo e atordoa.' },
  chicote: { nome: 'Chicote de sucuri', classe: 'chicote', dano: 25, alc: 100, arco: 30, fol: 8, d: 'Alcança longe, e a ponta dói 40% mais. O terceiro golpe puxa o inimigo.', pesado: 'Laço: puxa o alvo até você. Se ele for grande, puxa você até ele.' },
  foice: { nome: 'Foice do canavial', classe: 'foice', dano: 31, alc: 48, arco: 200, fol: 12, d: 'Corta tudo na frente e colhe roça pronta, fibra e erva. Derruba na hora quem está quase caindo.', pesado: 'Ceifada: corta em volta. Cada inimigo acertado cura 2% da sua vida.' },
  garrucha: { nome: 'Garrucha', classe: 'garrucha', dano: 60, alc: 250, arco: 10, fol: 4, d: 'Um tiro forte, que atravessa dois. Demora a carregar, gasta chumbo e o barulho espanta os bichos.', pesado: 'Chumbo grosso: sete bolinhas espalhadas, para quem está perto.' },
  tupa: { nome: 'Machado de Tupã', classe: 'machado', dano: 46, alc: 41, arco: 105, fol: 15, mitico: 1, raio: 1, d: 'Peça mítica. Cada golpe solta um raio que pula para mais dois inimigos.', pesado: 'Rachador: golpe no chão que atordoa, e um raio cai junto.', mestre: 'Tempestade: por quatro segundos, raios caem em quem estiver perto. Precisa de dez segundos para voltar.' }
});
Object.assign(CLASSE, {
  dupla: { golpes: [['a', 13], ['b', 13], ['a', 12], ['b', 12], ['c', 20]], mult: [.7, .7, .75, .8, 1.35], som: 'corte', passo: 1.7, pesado: { dur: 44, mult: .95, fol: 22 } },
  borduna: { golpes: [['a', 33], ['b', 31], ['c', 42]], mult: [1, 1.05, 1.9], emp: [3.6, 3.6, 5.5], som: 'pesado', passo: 1.2, pesado: { dur: 38, mult: 2.3, fol: 27 } },
  chicote: { golpes: [['a', 24], ['b', 24], ['c', 30]], mult: [.95, 1, 1.5], som: 'estocada', passo: .5, pesado: { dur: 34, mult: 1.5, fol: 22 } },
  foice: { golpes: [['a', 27], ['a', 25], ['c', 34]], mult: [1, 1.05, 1.6], som: 'pesado', passo: 1.4, pesado: { dur: 36, mult: 2, fol: 25 } },
  garrucha: { pesado: { dur: 30, mult: .85, fol: 14 } }
});
Object.assign(MESTRE, {
  dupla: 'Chuva de lâminas: no fim da dança, oito facas voam para todos os lados.', borduna: 'Estrondo: a tacada solta uma onda de choque que atordoa em volta.', chicote: 'Ninho de sucuri: o chicote gira e puxa todo mundo para perto, preso.',
  foice: 'Lua cheia: a foice sai voando, corta tudo no caminho e volta para a sua mão.', garrucha: 'Dois canos: dá dois tiros antes de recarregar.'
});
Object.assign(COR_ARMA, { gemeas: '#ffe2d0', borduna: '#ffd8a0', foice: '#e4f4ff', tupa: '#8ad0ff' });
Object.assign(ITENS, {
  chumbo: { nome: 'Chumbo', tipo: 'municao', v: 1, d: 'Bala da garrucha. Derreta ferro na fogueira ou compre na forja do Mestre Tobias.' },
  centelha: { nome: 'Centelha de raio', tipo: 'material', v: 40, d: 'Quando chove, caem raios. Onde o raio cai, fica uma centelha.' }
});

/* ------------------------ Amuletos ------------------------ */
Object.assign(ROUPAS, {
  a_pataca: { nome: 'Pataca antiga', slot: 'amuleto', d: 'Cada golpe certo gasta 1 moeda e dói 20% mais.' },
  a_velha: { nome: 'Dente da onça-velha', slot: 'amuleto', d: 'Cada inimigo vencido deixa seus golpes 4% mais fortes, até 40%. Apanhou, volta ao começo.' },
  a_guizo: { nome: 'Guizo de cascavel', slot: 'amuleto', d: 'Esquivar no instante do golpe deixa todos os inimigos na metade da velocidade por um tempo.' },
  a_fita: { nome: 'Fita do Bonfim', slot: 'amuleto', d: 'São três nós. Cada um segura um golpe forte e desata. De manhã, os nós voltam.' },
  a_corisco: { nome: 'Pedra de corisco', slot: 'amuleto', d: 'Acerto crítico chama um raio em cima do inimigo.' },
  a_sino: { nome: 'Sino do vaqueiro', slot: 'amuleto', d: 'Seu companheiro ataca com o dobro da força, mais rápido, e atrapalha quem ele ataca.' }
});

/* ------------------------ Onde conseguir ------------------------ */
RECEITAS.push({ id: 'chumbo', onde: 'fogo', q: 8, p: { ferro: 1 } }, { id: 'chicote', onde: 'bancada', q: 1, p: { couro: 14, presa: 6, fibra: 12 } }, { id: 'tupa', onde: 'bancada', q: 1, p: { centelha: 5, pedraraio: 6, ferro: 15, madeira: 10 } }, { id: 'a_corisco', onde: 'bancada', q: 1, p: { centelha: 2, pedraraio: 2, fibra: 4 } });
LOJAS.canoas.l.push(['gemeas', 900]); LOJAS.urucum.l.push(['borduna', 1200]); LOJAS.arraial.l.push(['foice', 1500]); LOJAS.tambor.l.push(['garrucha', 3000], ['chumbo', 26, 10], ['a_fita', 1800]); LOJAS.andarilho.l.push(['a_pataca', 2000], ['chumbo', 30, 10]); LOJAS.zeca.l.push(['a_sino', 1200]);
const ONDE_ACHAR = {
  gemeas: 'Banca da Marlene, na Vila das Canoas: 900 moedas', borduna: 'Banca do Moaci, na Aldeia Urucum: 1.200 moedas', foice: 'Venda da Dalva, no Arraial do Buriti: 1.500 moedas', garrucha: 'Forja do Mestre Tobias, no Quilombo do Tambor: 3.000 moedas', chicote: 'Faça na bancada, com couro, presa e fibra', tupa: 'Faça na bancada, com 5 centelhas de raio. Elas caem quando chove',
  a_pataca: 'Zé Tropeiro e os outros andarilhos da estrada: 2.000 moedas', a_sino: 'Madeireira do Zeca, no Arraial do Buriti: 1.200 moedas', a_fita: 'Forja do Mestre Tobias, no Quilombo do Tambor: 1.800 moedas', a_guizo: 'Às vezes cai da cascavel, no Cerrado', a_velha: 'Às vezes cai de bicho ancião, aquele de cor estranha', a_corisco: 'Faça na bancada, com 2 centelhas de raio'
};

/* ------------------------ Raio ------------------------ */
const RAIO_H = 380;
function folhaRaio(v) {
  return Forno.pega('raio' + v, 120, RAIO_H, g => {
    const linha = (x, y, x1, y1, n, j) => { const l = [[x, y]]; for (let i = 1; i <= n; i++) l.push([lerp(x, x1, i / n) + (i < n ? rnd(-j, j) : 0), lerp(y, y1, i / n) + (i < n ? rnd(-6, 6) : 0)]); return l; }, tr = linha(60 + rnd(-26, 26), 0, 60, RAIO_H - 2, 13, 15), gal = []; for (const i of [3, 6, 9]) { const [x, y] = tr[i], s = rnd() < .5 ? -1 : 1; gal.push(linha(x, y, clamp(x + s * rnd(24, 46), 6, 114), y + rnd(34, 70), 4, 7)); }
    g.lineJoin = g.lineCap = 'round'; for (const [w, c, a] of [[13, '#4a90ff', .16], [7, '#7ac4ff', .34], [3.6, '#c4ecff', .8], [1.7, '#ffffff', 1]]) { g.strokeStyle = c; g.globalAlpha = a; for (const [l, m] of [[tr, 1], ...gal.map(q => [q, .5])]) { g.lineWidth = w * m; g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }
  });
}
/* um raio cai do céu. fn recebe cada inimigo atingido */
function raioCai(x, y, r, fn, f = 1) {
  const v = irnd(0, 3), im = folhaRaio(v), pinta = (g, q, X, Y, m) => { g.globalAlpha = m * (q.t < 3 ? 1 : (q.t & 1 ? .35 : .85) * (1 - q.t / q.d)); g.imageSmoothingEnabled = true; g.drawImage(im, x - X - 60, y - Y - RAIO_H + 4); g.imageSmoothingEnabled = Tela.liso; g.globalAlpha = 1; };
  J.fx.push({ t: 0, d: 12, cima: (g, q, X, Y) => pinta(g, q, X, Y, 1), brilho: J.op.leve || Imp.fraco ? null : (g, q, X, Y) => pinta(g, q, X, Y, .7), tela(g, q, W, H) { if (q.t > 4 || J.op.tremor === false) return; g.fillStyle = `rgba(190,226,255,${.16 * f * (1 - q.t / 5)})`; g.fillRect(0, 0, W, H); } });
  if (Math.abs(x - P.x) < 700) Som.fx('trovao', f); tremer(3.4 * f); luz(x, y - 20, 230, '#b4dcff', 1); onda(x, y, r * 1.2, '#b4e4ff'); Imp.marca(x, y, 'racha', 10 * f); faiscas(x, y, 4, 16, ['#a8e4ff', '#ffffff', '#ffe460'], 3, { brilha: 1 });
  for (const e of J.bichos.slice()) if (!e.morto && !e.caido && !(e.agua && oculto(e)) && dist(e.x, e.y, x, y) < r + e.r) fn(e);
}
/* faísca que pula de um inimigo para outro */
function elo(x0, y0, x1, y1) { const l = [[x0, y0]]; for (let i = 1; i < 6; i++) l.push([lerp(x0, x1, i / 6) + rnd(-7, 7), lerp(y0, y1, i / 6) + rnd(-7, 7)]); l.push([x1, y1]); J.fx.push({ t: 0, d: 9, cima(g, q, X, Y) { g.lineJoin = 'round'; for (const [w, c, a] of [[4.5, '#5aaaff', .4], [1.6, '#ffffff', .95]]) { g.globalAlpha = a * (1 - q.t / q.d); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x - X, y - Y) : g.moveTo(x - X, y - Y)); g.stroke(); } g.globalAlpha = 1; } }); }

/* ------------------------ Coisas que voam ------------------------ */
class FacaVoa {
  constructor(a, id, mult) { Object.assign(this, { x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 11, a, id, mult, t: 0 }); }
  tick() { this.t++; for (let i = 0; i < 2; i++) { this.x += Math.cos(this.a) * 3.6; this.y += Math.sin(this.a) * 3.3; for (const e of J.bichos) if (!e.morto && !oculto(e) && dist(e.x, e.y, this.x, this.y) < e.r + 6) { ferir(e, this.mult, { A: ARMAS[this.id], id: this.id, tipo: 'golpe', emp: 1, voa: 1 }); return false; } if (M.solido(this.x, this.y) && !M.agua(this.x, this.y)) { Som.fx('crava', .4); return false; } } return this.t < 22; }
  des(g, x, y) { sombraTiro(g, x, y, this.a, 8); desTiro(g, 'faca', x, y - 20, this.a + this.t * .9); }
}
class FoiceVoa {
  constructor(a, id, mult) { Object.assign(this, { x: P.x, y: P.y, a, id, mult, t: 0, ac: new Set() }); }
  tick() {
    this.t++; const ida = this.t < 26; if (this.t === 26) this.ac.clear(); if (ida) { const v = 8.4 * (1 - this.t / 30); this.x += Math.cos(this.a) * v; this.y += Math.sin(this.a) * v * .92; } else { const q = Math.atan2(P.y - this.y, P.x - this.x), v = Math.min(9, (this.t - 24) * .55); this.x += Math.cos(q) * v; this.y += Math.sin(q) * v; if (dist(this.x, this.y, P.x, P.y) < 16) { Som.fx('pega'); return false; } }
    if (this.t % 9 === 0) Som.fx('esquiva', .5); if (this.t % 2 === 0) part(this.x + rnd(-14, 14), this.y + rnd(-8, 8), { z: 16, g: 0, cor: escolha(['#e4f4ff', '#ffffff', '#c8dce8']), v: 14, brilha: 1 }); for (const e of J.bichos.slice()) if (!e.morto && !this.ac.has(e) && !oculto(e) && dist(e.x, e.y, this.x, this.y) < e.r + 26) { this.ac.add(e); ferir(e, this.mult, { A: ARMAS[this.id], id: this.id, tipo: 'golpe', emp: .6, voa: 1 }); } return this.t < 110;
  }
  des(g, x, y) { const s = ARTE.ui.i_foice; g.save(); g.translate(x, y - 18); g.scale(1, .82); g.globalAlpha = .22; g.fillStyle = '#e4f4ff'; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.globalAlpha = 1; g.rotate(this.t * .62); g.imageSmoothingEnabled = true; pintar(g, Img.icones5, s, -23, -23, 46, 46); g.restore(); g.imageSmoothingEnabled = Tela.liso; }
}

/* ------------------------ Golpes ------------------------ */
const Arsenal = {
  /* ---------- chicote ---------- */
  // a corda sai da mão, faz a onda, estala na ponta e volta
  corda(ang, alc, lado, op = {}) {
    const p = P, d = op.d || 15; J.fx.push({ t: 0, d, cima: (g, q, X, Y) => {
      const k = q.t / d, a = ang + (op.gira ? k * TAU * 1.15 : 0), e = op.gira ? Math.min(1, k * 5, (1 - k) * 5) : k < .5 ? sai3(Math.min(1, k * 2.3)) : 1 - (k - .5) * 1.7, L = alc * Math.max(.12, e), bx = p.x - X + Math.cos(a) * 11, by = p.y - Y - 21 + Math.sin(a) * 8, on = lado * (op.gira ? 20 : 26) * (1 - Math.min(1, k * 1.9)) + (op.gira ? lado * 14 : 0), pt = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14, s = Math.sin(u * PI) * on + Math.sin(u * 9 - q.t * .9) * 2.4 * u * (1 - k), l = L * u; pt.push([bx + Math.cos(a) * l - Math.sin(a) * s, by + Math.sin(a) * l * .9 + Math.cos(a) * s * .8 + u * u * 12]); }
      g.lineCap = g.lineJoin = 'round'; for (const [w, c, tr] of [[5.6, '#12180a'], [4, '#4c6222'], [3.6, '#8c9c48', [2.6, 2.4]], [1.1, '#d8e49c', [1.4, 3.6]]]) { g.strokeStyle = c; g.setLineDash(tr || []); if (tr) g.lineCap = 'butt'; else g.lineCap = 'round'; for (const [de, ate, f] of [[0, 7, 1], [7, 14, .62]]) { g.lineWidth = w * f; g.beginPath(); for (let i = de; i <= ate; i++) i === de ? g.moveTo(...pt[i]) : g.lineTo(...pt[i]); g.stroke(); } } g.setLineDash([]); { const [x, y] = pt[14], [x0, y0] = pt[13], t = Math.atan2(y - y0, x - x0), c = Math.cos(t), z = Math.sin(t); g.beginPath(); g.moveTo(x + c * 7, y + z * 7); g.lineTo(x - z * 2.4, y + c * 2.4); g.lineTo(x + z * 2.4, y - c * 2.4); g.closePath(); g.fillStyle = '#d2dee4'; g.strokeStyle = '#14181c'; g.lineWidth = 1; g.fill(); g.stroke(); }
      if (!op.gira && k > .3 && k < .62) { g.globalAlpha = .9; g.fillStyle = '#ffffff'; const [x, y] = pt[14], r = 7 * (1 - (k - .3) / .32); g.beginPath(); for (let i = 0; i < 8; i++) { const t = i / 8 * TAU, R = i & 1 ? r * .32 : r; g.lineTo(x + Math.cos(t) * R, y + Math.sin(t) * R); } g.fill(); g.globalAlpha = 1; } g.lineCap = 'butt';
    } }); Som.fx('estalo', op.gira ? 1.3 : 1);
  },
  puxa(e, f, ate = 24) { const d = dist(e.x, e.y, P.x, P.y), a = Math.atan2(P.y - e.y, P.x - e.x), v = Math.min(f, Math.max(0, d - ate) / 5) / Math.max(1, (e.peso || 1) * .6); e.kx += Math.cos(a) * v; e.ky += Math.sin(a) * v; },

  /* ---------- garrucha ---------- */
  canos() { return nivelDe('garrucha') >= 5 ? 2 : 1; },
  carga() { return P.tiros === undefined ? P.tiros = this.canos() : P.tiros; },
  tempo() { return Math.round((nivelDe('garrucha') >= 3 ? 76 : 90) * (1 - hb('recarga')) / Arm.ritmo()); },
  pode(n = 1) { if (qtd('chumbo') < n) { UI.aviso(n > 1 && qtd('chumbo') ? 'O chumbo grosso gasta 2 chumbos.' : 'Sem chumbo. Derreta ferro na fogueira ou compre na forja.'); Som.fx('nao'); return false; } if (this.carga() < 1) { Som.fx('nao', .5); return false; } return true; },
  // um tiro em linha reta: atravessa até n inimigos e para na pedra
  bala(a, alc, mult, n) {
    const x0 = P.x + Math.cos(a) * 16, y0 = P.y + Math.sin(a) * 13, L = alc * ((usa('e', 'harpia') ? 1.25 : 1) + hb('alcance')), ac = new Set(); let x = x0, y = y0, d = 0; for (; d < L; d += 5) { x = x0 + Math.cos(a) * d; y = y0 + Math.sin(a) * d * .92; if (M.solido(x, y) && !M.agua(x, y)) { faiscas(x, y, 20, 5, ['#c8c0a8', '#ffe0a0'], 1.6); break; } for (const e of J.bichos) if (!e.morto && !ac.has(e) && !oculto(e) && dist(e.x, e.y, x, y) < e.r + 5) { ac.add(e); ferir(e, mult, { A: ARMAS.garrucha, id: 'garrucha', tipo: 'flecha', emp: 3.4, ang: a }); if (ac.size >= n) { d = 1e9; break; } } }
    J.fx.push({ t: 0, d: 7, cima(g, q, X, Y) { g.globalAlpha = (1 - q.t / 7) * .9; g.strokeStyle = '#fff2c8'; g.lineWidth = n > 1 ? 2 : 1.1; g.beginPath(); g.moveTo(x0 - X, y0 - 24 - Y); g.lineTo(x - X, y - 20 - Y); g.stroke(); g.globalAlpha = 1; } }); return ac;
  },
  fogo(f) {
    const a = P.ang, x = P.x + Math.cos(a) * 24, y = P.y + Math.sin(a) * 20; Som.fx('tiro', 1.7 * f); tremer(3.4 * f); Imp.chute(a + PI, 3.4 * f); luz(x, y - 24, 170, '#ffd890', 1); P.kx -= Math.cos(a) * 1.8 * f; P.ky -= Math.sin(a) * 1.6 * f; Imp.estouro(x, y - 24, a, .95 * f, '#ffcf6a');
    for (let i = 0; i < 12; i++) part(x, y, { z: 24, vx: Math.cos(a) * rnd(.4, 3) + rnd(-.6, .6), vy: Math.sin(a) * rnd(.4, 2.6) + rnd(-.5, .5), vz: rnd(-.1, .5), g: 0, cor: escolha(['#d8d4c8', '#a8a498', '#ffe0a0']), r: irnd(3, 7), v: irnd(22, 48), some: 2 });
    for (const e of J.bichos) if (!e.morto && !e.mestre && !e.elite && !e.gente && !e.agua && !e.pacifico && e.dP < 240) { e.notar(1); if (chance(.6)) { e.medo = Math.max(e.medo || 0, 56); } }
  },
  gasta(n) { tirar('chumbo', n); P.tiros = this.carga() - 1; P.recT = P.tiros > 0 ? Math.round(this.tempo() * 1.3) : this.tempo(); P.recN = P.recT; UI.sujo = 1; },
  atira(p) { if (!this.pode()) { p.muda('livre'); return; } p.ang = p.mira(); p.gasta(ARMAS.garrucha.fol); p.muda('dispara'); },
  // risco embaixo do herói enquanto recarrega
  barra(f, k) { if (!P || !(P.recT > 0) || armaAtual() !== 'garrucha' || P.est === 'morta') return; const w = 24, x = (P.x - cam.x - w / 2) * k, y = (P.y - cam.y + 9) * k; f.fillStyle = '#12100c'; f.fillRect(x - k, y - k, (w + 2) * k, 4 * k); f.fillStyle = '#f0d890'; f.fillRect(x, y, w * k * (1 - P.recT / (P.recN || 1)), 2 * k); },

  /* ---------- foice ---------- */
  ceifa(alc, arco, ang) {
    const dentro = (x, y) => { const d = dist(x, y, P.x, P.y); return d < alc && (d < 16 || Math.abs(difAng(Math.atan2(y - P.y, x - P.x), ang)) < arco / 2); }; let n = 0;
    if (S.faz && Faz.ativo) { const l = S.faz.c.filter(c => c.t === 'canteiro' && Faz.pronto(c) && dentro(FZ.x + (c.x + .5) * QX, FZ.y + (c.y + .5) * QY)); if (l.length) { Faz.colhido(l); n += l.length; } }
    for (const o of M.nos.slice()) if (o.cheio && ['fibra', 'erva', 'urucum'].includes(o.no) && dentro(o.x, o.y)) { colherJa(o); n++; } if (n) Som.fx('folha', 1.3);
  },

  /* ---------- golpe pesado de cada classe nova. k vai de 0 a 1 ---------- */
  pesado: {
    dupla(p, a, k) { p.ang = a.ang + k * TAU * 3; const v = Math.floor(k * 3); if (v !== a.volta) { a.volta = v; a.ac = new Set(); Som.fx('corte', .9 + v * .12); } if (k > .05 && k < .95) p.acertar(a, a.A.alc + 9, TAU); if (p.t % 5 === 0) p.rastro({ ...a, ang: p.ang }, a.A.alc + 6, .7); p.andar(1.15); if (a.mestre && !a.fim && k > .9) { a.fim = 1; Som.fx('flecha', 1.4); for (let i = 0; i < 8; i++) J.proj.push(new FacaVoa(a.ang + i / 8 * TAU, a.id, a.mult * 1.15)); } },
    borduna(p, a, k) {
      if (k < .4) mover(p, Math.cos(a.ang) * 1.5, Math.sin(a.ang) * 1.3); if (p.t === Math.round(a.dur * .34)) { Som.fx('pesado', 1.3); p.rastro({ ...a, A: { ...a.A, arco: 150 }, an: 'b' }, a.A.alc + 14, 1.1); }
      if (k > .34 && k < .6) { const n = a.ac.size; p.acertar(a, a.A.alc + 12, 2.5); if (a.ac.size > n) for (const e of a.ac) if (e instanceof Bicho && !e.voaA) { e.voaA = 1; e.rota = null; Arsenal.voando.push({ e, t: 0, x: e.x, y: e.y, d: danoArma(a.id) * .9 }); } }
      if (a.mestre && p.t === Math.round(a.dur * .46)) { const x = p.x + Math.cos(a.ang) * 24, y = p.y + Math.sin(a.ang) * 20; Som.fx('tremor', 1.1); tremer(6); onda(x, y, 110, '#ffd8a0'); onda(x, y, 74, '#fff4d8'); poeira(x, y, 24, 2.8); Imp.marca(x, y, 'racha', 20); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !a.ac.has(e) && dist(e.x, e.y, x, y) < 104 + e.r) { ferir(e, a.mult * .7, { ...a, ac: null, emp: 4 }); if (!e.morto) e.atordoar(e.mestre ? 24 : 80); } }
    },
    chicote(p, a, k) {
      if (p.t === Math.round(a.dur * .26)) {
        if (a.mestre) { Arsenal.corda(a.ang, 128, 1, { gira: 1, d: 24 }); Som.fx('silvo'); tremer(3); let i = 0; for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !oculto(e) && dist(e.x, e.y, p.x, p.y) < 132 + e.r) { ferir(e, a.mult * 1.1, { ...a, ac: null, emp: .1 }); if (!e.morto) { Arsenal.puxa(e, 16, 26 + i++ % 3 * 5); e.prender(e.mestre ? 60 : 110); } } return; }
        const alvo = maisPerto(176, null, .8) || maisPerto(120, null, 1.6); Arsenal.corda(alvo ? a.ang = p.ang = Math.atan2(alvo.y - p.y, alvo.x - p.x) : a.ang, alvo ? dist(alvo.x, alvo.y, p.x, p.y) : 150, 1, { d: 20 }); if (!alvo) return; ferir(alvo, a.mult, { ...a, ac: null, emp: .1 }); if (alvo.morto) return;
        if (alvo.mestre || alvo.peso > 3) { const d = Math.max(0, dist(alvo.x, alvo.y, p.x, p.y) - alvo.r - 22) / 5.6; p.kx += Math.cos(a.ang) * d; p.ky += Math.sin(a.ang) * d; p.inv = Math.max(p.inv, 18); } else { Arsenal.puxa(alvo, 24, 26); alvo.atordoar(60); texto(alvo.x, alvo.y - alvo.alt - 8, 'Laçado', '#d8e49c'); }
      }
    },
    foice(p, a, k) {
      p.ang = a.ang + k * TAU; if (k > .12 && k < .85) p.acertar(a, a.A.alc + 14, TAU); if (p.t % 6 === 0) p.rastro({ ...a, ang: p.ang }, a.A.alc + 12, .8); p.andar(.6); if (p.t === Math.round(a.dur * .45)) Arsenal.ceifa(a.A.alc + 26, TAU, 0);
      if (a.mestre && !a.voou && k > .8) { a.voou = 1; Som.fx('esquiva', 1.4); J.proj.push(new FoiceVoa(p.mira(), a.id, a.mult * .8)); }
    },
    garrucha(p, a) { p.ang = p.mira(); if (p.t !== 7) return; if (!Arsenal.pode(2)) { p.muda('livre'); return; } for (let i = 0; i < 7; i++) Arsenal.bala(p.ang + (i / 6 - .5) * .72, 118, a.mult, 1); Arsenal.fogo(1.25); Arsenal.gasta(2); }
  },
  voando: [],

  /* ---------- o que muda no dano ---------- */
  mult(e, d, a) {
    const A = a.A; if (a.direto !== undefined) return d; if (A && A.classe === 'chicote' && a.tipo === 'golpe' && dist(e.x, e.y, P.x, P.y) > 62) { d *= 1.4; faiscas(e.x, e.y, e.alt * .5, 4, ['#ffffff', '#f4f0c8'], 2, { brilha: 1 }); }
    if (usaAm('a_velha') && P.velha > 0) d *= 1 + P.velha * .04; if (usaAm('a_pataca') && S.moedas > 0) { S.moedas--; d *= 1.2; UI.sujo = 1; if (chance(.5)) part(e.x, e.y, { z: e.alt * .6, vx: rnd(-1.4, 1.4), vz: rnd(1.4, 2.6), cor: '#ffd84a', r: 2, v: 26, brilha: 1 }); } return d;
  },
  /* ---------- depois de cada golpe certo ---------- */
  feriu(e, d, a, crit) {
    const A = a.A; if (A && !e.morto) {
      if (A.classe === 'dupla') { e.corteN = Math.min(6, (e.corteT > J.t ? e.corteN : 0) + 1); e.corteT = J.t + 240; e.sangraT = 210; e.sangraD = danoArma('gemeas') * .055 * e.corteN * J.C.inst; if (e.corteN === 6 && !(e.corteA > J.t)) { e.corteA = J.t + 240; texto(e.x, e.y - e.alt - 14, 'Sangrando muito', '#ff7a6a'); } }
      else if (A.classe === 'borduna') { if (!(e.frac > 1.25)) { if (!e.frac) texto(e.x, e.y - e.alt - 14, 'Defesa quebrada', '#e8e4a0'); e.frac = 1.25; } e.fracT = Math.max(e.fracT || 0, 240); }
      else if (A.classe === 'chicote' && a.i === 2 && !e.mestre) this.puxa(e, 9);
      else if (A.classe === 'foice' && !e.mestre && !e.elite && e.hp > 0 && e.hp < e.max * .18) { texto(e.x, e.y - e.alt - 14, 'Ceifado', '#e4f4ff', 2); e.hp = 0; }
    }
    if (A && A.classe === 'foice' && a.tipo === 'pesado' && P.hp < P.max && (a.cura = (a.cura || 0) + 1) <= 6) { P.hp = Math.min(P.max, P.hp + P.max * .02); UI.sujo = 1; part(e.x, e.y, { z: 20, vx: (P.x - e.x) / 24, vy: (P.y - e.y) / 24, g: 0, at: 1, cor: '#b4e87a', r: 2, v: 22, brilha: 1 }); }
    if (A && A.raio && !(P.raioT > J.t)) { P.raioT = J.t + 16; let de = e; const ja = new Set([e]); for (let i = 0; i < (crit ? 3 : 2); i++) { let m = null, md = 124; for (const q of J.bichos) if (!q.morto && !q.caido && !ja.has(q) && !oculto(q) && !q.pacifico && q.tipo !== 'gomo') { const l = dist(q.x, q.y, de.x, de.y); if (l < md) { md = l; m = q; } } if (!m) break; ja.add(m); elo(de.x, de.y - de.alt * .5, m.x, m.y - m.alt * .5); de = m; ferir(m, 0, { direto: danoArma() * .42, tipo: 'raio' }); } luz(e.x, e.y - 20, 90, '#a8d8ff', .9); }
    if (crit && usaAm('a_corisco') && !(P.corT > J.t)) { P.corT = J.t + 50; const x = e.x, y = e.y; J.fx.push({ t: 0, d: 6, fim: () => raioCai(x, y, 38, q => ferir(q, 0, { direto: danoArma() * .85, tipo: 'raio' }), .7) }); }
  },
  matou(e) {
    if (!e.B.foge && !e.semXP && usaAm('a_velha')) { P.velha = Math.min(10, (P.velha || 0) + 1); texto(P.x, P.y - 56, `+${P.velha * 4}% de dano`, '#ffd070'); UI.sujo = 1; }
    const da = (id, c) => { if (!S.pecas.includes(id) && chance(c)) ganhar(id); }; if (e.tipo === 'cascavel') da('a_guizo', .2); if (e.elite) da('a_velha', .35);
  },
  apanhou() { if (P.velha > 0) { if (usaAm('a_velha')) texto(P.x, P.y - 58, 'Perdeu o embalo', '#c8b890'); P.velha = 0; } },
  /* nó da fita: segura um golpe forte */
  nos() { if (!S.fita || S.fita.d !== S.dia) S.fita = { d: S.dia, n: 3 }; return S.fita; },
  segura(d) { if (!usaAm('a_fita') || d < P.max * .12) return false; const f = this.nos(); if (f.n < 1) return false; f.n--; P.inv = Math.max(P.inv, 46); Som.fx('aparar'); Som.fx('cura', .7); onda(P.x, P.y, 54, '#ffe460'); for (let i = 0; i < 22; i++) part(P.x + rnd(-10, 10), P.y, { z: rnd(6, 38), vx: rnd(-2, 2), vy: rnd(-1.2, 1.2), vz: rnd(.2, 1.4), g: .04, cor: escolha(['#f06a50', '#ffe460', '#5cd088', '#5aa0f8']), r: 2, v: 40 }); texto(P.x, P.y - 52, f.n ? `A fita segurou. ${f.n > 1 ? `Restam ${f.n} nós` : 'Resta 1 nó'}` : 'O último nó desatou', '#ffe080', 1); UI.sujo = 1; return true; },
  esquivou() { if (!usaAm('a_guizo') || P.guizoT > J.t) return; P.guizoT = J.t + 260; this.lerdo = 130; Som.fx('silvo', 1.4); for (const r of [150, 96]) onda(P.x, P.y, r, '#c8b4ff'); texto(P.x, P.y - 64, 'Tempo lento', '#d8c8ff', 2); for (const e of J.bichos) if (!e.morto && dist(e.x, e.y, P.x, P.y) < 360) e.apertoT = Math.max(e.apertoT || 0, e.mestre ? 95 : 130); for (const q of J.proj) if (q instanceof BolaFogo && !q.amigo) q.v *= .45; J.fx.push({ t: 0, d: 130, tela(g, q, W, H) { g.fillStyle = `rgba(110,90,190,${.13 * Math.min(1, q.t / 8, (130 - q.t) / 26)})`; g.fillRect(0, 0, W, H); } }); },

  /* ---------- a cada passo do relógio ---------- */
  tick() {
    if (P.recT > 0 && --P.recT === 0) { P.tiros = this.canos(); Som.fx('madeira', .5); Som.fx('crava', .4); }
    if (this.voando.length) filtra(this.voando, v => { const e = v.e, V = Math.hypot(e.kx, e.ky), an = dist(e.x, e.y, v.x, v.y); v.x = e.x; v.y = e.y; if (++v.t > 22 || e.morto || e.caido) { e.voaA = 0; return false; } if (v.t > 1 && v.v > 2.6 && (an < v.v * .78 || e.rota)) { e.voaA = 0; e.kx = e.ky = 0; Som.fx('golpe', 1.2); tremer(3); poeira(e.x, e.y, 10, 1.6); texto(e.x, e.y - e.alt - 12, 'Encontrão', '#ffd8a0', 2); ferir(e, 0, { direto: v.d, tipo: 'explosao' }); if (!e.morto) e.atordoar(e.mestre ? 24 : 80); return false; } v.v = V; return true; });
    if (P.tempC > 0) P.tempC--; if (P.tempT > 0 && --P.tempT % 34 === 0) { const l = J.bichos.filter(e => !e.morto && !e.caido && !e.pacifico && !oculto(e) && e.tipo !== 'gomo' && dist(e.x, e.y, P.x, P.y) < 190), e = l.length ? escolha(l) : null, a = rnd(TAU), x = e ? e.x : P.x + Math.cos(a) * rnd(50, 130), y = e ? e.y : P.y + Math.sin(a) * rnd(40, 100); raioCai(x, y, 36, q => ferir(q, 0, { direto: danoArma() * .75, tipo: 'raio' }), .75); }
    this.chuva();
  },
  // raio de chuva: avisa no chão, cai, e deixa uma centelha
  chuva() {
    if (J.chuva < .45 || J.briga || J.chefe || P.est === 'morta' || UI.corte) return; this.prox = this.prox === undefined || this.prox > 1700 ? irnd(300, 900) : this.prox - 1; if (this.prox > 0) return; this.prox = irnd(900, 1600);
    for (let i = 0; i < 24; i++) { const a = rnd(TAU), d = rnd(90, 190), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * .8; if (M.agua(x, y) || M.solido(x, y) || !M.livre(x, y, 8, P) || S.faz && Faz.dentro(x, y, 10)) continue; area(x, y, 30, 74, () => { raioCai(x, y, 30, e => ferir(e, 0, { direto: 40 + S.nivel * 9, tipo: 'raio' }), 1.15); if (dist(P.x, P.y, x, y) < 32) P.recebe(16 + S.nivel, null, { x, y, semAparar: 1, empurra: 3 }); J.caido.push(new Solto('centelha', x, y)); if (!S.flags.dicaRaio) { S.flags.dicaRaio = 1; UI.dica('Onde cai raio fica uma centelha. Com ela dá para fazer a Pedra de corisco e o Machado de Tupã, na bancada.'); } }, '#8ac8ff'); return; }
    this.prox = 60;
  }
};
/* ------------------------ Estado novo do herói: o tiro da garrucha ------------------------ */
Jogador.prototype.e_dispara = function () { if (this.t < 5) this.ang = this.mira(); this.andar(.35); if (this.t === 5) { Arsenal.bala(this.ang, ARMAS.garrucha.alc, 2, 2); Arsenal.fogo(1); Arsenal.gasta(1); } if (this.t > 9 && this.consome('esquiva') && this.esquivar()) return; if (this.t > 17) this.muda(I.seg.ataque ? 'carrega' : 'livre'); };
{ const r0 = Jogador.prototype.rastro; Jogador.prototype.rastro = function (a, alc, f) { if (a.A.classe === 'chicote') { if (a.tipo === 'golpe') Arsenal.corda(a.ang, a.A.alc, a.an === 'b' ? -1 : 1); return; } r0.call(this, a, alc, f); }; }
{ const t0 = Arm.tick, m0 = Arm.matou, e0 = Arm.esquivou, a0 = Arm.apanhou; Arm.tick = function () { t0.call(this); Arsenal.tick(); }; Arm.matou = function (e) { m0.call(this, e); Arsenal.matou(e); }; Arm.esquivou = function () { e0.call(this); Arsenal.esquivou(); }; Arm.apanhou = function (d, f, op) { Arsenal.apanhou(); a0.call(this, d, f, op); }; }
/* colher sem parar para se abaixar: é o que a foice faz */
Faz.colhido = function (l) { const tot = {}; for (const c of l) { const t = c.p, q = PLANTIO[t]; tot[t] = (tot[t] || 0) + irnd(q.q[0], q.q[1]) + sorte(); if (q.volta) c.f = q.dias - q.volta; else { c.p = null; c.f = 0; if (chance(.45)) tot['sem_' + t] = (tot['sem_' + t] || 0) + 1; } this.poe(c, FOLHAS_COR, 6); } for (const i in tot) ganhar(i, tot[i]); S.faz.nColh = (S.faz.nColh || 0) + l.length; ganharXP(l.length * 3); this.monta(); };
