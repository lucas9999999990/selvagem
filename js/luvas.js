'use strict';
/* ============================================================
   LUVAS: a quarta peça de cada armadura dos bichos.
   Os nomes e a defesa ficam em BICHO, no armaduras.js. Aqui ficam as skills:
   três são ativas, na tecla T, e as outras funcionam sozinhas.
   ============================================================ */
const Luva = {
  /* ---------- desafios dos totens: conta e avisa quando fecha ---------- */
  META: { surpresa: ['onca', 12], veneno: ['sucuri', 10], fogo: ['arara', 10], longe: ['harpia', 20], apara: ['boto', 12], quebra: ['tatu', 15], agua: ['pirarucu', 10], esquiva: ['sapo', 15], preso: ['tarantula', 10] },
  conta(k) { const [n, m] = this.META[k], v = S.luv[k] || 0; if (v >= m || Arm.tem(n, 'l')) return; S.luv[k] = v + 1; if (v + 1 === m && S.etapa >= 1) { UI.aviso(`Desafio cumprido: tem luva esperando no totem ${doBicho(n)}.`, '#ffe08a'); Som.fx('missao'); Historia.marcas(); } },

  /* ---------- a cada passo do relógio ---------- */
  tick() {
    const p = P, l = J.C.xl; if (p.brasaT > 0 && --p.brasaT === 0) p.brasaN = 0;
    // percebe quando um golpe saiu: vale para lâmina, arco, zarabatana e garrucha
    if (p.est !== this.est || p.t < this.t0) this.pend = ['ataque', 'pesado', 'solta', 'dispara', 'sopra'].includes(p.est); this.est = p.est; this.t0 = p.t;
    if (this.pend && l && (p.at || !/^(ataque|pesado)$/.test(p.est))) { const e = p.est, hora = e === 'ataque' ? p.at.dur * .3 : e === 'pesado' ? p.at.dur * .4 : e === 'solta' ? 1 : e === 'sopra' ? 8 : 5; if (p.t >= hora) { this.pend = false; if (p.brasaP) this.leque(); if (e === 'pesado' || e === 'solta' && p.forcaArco >= 1) this.carregado(e === 'pesado' ? p.at : { id: armaAtual(), A: ARMAS[armaAtual()], ang: p.ang, mult: 1.5 }); } }
    if (l === 'arara' && p.brasaP) { luz(p.x, p.y - 20, 70, '#ff8a30', .9); if (J.t % 2 === 0) part(p.x + Math.cos(p.ang) * 10 + rnd(-7, 7), p.y + Math.sin(p.ang) * 7, { z: rnd(14, 24), vz: rnd(.3, .8), g: -.01, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), r: 2, v: 22, brilha: 1 }); }
    if (l === 'pirarucu' && J.t % 11 === 0) for (const e of J.bichos) if (e.molhaT > J.t && !e.morto && e.dP < 420) part(e.x + rnd(-e.r, e.r), e.y, { z: rnd(6, e.alt * .8), vz: -.2, g: .08, cor: escolha(['#8ad0e0', '#c8f0f8']), r: 2, v: 18 });
  },

  /* ---------- golpe carregado ---------- */
  carregado(a) {
    const p = P; if (usa('l', 'onca')) this.garras(a.ang);
    if (usa('l', 'tatu')) this.racha(p.x, p.y, a.ang, a);
    if (usa('l', 'ariranha')) { const e = maisPerto(230, e => !e.pacifico, 1.1) || maisPerto(130, e => !e.pacifico); if (e) this.manda(e); }
  },
  // onça: três riscos na frente
  garras(a) {
    Som.fx('corte', 1.4); Som.fx('rosna', .6); tremer(3); const x = P.x, y = P.y; J.fx.push({ t: 0, d: 15, cima(g, q, X, Y) { const k = q.t / 15; g.lineCap = 'round'; for (let i = -1; i <= 1; i++) { const n = a + i * .42, r0 = 20, r1 = 20 + 66 * Math.min(1, k * 2.6), c = Math.cos(n), s = Math.sin(n) * .8, cx = -Math.sin(a) * 12, cy = Math.cos(a) * 10; for (const [w, cor, o] of [[8, '#3a1408', .5], [5, '#e8b04a', .9], [2, '#fff8e0', 1]]) { g.globalAlpha = o * (1 - k); g.strokeStyle = cor; g.lineWidth = w * (1 - k * .6); g.beginPath(); g.moveTo(x - X + c * r0 + cx, y - Y - 20 + s * r0 + cy); g.quadraticCurveTo(x - X + c * (r0 + r1) / 2 - cx * .5, y - Y - 20 + s * (r0 + r1) / 2 - cy * .5, x - X + c * r1 + cx * .4, y - Y - 20 + s * r1 + cy * .4); g.stroke(); } } g.globalAlpha = 1; g.lineCap = 'butt'; } });
    for (const e of J.bichos.slice()) { if (e.morto || e.agua || oculto(e) || dist(e.x, e.y, P.x, P.y) > 88 + e.r || Math.abs(difAng(Math.atan2(e.y - P.y, e.x - P.x), a)) > 1.2) continue; const ja = e.sangraT > 0; golpeArm(e, 1.1, { critico: ja, emp: 2 }); if (!e.morto) { e.sangraT = 300; e.sangraD = Math.max(e.sangraD || 0, danoArma() * .14 * J.C.inst); if (!ja) texto(e.x, e.y - e.alt - 14, 'Sangrando', '#ff7a6a'); } }
  },
  // tatu: a rachadura corre pelo chão
  racha(x0, y0, a, at) {
    Som.fx('pedra', 1.2); const ac = new Set(), id = at.id || armaAtual(); for (let i = 1; i <= 6; i++) { const x = x0 + Math.cos(a) * (14 + i * 28), y = y0 + Math.sin(a) * (12 + i * 24); J.fx.push({ t: 0, d: 2 + i * 4, fim: () => {
      if (i % 2) Som.fx('tremor', .5); tremer(2.6); poeira(x, y, 9, 1.9); onda(x, y, 32, '#d8b078'); Imp.marca(x, y, 'racha', 15, a); faiscas(x, y, 4, 9, ['#c1905f', '#6e5b42', '#e8d0a0'], 3); baterNos(x, y, 24, { A: ARMAS[id], id, mult: 1.4, ac: new Set() });
      for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !ac.has(e) && dist(e.x, e.y, x, y) < 30 + e.r) { ac.add(e); golpeArm(e, 1.15, { emp: 2 }); if (!e.morto) e.atordoar(e.mestre ? 18 : 75); }
    } }); }
  },
  // ariranha: o Caramelo ataca na hora. sem ele, vem o espírito
  manda(e) {
    const c = Pets.meu(); if (c) { if (dist(c.x, c.y, e.x, e.y) > 300) { c.x = P.x; c.y = P.y; } if (c.pet === 'caramelo') c.salto = { e, t: 0 }; else for (const g of Pets.todos()) { g.z = g.voa ? g.z : 0; g.salto = { e, t: g.n ? -8 : 0, forte: 1, ja: new Set(), a: rnd(TAU) }; } Som.fx('assobio', .8); return; }
    const x0 = P.x, y0 = P.y, q = { t: 0, d: 16, cima(g, f, X, Y) { const k = Math.min(1, f.t / 11), x = lerp(x0, e.x, k) - X, y = lerp(y0, e.y, k) - Y - 10 - Math.sin(k * PI) * 16, a = Math.atan2(e.y - y0, e.x - x0); g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); for (const [c, o, m] of [['#3a2010', .55, 2], ['#e8b878', .9, 0]]) { g.globalAlpha = o; g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 18 + m, 6 + m, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(19, -3, 7.5 + m, 5.5 + m, .15, 0, TAU); g.fill(); g.beginPath(); g.ellipse(14, -8, 2.4 + m * .6, 2.4 + m * .6, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-12, -4 - m); g.quadraticCurveTo(-30, -11 - m, -42 - m, 1); g.quadraticCurveTo(-28, 3 + m, -12, 5 + m); g.fill(); for (const [lx, w] of [[-10, -1], [-5, 1], [9, -1], [14, 1]]) { g.beginPath(); g.ellipse(lx + Math.sin(f.t * 1.1) * 4 * w, 7, 2.6 + m * .5, 5 + m * .5, .5 * w, 0, TAU); g.fill(); } } g.fillStyle = '#fff4dc'; g.beginPath(); g.ellipse(20, 0, 5, 2.4, .1, 0, TAU); g.fill(); g.fillStyle = '#2a1608'; g.beginPath(); g.arc(21, -5, 1.3, 0, TAU); g.arc(26, -3, 1.5, 0, TAU); g.fill(); g.restore(); g.globalAlpha = 1; } }; J.fx.push(q); Som.fx('silvo', .8);
    J.fx.push({ t: 0, d: 11, fim: () => { if (e.morto) return; this.dentes(e.x, e.y - e.alt * .4, '#ffe8c0'); Som.fx('estocada', 1.2); ferir(e, 0, { direto: danoArma() * .9 * (usa('e', 'ariranha') ? 1.7 : 1), tipo: 'cao' }); if (!e.morto) { e.notar(1); if (!e.mestre) e.atordoar(45); } } });
  },
  // boca que fecha em cima do alvo
  dentes(x, y, cor, tam = .74) { const im = Forno.pega('dentes|' + cor, 120, 60, g => { g.scale(2, 2); for (let i = -2; i <= 2; i++) { const px = 30 + i * 10.4, L = [15, 11, 9, 11, 15][i + 2] * 1.25, w = [4.6, 3.8, 3.4, 3.8, 4.6][i + 2], t = -i * 1.5; const f = (d, c) => { g.beginPath(); g.moveTo(px - w - d, 5 - d); g.quadraticCurveTo(px - w * .75 - d, 5 + L * .62, px + t, 5 + L + d * 1.6); g.quadraticCurveTo(px + w * .75 + d, 5 + L * .5, px + w + d, 5 - d); g.closePath(); g.fillStyle = c; g.fill(); }; f(1.1, '#1a0e08'); const q = g.createLinearGradient(0, 4, 0, 5 + L); q.addColorStop(0, '#b89a6a'); q.addColorStop(.3, '#f4e8cc'); q.addColorStop(1, '#ffffff'); f(0, q); g.globalAlpha = .4; g.fillStyle = cor; g.beginPath(); g.ellipse(px + w * .3, 5 + L * .34, w * .34, L * .3, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } }); J.fx.push({ t: 0, d: 14, cima(g, q, X, Y) { const k = sai3(Math.min(1, q.t / 5)), h = 24 * (1 - k), a = q.t > 8 ? (14 - q.t) / 6 : Math.min(1, q.t / 2); for (const s of [1, -1]) { g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = a; g.translate(x - X, y - Y - s * (h + 17) * tam); g.scale(tam, s * tam); g.rotate(s * .05); g.drawImage(im, -30, -4, 60, 30); g.restore(); } g.globalAlpha = 1; }, brilho(g, q, X, Y) { if (q.t >= 5 && q.t < 12) Ef.d(g, 'scorch_01', cor, x - X, y - Y, (40 + (q.t - 5) * 6) * tam, (12 - q.t) / 9, 0); } }); },

  /* ---------- antes do dano: quem está marcado ou molhado sofre mais ---------- */
  fere(e, d, a, surpresa) {
    if (surpresa) this.conta('surpresa'); if (a.luvaJa) return d;
    if (usa('l', 'harpia') && e.marcaT > J.t) { d *= 1.4; e.marcaT = 0; e.marcaN = J.t + 24; Som.fx('critico', .8); faiscas(e.x, e.y, e.alt * .6, 12, ['#ffffff', '#c8ccd0', '#ffe08a'], 2.8, { brilha: 1 }); if (e.marcaF) { ganhar(e.marcaF, 1, 1); texto(P.x, P.y - 52, '+1 ' + ITENS[e.marcaF].nome.toLowerCase(), '#e8f0f8'); e.marcaF = null; } }
    if (usa('l', 'pirarucu') && e.molhaT > J.t) d *= 1.2; return d;
  },

  /* ---------- depois de cada golpe certo ---------- */
  feriu(e, d, a) {
    const longe = a.tipo === 'flecha' || dist(e.x, e.y, P.x, P.y) > 125; if (longe) this.conta('longe'); if (a.luvaJa) return;
    if (usa('l', 'arara') && !P.brasaP) { P.brasaN = (P.brasaN || 0) + 1; P.brasaT = 170; if (P.brasaN >= 4) { P.brasaN = 0; P.brasaP = 1; Som.fx('fogo', .8); texto(P.x, P.y - 56, 'Punhos em brasa', '#ffb040', 2); } }
    if (e.morto || e.hp <= 0) { if (e.bolhaF > J.t) this.estoura(e); return; }
    if (usa('l', 'harpia') && longe && !(e.marcaT > J.t) && !(e.marcaN > J.t)) this.marca(e, a);
    if (e.bolhaF > J.t) this.estoura(e);
    if (usa('l', 'pirarucu')) { if (!(e.molhaT > J.t)) texto(e.x, e.y - e.alt - 14, 'Molhado', '#8ad0e0'); e.molhaT = J.t + 260; faiscas(e.x, e.y, e.alt * .5, 6, ['#8ad0e0', '#e0f8ff', '#4a98b0'], 2.4); }
    if (usa('l', 'sapo')) this.dose(e);
  },
  // harpia: a mira fica em cima do alvo
  marca(e, a) {
    e.marcaT = J.t + 360; e.marcaF = a.tipo === 'flecha' && a.A && a.A.classe === 'arco' && !a.fogo ? 'flecha' : null; Som.fx('passaro', .7); const fim = e.marcaT;
    J.fx.push({ t: 0, d: 360, cima(g, q, X, Y) { if (e.morto || e.marcaT !== fim) { q.t = q.d; return; } const r = 13 + Math.max(0, 12 - q.t) * 2 + Math.sin(J.t * .12), x = e.x - X, y = e.y - Y - e.alt * .5; g.globalAlpha = q.t > 320 ? (360 - q.t) / 40 : .95; for (const [c, w] of [['#14181c', 3.6], ['#ffe08a', 1.6]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < 4; i++) { const n = i * PI / 2 + J.t * .02; g.moveTo(x + Math.cos(n + .3) * r, y + Math.sin(n + .3) * r); g.arc(x, y, r, n + .3, n + PI / 2 - .3); g.moveTo(x + Math.cos(n) * (r - 4), y + Math.sin(n) * (r - 4)); g.lineTo(x + Math.cos(n) * (r + 4), y + Math.sin(n) * (r + 4)); } g.stroke(); } g.globalAlpha = 1; } });
  },
  // sapo: cinco doses e estoura
  dose(e) {
    if (e.doseT <= J.t || !e.doseN) { e.doseN = 0; const id = e.doseI = (e.doseI || 0) + 1; J.fx.push({ t: 0, d: 1e6, cima(g, q, X, Y) { if (e.morto || e.sumiu || e.doseI !== id || !e.doseN || e.doseT <= J.t) { q.t = q.d; return; } const n = e.doseN, y = e.y - Y - e.alt - 19 - (e.z || 0); for (let i = 0; i < 5; i++) { const x = e.x - X + (i - 2) * 6; g.fillStyle = '#0c1a2c'; g.beginPath(); g.arc(x, y, 2.8, 0, TAU); g.fill(); g.fillStyle = i < n ? '#58d0ff' : '#2a4a6a'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); } } }); }
    e.doseN++; e.doseT = J.t + 420; if (e.venenoT <= 0) e.envenenar(); else e.venenoT = Math.max(e.venenoT, 300); if (e.doseN < 5) return;
    e.doseN = 0; Som.fx('sapo', 1.2); Som.fx('silvo'); onda(e.x, e.y, 52, '#58a8f0'); faiscas(e.x, e.y, e.alt * .5, 22, ['#58a8f0', '#8ce8ff', '#a8f060'], 3.4, { brilha: 1 }); texto(e.x, e.y - e.alt - 16, 'Estourou', '#8ce8ff', 2); venenoForte(e); e.atordoar(60); ferir(e, 0, { direto: danoArma() * 1.2, tipo: 'explosao' });
  },
  // arara: cinco penas em leque
  leque() { const a = P.mira(); P.brasaP = 0; Som.fx('fogo', 1.3); Som.fx('passaro', .7); luz(P.x, P.y - 20, 120, '#ff9a40', 1); for (let i = -2; i <= 2; i++) J.proj.push(new PenaFogo(a + i * .23)); },
  // boto: aparou, prendeu
  aparou(f) {
    this.conta('apara'); if (!usa('l', 'boto') || !f || !f.atordoar || f.morto || f.B.enxame) return; const n = f.mestre ? 70 : 180; f.atordoar(n); f.bolhaF = J.t + n; Som.fx('agua', 1.3); const fim = f.bolhaF; texto(f.x, f.y - f.alt - 14, 'Na bolha', '#f0c8e0', 2);
    J.fx.push({ t: 0, d: n, cima(g, q, X, Y) { if (f.morto || f.bolhaF !== fim || !(f.tonto > 0)) { if (f.bolhaF === fim) f.bolhaF = 0; q.t = q.d; return; } const k = Math.min(1, q.t / 9), r = (Math.max(f.r + 8, f.alt * .62)) * (k * (1.18 - .18 * k)), x = f.x - X, y = f.y - Y - f.alt * .45 + Math.sin(J.t * .08) * 1.6; g.globalAlpha = .26; g.fillStyle = '#a8e8f8'; g.beginPath(); g.ellipse(x, y, r, r * .96, 0, 0, TAU); g.fill(); g.globalAlpha = .9; g.lineWidth = 2; g.strokeStyle = '#f8d0e4'; g.stroke(); g.lineWidth = 1; g.strokeStyle = '#8cfff4'; g.beginPath(); g.ellipse(x, y, r - 2.5, (r - 2.5) * .96, 0, .3, 2.2); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x - r * .42, y - r * .46, r * .2, r * .1, -.7, 0, TAU); g.fill(); g.globalAlpha = 1; } });
  },
  estoura(e) {
    e.bolhaF = 0; Som.fx('agua', 1.5); tremer(2.5); onda(e.x, e.y, 62, '#8cfff4'); faiscas(e.x, e.y, e.alt * .5, 26, ['#8cfff4', '#f8d0e4', '#ffffff'], 3.6, { brilha: 1 }); P.fol = Math.min(P.folMax, P.fol + 45); texto(P.x, P.y - 58, 'Fôlego', '#8cfff4'); if (!e.mestre) e.tonto = Math.min(e.tonto, 45);
    for (const q of J.bichos.slice()) if (q !== e && !q.morto && !q.agua && dist(q.x, q.y, e.x, e.y) < 56 + q.r) ferir(q, 0, { direto: danoArma() * .5, tipo: 'explosao' });
  },
  matou(e) { if (e.B.foge) return; if (e.venenoT > 0) this.conta('veneno'); if (e.queimaT > 0) this.conta('fogo'); if (e.presoT > 0 || e.tonto > 0) this.conta('preso'); if (molhado()) this.conta('agua'); },
  // o fio de teia, da mão até a ponta
  fio(alvo, d) { J.fx.push({ t: 0, d, cima(g, q, X, Y) { const [ax, ay] = alvo(), x0 = P.x - X + Math.cos(P.ang) * 9, y0 = P.y - Y - 21 - (P.z || 0) + Math.sin(P.ang) * 6, k = Math.min(1, q.t / 4), x1 = lerp(x0, ax - X, k), y1 = lerp(y0, ay - Y, k); for (const [w, c, o] of [[3.4, '#2a2a30', .5], [1.7, '#f4f4ea', 1]]) { g.globalAlpha = o * Math.min(1, (q.d - q.t) / 5); g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + 9 * (1 - k), x1, y1); g.stroke(); } if (k >= 1) { g.fillStyle = '#f4f4ea'; for (let i = 0; i < 6; i++) { const n = i / 6 * TAU; g.beginPath(); g.arc(x1 + Math.cos(n) * 5, y1 + Math.sin(n) * 4, 1.4, 0, TAU); g.fill(); } } g.globalAlpha = 1; } }); }
};
const doBicho = n => (/^(jacare|boto|tatu|pirarucu|sapo)$/.test(n) ? 'do ' : 'da ') + artigo(n);

