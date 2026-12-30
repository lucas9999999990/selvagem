'use strict';
/* ============================================================
   IMPACTO: o peso dos golpes. molas que amassam e esticam quem luta, rastro da arma,
   estouro no acerto, marcas no chão, tombo de quem cai, câmera e som
   ============================================================ */
/* quadros do herói: mais lentos no preparo, rápidos no golpe, e o corpo assenta no fim */
const QUADRO9 = [.13, .24, .31, .36, .41, .47, .56, .72, 9], QUADRO7 = [.16, .27, .35, .43, .58, .78, 9];
const quadroH = (n, k) => (n === 7 ? QUADRO7 : QUADRO9).findIndex(v => k < v);
const COR_ARMA = { facao2: '#8fe8cc', machado2: '#b4ccff', lanca2: '#8fe0d8', espada2: '#ff8a60', espada3: '#b8ecff', lingua: '#ff9038' };
const sai3 = k => 1 - (1 - k) ** 3, SEM_SANGUE = { toco: 1, fogo: 1, cumacanga: 1, boitata: 1, gomo: 1, corposeco: 1, marimbondo: 1, correicao: 1, mula: 1, saci: 1, redemoinho: 1 };
/* o forno desenha cada efeito uma vez e guarda. na luta, o jogo só copia a figura pronta: curva desenhada na hora pesa muito na placa de vídeo */
const Forno = { f: {}, pega(k, w, h, faz) { let c = this.f[k]; if (!c) { c = this.f[k] = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); faz(c.getContext('2d')); } return c; } };
const EST_N = 7, EST_C = 74, RAS_N = 8, RAS_C = 60;   // quadros e meia largura de cada figura
const Imp = {
  lentoT: 0, fraco: false,
  /* ---------- molas ---------- */
  // am: [amassado, velocidade, inclinado, velocidade]
  mola(e) { return e.am || (e.am = [0, 0, 0, 0]); },
  tick() {
    const um = e => { const a = this.mola(e), alvo = e.aviso ? .085 : 0; if (e.avA && !e.aviso && !(e.tonto > 0)) a[1] -= .11; e.avA = e.aviso; a[1] = (a[1] + (alvo - a[0]) * .24) * .74; a[0] = clamp(a[0] + a[1], -.3, .34); a[3] = (a[3] - a[2] * .2) * .78; a[2] = clamp(a[2] + a[3], -.4, .4); };
    for (const e of J.bichos) if (!e.morto) um(e); if (P) um(P); if (J.marcas) for (let i = J.marcas.length; i--;) if (++J.marcas[i].t > J.marcas[i].v) J.marcas.splice(i, 1);
  },
  // desenha quem tem mola. parado, ou com balanço que nem se vê, o desenho cai certinho nos pontos da tela
  des(o, g, x, y) {
    const a = o.am, treme = J.congela > 0 && o.dorT >= J.t - 1; if ((!a || Math.abs(a[0]) < .025 && Math.abs(a[2]) < .02) && !treme || o.est === 'pesca' || o.monta) { o.des(g, x, y); return; }
    x = meio(x); y = meio(y); if (treme) x += (J.congela & 1 ? 1 : -1) * Math.min(2.2, .8 + J.congela * .22); const q = a ? a[0] : 0; g.save(); g.translate(x, y); if (a && Math.abs(a[2]) > .02) g.rotate(a[2]); if (q) g.scale(1 + q * .8, 1 - q); const l = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; o.des(g, 0, 0); g.imageSmoothingEnabled = l; g.restore();
  },
  /* ---------- rastro da arma ---------- */
  // fita entre duas curvas, de u0 (cauda) a u1 (ponta), mais forte na ponta
  // são camadas uma sobre a outra, cada vez mais curtas: assim não aparece emenda
  fita(g, fO, fI, u0, u1, cor, al, n = 12) { if (u1 - u0 < .012) return; g.fillStyle = cor; const m = 18, O = [], I2 = []; for (let i = 0; i <= m; i++) { const q = i / m, u = u0 + (u1 - u0) * q; O.push(fO(u)); I2.push(fI(u, q)); } let ant = 0; for (let k = 0; k < n; k++) { const T = Math.min(.97, al * ((k + 1) / n) ** 1.7), a = 1 - (1 - T) / (1 - ant), i0 = Math.floor(k / n * m); ant = T; if (a <= .004) continue; g.globalAlpha = a; g.beginPath(); for (let i = i0; i <= m; i++) g.lineTo(O[i][0], O[i][1]); for (let i = m; i >= i0; i--) g.lineTo(I2[i][0], I2[i][1]); g.fill(); } },
  // os 8 quadros de um golpe, com raio 48. a0 e a1: de que ângulo a que ângulo
  folhaRastro(cor, a0, a1, forte) {
    const R = 48, E = 1.5, C = RAS_C; return Forno.pega(`r|${cor}|${a0.toFixed(1)}|${a1.toFixed(1)}|${forte ? 1 : 0}`, RAS_N * C * 2 * E, C * 2 * E, g => { const curva = r => u => { const t = a0 + (a1 - a0) * u; return [Math.cos(t) * r, Math.sin(t) * r]; }; for (let i = 0; i < RAS_N; i++) { const k = (i + .5) / RAS_N, u1 = sai3(Math.min(1, k * 1.9)), u0 = Math.max(0, k * 1.55 - .5) ** 1.2, fim = 1 - Math.max(0, (k - .45) / .55), gr = forte ? .5 : .38; g.setTransform(E, 0, 0, E, (i * 2 + 1) * C * E, C * E); this.fita(g, curva(R * 1.02), (u, q) => curva(R * (1.02 - gr * q))(u), u0, u1, cor, .62 * fim); this.fita(g, curva(R * 1.03), (u, q) => curva(R * (1.03 - .10 * q))(u), u0 + (u1 - u0) * .3, u1, '#ffffff', .82 * fim); if (forte) this.fita(g, curva(R * 1.2), (u, q) => curva(R * (1.2 - .05 * q))(u), u0, u1 * .96, cor, .6 * fim); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round'; for (let j = 0; j < 13; j++) { const s = Math.sin(j * 12.9898 + 4.1) * 43758.5453, h = s - Math.floor(s), s2 = Math.sin(j * 78.233 + 1.7) * 12543.123, h2 = s2 - Math.floor(s2), rr = R * (1.01 - gr * .92 * h), i0 = u0 + (u1 - u0) * (.12 + h2 * .5), i1 = Math.min(u1, i0 + (u1 - u0) * (.3 + h * .5)); if (i1 <= i0) continue; g.beginPath(); g.arc(0, 0, rr, Math.min(a0 + (a1 - a0) * i0, a0 + (a1 - a0) * i1), Math.max(a0 + (a1 - a0) * i0, a0 + (a1 - a0) * i1)); g.strokeStyle = j % 3 ? '#ffffff' : cor; g.globalAlpha = (j % 3 ? .55 : .8) * fim; g.lineWidth = .5 + h2 * 1.1; g.stroke(); } g.globalCompositeOperation = 'source-over'; } });
  },
  rastro(p, a, alc, f = 1) {
    const id = a.id || armaAtual(), n = nivelDe(id), cor = COR_ARMA[id] || (n >= 5 ? '#ffe08a' : n >= 4 ? '#bfe4ff' : '#fff0c8'), forte = f > .9 && (a.mult || 1) > 1.4, lanca = a.an === 'e', alto = a.an === 'c', w = Math.round(a.A.arco * PI / 36) / 10, ang = a.ang, d = forte ? 15 : 12, al0 = Math.min(1, f), ca = Math.cos(ang), sa = Math.sin(ang), K = alc / 48 * RAS_C * 2, fo = lanca ? null : alto ? this.folhaRastro(cor, 1.95, -.2, forte) : this.folhaRastro(cor, -w, w, forte), sg = a.an === 'b' ? 1 : -1;
    const pinta = (g, x, X, Y, k, al) => {
      const cx = p.x - X, cy = p.y - Y - (p.z || 0); g.save(); g.translate(cx, cy);
      if (lanca) { const c = ca, s = sa * .84, e = sai3(Math.min(1, k * 2.2)), L = alc * (.5 + .56 * e), h = (forte ? 6 : 4.2) * (1 - k); for (const [m, co, q] of [[1.7, cor, .42], [.7, '#ffffff', .9]]) { g.globalAlpha = (1 - k) * q * al; g.fillStyle = co; g.beginPath(); g.moveTo(c * alc * .2, s * alc * .2 - 17); g.lineTo(c * L * .7 - s * h * m, s * L * .7 - 17 + c * h * m); g.lineTo(c * L, s * L - 17); g.lineTo(c * L * .7 + s * h * m, s * L * .7 - 17 - c * h * m); g.fill(); } g.restore(); return; }
      const i = Math.min(RAS_N - 1, k * RAS_N | 0), q = fo.height; g.imageSmoothingEnabled = true; g.globalAlpha = al; if (alto) { g.translate(0, -12); g.transform(ca, sa * .74, 0, -.78, 0, 0); } else { g.translate(0, -17); g.scale(1, .74); g.rotate(ang); g.scale(1, sg); } g.drawImage(fo, i * q, 0, q, q, -K / 2, -K / 2, K, K); g.restore();
    };
    J.fx.push({ t: 0, d, cima: (g, x, X, Y) => { pinta(g, x, X, Y, x.t / x.d, al0); g.globalAlpha = 1; }, brilho: J.op.leve || this.fraco ? null : (g, x, X, Y) => pinta(g, x, X, Y, x.t / x.d, al0 * .7) });
    if (alto && f > .9) J.fx.push({ t: 0, d: 7, fim: () => { const x = p.x + Math.cos(ang) * alc * .8, y = p.y + Math.sin(ang) * alc * .66; if (M.solido(x, y) || M.agua(x, y)) return; poeira(x, y, 5, 1.3); this.leque(x, y, ang, forte ? 1 : .6); this.marca(x, y, 'racha', forte ? 11 : 7, ang); if (forte) { tremer(1.8); Som.fx('pedra', .35); } } });
  },
  // pedrinhas e pó jogados para a frente
  leque(x, y, a, f = 1) { for (let i = 0; i < 7 * f; i++) { const q = a + rnd(-.75, .75), v = rnd(1, 3.4) * f; part(x, y, { z: rnd(0, 3), vx: Math.cos(q) * v, vy: Math.sin(q) * v * .7, vz: rnd(.8, 2.4), g: .16, cor: escolha(['#8a7450', '#5a4a34', '#a48c62', '#3b2f21']), r: chance(.3) ? 2 : 1, v: irnd(18, 34) }); } },
  /* ---------- marcas no chão ---------- */
  marca(x, y, tipo, r, a = 0) { const l = J.marcas || (J.marcas = []); if (l.length > 34) l.shift(); l.push({ x, y, tipo, i: irnd(0, 5), k: r / 12, a: tipo === 'racha' ? rnd(TAU) : a, t: 0, v: tipo === 'racha' ? 620 : 900 }); },
  // seis manchas e seis rachaduras prontas, com raio 12
  folhaMarca() {
    return Forno.pega('marcas', 6 * 96, 2 * 96, g => { for (let i = 0; i < 6; i++) { g.setTransform(2, 0, 0, 2, i * 96 + 48, 48); g.fillStyle = i & 1 ? '#4a100c' : '#5a1410'; for (let j = 0; j < 7; j++) { const t = rnd(-.7, .7), v = rnd(0, 15); g.beginPath(); g.ellipse(Math.cos(t) * v, Math.sin(t) * v, rnd(.9, 3.2) * (1.1 - v / 26), rnd(.8, 2.6) * (1.1 - v / 26), 0, 0, TAU); g.fill(); }
      const ram = []; for (let j = 0; j < 5; j++) { let t = j / 5 * TAU + rnd(-.3, .3), X = 0, Y = 0; const q = [[0, 0]]; for (let m = 0; m < 3; m++) { t += rnd(-.5, .5); const v = rnd(3.6, 7.2); X += Math.cos(t) * v; Y += Math.sin(t) * v; q.push([X, Y]); } ram.push(q); } for (const [dy, c, w, al] of [[1, '#e8d8b0', .6, .4], [0, '#1c130b', 1.3, 1]]) { g.setTransform(2, 0, 0, 2, i * 96 + 48, 144 + dy * 2); g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al; g.beginPath(); for (const q of ram) { g.moveTo(...q[0]); for (const n of q) g.lineTo(...n); } g.stroke(); g.globalAlpha = 1; } } });
  },
  marcas(g, X, Y, W, H) { if (!J.marcas || !J.marcas.length) return; const f = this.folhaMarca(), l = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; for (const m of J.marcas) { const x = m.x - X, y = m.y - Y; if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue; const c = Math.cos(m.a) * m.k, s = Math.sin(m.a) * m.k; g.save(); g.globalAlpha = Math.min(.55, (m.v - m.t) / 160); g.transform(c, s * .68, -s, c * .68, x, y); g.drawImage(f, m.i * 96, m.tipo === 'racha' ? 96 : 0, 96, 96, -24, -24, 48, 48); g.restore(); } g.globalAlpha = 1; g.imageSmoothingEnabled = l; },
  /* ---------- estouro no acerto ---------- */
  // três estrelas por cor, sete quadros cada. a mais comprida das pontas fica no eixo do golpe
  folhaEstouro(cor, anel) {
    const E = 1.5, C = EST_C / 2 + 6; return Forno.pega(`e|${cor}|${anel ? 1 : 0}`, EST_N * C * 2 * E, 3 * C * 2 * E, g => { for (let v = 0; v < 3; v++) { const pt = []; for (let i = 0; i < (anel ? 9 : 7); i++) pt.push([i < 2 ? i * PI + rnd(-.12, .12) : rnd(TAU), i < 2 ? rnd(24, 32) : rnd(9, 19), i < 2 ? 3.4 : rnd(1.4, 2.6)]); for (let i = 0; i < EST_N; i++) { const k = i / (EST_N - 1) * .92, e = sai3(Math.min(1, k * 1.7)), s = (1 - k) ** 1.2; g.setTransform(E, 0, 0, E, (i * 2 + 1) * C * E, (v * 2 + 1) * C * E); for (const [co, z] of [[cor, 1.55], ['#ffffff', .8]]) { g.fillStyle = co; g.globalAlpha = (z > 1 ? .58 : .86) * Math.min(1, s * 1.5); for (const [q, l, w] of pt) { const c = Math.cos(q), d = Math.sin(q), L = l * (.35 + .75 * e) * (z > 1 ? 1.12 : 1), W = w * s * z, b = l * .5 * Math.max(0, k * 1.5 - .4); g.beginPath(); g.moveTo(c * b, d * b); g.lineTo(c * L * .45 - d * W, d * L * .45 + c * W); g.lineTo(c * L, d * L); g.lineTo(c * L * .45 + d * W, d * L * .45 - c * W); g.fill(); } } if (k < .3) { g.fillStyle = '#ffffff'; g.globalAlpha = .9; g.beginPath(); g.arc(0, 0, 5.6 * (1 - k * 2), 0, TAU); g.fill(); } if (anel) { g.strokeStyle = cor; g.lineWidth = 1.8 * s; g.globalAlpha = .7 * s; g.beginPath(); g.arc(0, 0, 27 * e, 0, TAU); g.stroke(); } g.globalAlpha = 1; } } });
  },
  estouro(x, y, a, f, cor = '#ffe9b0') {
    if (Ef.ok()) {
      const forte = f > 1.15, d = forte ? 15 : 11, r = rnd(TAU), n = 'scorch_0' + irnd(1, 3), lado = chance(.5) ? 1 : -1, tm = Math.min(f, 1.5), pinta = (g, q, X, Y, m) => {
        const k = q.t / d, e = sai3(Math.min(1, k * 1.9)), i = 1 - k, px = x - X, py = y - Y; Ef.d(g, n, cor, px, py, 62 * tm * (.5 + .62 * e), i * m, r); Ef.d(g, 'trace_05', cor, px, py, 17 * tm * i + 2, i * m, a + PI / 2, 0, 128 * tm * (.42 + .62 * e)); Ef.d(g, 'trace_06', '#ffffff', px, py, 10 * tm * i + 1, (1 - k * k) * m, a + PI / 2, 0, 118 * tm * (.42 + .62 * e)); Ef.d(g, 'trace_06', '#fff6dc', px, py, 7 * tm * i + 1, i * m * .85, a + PI / 2 + lado * 1.05, 0, 70 * tm * (.4 + .6 * e)); if (q.t < 6) Ef.d(g, 'magic_05', '#ffffff', px, py, 46 * tm * (1 - q.t / 6), m); if (forte) Ef.d(g, 'circle_02', cor, px, py, 100 * tm * e, i * i * .8 * m, 0, .8);
      };
      Ef.fx(d, { cima: (g, q, X, Y) => Ef.soma(g, () => pinta(g, q, X, Y, .95)), brilho: Ef.pouco() ? null : (g, q, X, Y) => pinta(g, q, X, Y, .5) }); Ef.faiscas(x, y + 14, 14, forte ? 8 : 4, cor, tm * .8, a, .9); if (ehNoite()) luz(x, y, 60 * f, cor, 1); return;
    }
    const anel = f > 1.15, fo = this.folhaEstouro(cor, anel), v = irnd(0, 2), C = EST_C / 2 + 6, q = C * 3, D = C * 2 * f, ca = Math.cos(a), sa = Math.sin(a), pinta = (g, x0, y0, k, m) => { g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = m; g.transform(ca, sa * .86, -sa, ca * .86, x0, y0); g.drawImage(fo, Math.min(EST_N - 1, k * EST_N | 0) * q, v * q, q, q, -D / 2, -D / 2, D, D); g.restore(); };
    J.fx.push({ t: 0, d: anel ? 13 : 10, cima: (g, q, X, Y) => pinta(g, x - X, y - Y, q.t / q.d, 1), brilho: J.op.leve || this.fraco ? null : (g, q, X, Y) => pinta(g, x - X, y - Y, q.t / q.d, .5) }); if (ehNoite()) luz(x, y, 60 * f, cor, 1);
  },
  // chamado para cada inimigo atingido. mata: caiu com este golpe
  acertou(e, d, crit, mult, a, mata) {
    const flecha = a.tipo === 'flecha' || a.tipo === 'dardo', an = flecha || !P ? Math.atan2(e.y - P.y, e.x - P.x) : a.ang !== undefined && a.A && a.A.arco < 60 ? a.ang : Math.atan2(e.y - P.y, e.x - P.x), f = clamp((flecha ? .62 : .8) + (mult > 1.4 ? .38 : 0) + (crit ? .32 : 0) + (mata ? .15 : 0), .5, 1.65), z = e.alt * .5 + (e.z || 0), x = e.x - Math.cos(an) * e.r * .4, y = e.y - Math.sin(an) * e.r * .3, S1 = !SEM_SANGUE[e.tipo] && !(e.B.assombra);
    this.estouro(x, y - z, an, f, crit ? '#ffd23a' : e.tipo === 'fogo' || armaAtual() === 'lingua' ? '#ff9a3a' : '#ffe9b0'); const m = this.mola(e), p = 1 / Math.sqrt(e.peso || 1); m[1] += .16 * f * p; m[3] += Math.cos(an) * .075 * f * p;
    const cores = S1 ? SANGUE_COR : e.tipo === 'toco' ? ['#93796a', '#534137', '#5a7a2a'] : ['#ffe0a0', '#c8b890', '#fff4d0']; for (let i = 0; i < (this.fraco ? 3 : 4 + f * 5); i++) { const q = an + rnd(-.55, .55), v = rnd(1.2, 4.6) * f; part(x, y, { z: z + rnd(-5, 5), vx: Math.cos(q) * v, vy: Math.sin(q) * v * .72, vz: rnd(.2, 2.2), g: .15, cor: escolha(cores), r: chance(.35) ? 2 : 1, v: irnd(16, 32) }); } for (let i = 0; i < (this.fraco ? 1 : 3 * f); i++) { const q = an + rnd(-1, 1), v = rnd(2, 5) * f; part(x, y, { z, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .7, vz: rnd(-.2, 1.4), g: .06, at: .9, cor: escolha(['#fff4cc', '#ffd880']), v: irnd(8, 15), brilha: 1 }); }
    if (S1 && !flecha && chance(.35 + f * .25)) this.marca(e.x + Math.cos(an) * 12, e.y + Math.sin(an) * 9, 'sangue', 6 * f, an); this.chute(an, flecha ? .8 : 1.5 * f); this.som(f); if (f > 1.1) { Nit.onda(x, y - z, f); Nit.soco = Math.max(Nit.soco, (f - .9) * 1.1); }
    if (mata && e.mestre) this.lentoT = 30;
  },
  chute(a, f) { if (J.op.tremor === false) return; cam.x += Math.cos(a) * f; cam.y += Math.sin(a) * f * .8; },
  som(f) { if (this.somT === J.t) return; this.somT = J.t; Som.fx('peso', f); },
  // você apanhou
  apanhou(d, ox, oy) {
    const a = Math.atan2(P.y - oy, P.x - ox) || 0, f = clamp(.7 + d / 40, .7, 1.5); this.estouro(P.x - Math.cos(a) * 4, P.y - 22, a, f * .8, '#ff9a80'); const m = this.mola(P); m[1] += .12 * f; m[3] += Math.cos(a) * .06 * f; this.chute(a, 2.6 * f); Som.fx('peso', f * .8); if (d > P.max * .12) { Nit.onda(P.x, P.y - 20, f * .8); Nit.soco = Math.max(Nit.soco, .4); }
    J.fx.push({ t: 0, d: 18, tela(g, q, W, H) { const c = Forno.pega('verm', 160, 100, v => { const d = v.createRadialGradient(80, 50, 36, 80, 50, 98); d.addColorStop(0, 'rgba(150,16,8,0)'); d.addColorStop(1, 'rgba(150,16,8,1)'); v.fillStyle = d; v.fillRect(0, 0, 160, 100); }); g.globalAlpha = Math.min(1, .46 * (1 - q.t / q.d) * f); g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, W, H); g.globalAlpha = 1; } });
  }
};
/* o corpo cai: voa para trás com o golpe, tomba, bate no chão e assenta */
{ const t0 = Corpo.prototype.tick, d0 = Corpo.prototype.des;
  Corpo.prototype.tick = function () {
    if (this.vq === undefined) { const e = this.e, k = 1 / Math.sqrt(e.peso || 1); this.vx = clamp(e.kx * 1.5, -5, 5) * k; this.vy = clamp(e.ky * 1.5, -4, 4) * k; this.vq = Math.min(1, Math.hypot(this.vx, this.vy) / 3); this.gx = Math.sign(this.vx || (e.lado || 1)); this.kx = this.ky = 0; if (!e.gente) { this.am = [0, 0, 0, 0]; } }
    if (this.t < 15) { mover(this, this.vx, this.vy); this.vx *= .88; this.vy *= .88; this.k = this.y; if (this.t === 11) { poeira(this.x, this.y, 8, 1.4); Som.fx('passo', 1.3); if (this.am) this.am[1] = .085; } } else if (this.am) { const a = this.am; a[1] = (a[1] - a[0] * .24) * .74; a[0] = Math.max(-.025, a[0] + a[1]); if (this.t > 46) this.am = null; } return t0.call(this);
  };
  Corpo.prototype.des = function (g, x, y) {
    const e = this.e, F = e.folha()[e.pele || e.tipo]; if (this.t >= 11 || e.gente || !F || this.vq === undefined) return this.am && Math.abs(this.am[0]) > .012 ? (g.save(), g.translate(meio(x), meio(y)), g.scale(1 + this.am[0] * .8, 1 - this.am[0]), d0.call(this, g, 0, 0), g.restore()) : d0.call(this, g, x, y);
    const k = this.t / 11, im = imgDe(e), a = F[e.an] || F.anda, l = a[dir8(e.ang)], s = l[quadroV(e, F[e.an] ? e.an : 'anda', l)] || l[0], K = e.esc || 1, z = Math.sin(k * PI) * (7 + this.vq * 9) + e.alt * .16 * k; g.save(); g.translate(meio(x), meio(y - z)); g.translate(0, -e.alt * .3); g.rotate(this.gx * k * k * 1.15); g.translate(0, e.alt * .3); g.imageSmoothingEnabled = true; pintar(g, im, s, -s[4] * K, -s[5] * K, s[2] * K, s[3] * K); if (e.tinta) desCor(g, im, s, 0, 0, e.tinta, .34, K); if (this.t < 5) desCor(g, im, s, 0, 0, '#fff6e8', .7 * (1 - this.t / 5), K); g.restore(); g.imageSmoothingEnabled = Tela.liso;
  };
}