/* pena em brasa que sai do punho */
class PenaFogo {
  constructor(a) { Object.assign(this, { x: P.x + Math.cos(a) * 14, y: P.y + Math.sin(a) * 11, a, t: 0 }); }
  tick() { this.t++; for (let i = 0; i < 2; i++) { this.x += Math.cos(this.a) * 3.4; this.y += Math.sin(this.a) * 3.1; for (const e of J.bichos) if (!e.morto && !e.agua && !oculto(e) && dist(e.x, e.y, this.x, this.y) < e.r + 7) { ferir(e, 0, { direto: danoArma() * .55, tipo: 'fogo' }); if (!e.morto) { e.notar(1); e.queimaT = 200; e.queimaD = danoArma() * .1 * J.C.inst; } return false; } if (M.solido(this.x, this.y) && !M.agua(this.x, this.y)) return false; } luz(this.x, this.y - 18, 46, '#ff9a40', .9); if (this.t % 2 === 0) part(this.x, this.y, { z: 18, g: -.01, vz: .2, cor: escolha(['#ffb040', '#ff7a20']), v: 14, brilha: 1 }); return this.t < 22; }
  des(g, x, y) { g.save(); g.translate(x, y - 18); g.rotate(Math.atan2(Math.sin(this.a) * .9, Math.cos(this.a))); for (const [c, w, h] of [['#7a1408', 11, 4], ['#f0402a', 9, 2.8], ['#ffb040', 5, 1.6]]) { g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, TAU); g.fill(); } g.fillStyle = '#ffe890'; g.fillRect(-9, -.5, 17, 1); g.restore(); }
}

/* ------------------------ Skills da tecla T ------------------------ */
const leveE = e => !e.mestre && !e.B.enxame && (e.peso || 1) <= 3;
Object.assign(HABS, {
  sucuri_l: { nome: 'Bote Esmagador', cd: 10, fn() {
    const e = maisPerto(84, null, 1.5) || maisPerto(58); if (!e) { UI.aviso('Ninguém perto para agarrar.'); return false; } P.ang = Math.atan2(e.y - P.y, e.x - P.x); Som.fx('silvo'); Som.fx('estocada');
    if (!leveE(e)) { P.muda('grita'); golpeArm(e, 1.8, { emp: 1 }); texto(e.x, e.y - e.alt - 14, 'Escapou', '#c0c060'); return; }
    P.aperto = { e, n: 0 }; P.vx = P.vy = 0; P.muda('aperta'); texto(e.x, e.y - e.alt - 14, 'Agarrado', '#c0c060', 2);
    J.fx.push({ t: 0, d: 150, cima(g, q, X, Y) { if (P.est !== 'aperta' || !P.aperto || P.aperto.e !== e || e.morto) { q.t = q.d; return; } const k = Math.min(1, q.t / 10), ap = 1 - .12 * Math.abs(Math.sin(q.t * .16)), w = Math.max(11, e.r + 5) * ap, x = e.x - X, y0 = e.y - Y - 4, h = Math.max(14, e.alt * .7), n = h > 26 ? 4 : 3; g.lineCap = 'round'; for (let i = 0; i < n * k; i++) { const y = y0 - i * h / n; for (const [l, c] of [[8, '#1a2008'], [6, '#74863a'], [2, '#c8d088']]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.ellipse(x, y - (l === 2 ? 1.6 : 0), w, w * .42, .16 * (i % 2 ? 1 : -1), .08, PI - .08); g.stroke(); } g.fillStyle = '#2c3412'; for (let j = 0; j < 4; j++) { const a = .5 + j * .7; g.beginPath(); g.ellipse(x + Math.cos(a) * w, y + Math.sin(a) * w * .42, 2.4, 1.6, 0, 0, TAU); g.fill(); } } g.lineCap = 'butt'; } });
  } },
  jacare_l: { nome: 'Giro da Morte', cd: 11, fn() {
    const e = maisPerto(86, null, 1.4) || maisPerto(56); if (!e) { UI.aviso('Ninguém perto para abocanhar.'); return false; } P.ang = Math.atan2(e.y - P.y, e.x - P.x); Som.fx('rosna', 1.3); Som.fx('madeira'); Luva.dentes(e.x, e.y - e.alt * .4, '#e8e4d0'); const l = leveE(e);
    if (!l) golpeArm(e, 3.2, { emp: 4, critico: 1 }); P.giro = { e: l ? e : null, ang: P.ang, n: l ? 52 : 24, ac: new Map() }; P.vx = P.vy = 0; P.muda('giro'); tremer(4);
  } },
  tarantula_l: { nome: 'Fio da Caranguejeira', cd: 4, move: 1, fn() {
    const alvo = maisPerto(250, null, .42), a = P.ang = alvo ? Math.atan2(alvo.y - P.y, alvo.x - P.x) : P.mira(); P.muda('grita'); P.t = 4; Som.fx('flecha', .9); Som.fx('folha', .8);
    // o que o fio encontra primeiro: um inimigo, ou pedra e tronco no caminho
    let px = 0, py = 0, d = 14; const lim = alvo ? dist(alvo.x, alvo.y, P.x, P.y) - alvo.r : 250; for (; d < lim; d += 5) { px = P.x + Math.cos(a) * d; py = P.y + Math.sin(a) * d; if (M.solido(px, py) && !M.agua(px, py)) break; }
    if (alvo && d >= lim) {
      Luva.fio(() => [alvo.x, alvo.y - alvo.alt * .4], 26); golpeArm(alvo, .8, { emp: .1 }); if (alvo.morto) return;
      if (leveE(alvo)) { Arsenal.puxa(alvo, 30, 24); alvo.atordoar(55); texto(alvo.x, alvo.y - alvo.alt - 14, 'Puxado', '#f0f0e4'); return; } if (alvo.B.enxame) return;
      Luva.voa(a, dist(alvo.x, alvo.y, P.x, P.y) - alvo.r - 14); return;
    }
    if (d >= lim) { const x = P.x + Math.cos(a) * 210, y = P.y + Math.sin(a) * 210 - 14; Luva.fio(() => [x, y], 14); UI.aviso('O fio não pegou em nada.'); P.cds.tarantula_l = 50; UI.sujo = 1; return false; }
    Luva.fio(() => [px, py - 14], 26); Som.fx('crava', .7); if (!Luva.voa(a, d - 10)) texto(P.x, P.y - 52, 'Preso no lugar', '#f0f0e4');
  } }
});
/* puxado pelo fio: voa baixo até o ponto livre mais perto do alvo */
Luva.voa = (a, d) => { for (let r = d; r > 22; r -= 5) { const x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (!M.livre(x, y, P.r, P) || Rio.fechada(x, y)) continue; P.saltar(x, y, Math.max(8, Math.round(r / 9)), 12, () => { poeira(P.x, P.y, 6, 1.4); Som.fx('passo', 1.3); }); P.ang = a; return true; } return false; };

Object.assign(Jogador.prototype, {
  // aperto da sucuri: dois segundos sem soltar. a esquiva solta antes
  e_aperta() {
    const q = this.aperto, e = q && q.e; this.vx = this.vy = 0; if (!e || e.morto || e.sumiu || this.t > 122 || this.consome('esquiva')) { this.aperto = null; this.muda('livre'); if (e && !e.morto) { e.kx += Math.cos(this.ang) * 4; e.ky += Math.sin(this.ang) * 3.4; e.cd = 40; } return; }
    const x = this.x + Math.cos(this.ang) * (e.r + 12), y = this.y + Math.sin(this.ang) * (e.r + 10); if (M.livre(x, y, e.r, e)) { e.x = lerp(e.x, x, .3); e.y = lerp(e.y, y, .3); } e.kx = e.ky = 0; e.tonto = Math.max(e.tonto, 4); e.z = 0;
    if (this.t % 20 === 0) { Som.fx('raiz', .8); tremer(1.6); ferir(e, 0, { direto: danoArma() * .5 * (e.venenoT > 0 ? 2 : 1) * (this.t === 120 ? 1.6 : 1), tipo: 'aperto' }); if (!e.morto) e.notar(1); }
  },
  // giro do jacaré: rola com o inimigo na boca
  e_giro() {
    const q = this.giro, e = q && q.e, [x, y] = I.mover(); if (!q) { this.muda('livre'); return; } if (x || y) q.ang += clamp(difAng(Math.atan2(y, x), q.ang), -.05, .05); this.ang = q.ang; this.inv = Math.max(this.inv, 5); const v = e ? 3.1 : 1.6; mover(this, Math.cos(q.ang) * v, Math.sin(q.ang) * v * .9); if (this.t % 4 === 0) poeira(this.x, this.y, 3, 1.5); if (this.t % 13 === 0) Som.fx('pesado', .8);
    if (e && !e.morto) { const k = this.t * .55; e.x = this.x + Math.cos(k) * (e.r + 9); e.y = this.y + Math.sin(k) * (e.r + 5) * .7; e.kx = e.ky = 0; e.ang = k; e.tonto = Math.max(e.tonto, 5); if (this.t % 13 === 0) { ferir(e, 0, { direto: danoArma() * .75, tipo: 'aperto' }); faiscas(e.x, e.y, 14, 6, SANGUE_COR, 2.2); if (!e.morto) e.notar(1); } }
    for (const b of J.bichos.slice()) if (b !== e && !b.morto && !b.agua && !(q.ac.get(b) > J.t) && dist(b.x, b.y, this.x, this.y) < b.r + 30) { q.ac.set(b, J.t + 40); golpeArm(b, .8, { emp: 5 }); if (!b.morto && !b.mestre) b.atordoar(60); }
    if (this.t > q.n || this.t > 16 && this.consome('esquiva')) { this.giro = null; if (e && !e.morto) { desentalar(e, e.r); e.kx = Math.cos(q.ang) * 9 / (e.peso || 1); e.ky = Math.sin(q.ang) * 8 / (e.peso || 1); e.atordoar(70); } this.muda('livre'); }
  }
});
