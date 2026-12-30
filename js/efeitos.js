'use strict';
/* ============================================================
   EFEITOS: luz, fumaça, pedra, folha e faísca com textura de verdade.
   as máscaras são brancas e ganham cor aqui, uma vez só; as peças já vêm pintadas
   passes: 'chao' (embaixo de todos), 'cima' (por cima) e 'luz' (soma luz, depois do escuro da noite)
   ============================================================ */
const Ef = {
  l: [], f: null,
  ok() { return !!folha('ef_luz'); },
  // prepara as cores dos poderes que estão nas teclas enquanto o jogo está folgado, para o primeiro uso não engasgar
  aquece() { const l = [...EFD.aquece.golpe]; for (const p of S.pod || []) if (p) l.push(...EFD.aquece[p]); this.fila = l.filter(k => !Forno.f['ef|' + k]); if (this.quente) return; const um = d => { if (!this.fila.length) { this.quente = 0; return; } if (this.ok() && folha('ef_traco')) { let n = 0; do { const [a, b, c] = this.fila.shift().split('|'); this.tinta(a, b, +c); n++; } while (this.fila.length && n < 6 && d.timeRemaining() > 6); } vez(); }, vez = () => (window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)))(um); this.quente = 1; vez(); },
  pouco() { return J.op.leve || Imp.fraco; },
  // a máscara já na cor pedida. tam: lado da cópia guardada
  tinta(n, cor, tam = 256) {
    const k = `ef|${n}|${cor}|${tam}`; let c = Forno.f[k]; if (c) return c; const X = EFD.traco[n], im = folha(X ? 'ef_traco' : 'ef_luz'), i = X ? 0 : EFD.luz.k[n]; if (!im || i === undefined) return null;
    if (X) tam = X[2]; c = Forno.f[k] = document.createElement('canvas'); c.width = c.height = tam; const g = c.getContext('2d'), C = EFD.luz.c; g.imageSmoothingQuality = 'high'; if (X) g.drawImage(im, X[0], X[1], tam, tam, 0, 0, tam, tam); else g.drawImage(im, i % EFD.luz.n * C, (i / EFD.luz.n | 0) * C, C, C, 0, 0, tam, tam); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, tam, tam); return c;
  },
  // desenha a máscara. ch: achatado no chão; r: giro
  d(g, n, cor, x, y, w, a = 1, r = 0, ch = 0, h = w, vira = 0) { if (a <= .006 || w <= 0) return; const c = this.tinta(n, cor, w < 60 ? 128 : 256); if (!c) return; g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(1, a); g.translate(x, y); if (ch) g.scale(1, ch); if (r) g.rotate(r); if (vira) g.scale(-1, 1); g.drawImage(c, -w / 2, -h / 2, w, h); g.restore(); },
  // peça pintada: flecha, pedra, folha, casca, abelha
  peca(g, n, x, y, a = 1, r = 0, e = 1, vira = 0) { const s = EFD.peca[n], im = folha('ef_peca'); if (!im || a <= .01) return; g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(1, a); g.translate(x, y); if (r) g.rotate(r); g.scale(vira ? -e : e, e); g.drawImage(im, s[0], s[1], s[2], s[3], -s[4] / DEN, -s[5] / DEN, s[2] / DEN, s[3] / DEN); g.restore(); },
  chao(g, n, x, y, w, a = 1, r = 0, ch = .68) { const s = EFD.chao[n], im = folha('ef_chao'); if (!im || a <= .01) return; g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = Math.min(1, a); g.translate(x, y); g.scale(1, ch); if (r) g.rotate(r); g.drawImage(im, s[0], s[1], s[2], s[2], -w / 2, -w / 2, w, w); g.restore(); },
  soma(g, fn) { const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = o; },

  /* ---------- partículas com textura ---------- */
  // o: cor, z, vx, vy, vz, g, w0, w1 (tamanho no começo e no fim), h (altura, em vezes a largura), r, vr, a, v (vida), m (passe), at (atrito), ch, dir (vira para onde vai), pc (peça pintada), quica
  p(n, x, y, o = {}) { if (this.l.length > (this.pouco() ? 90 : 260)) return; this.l.push({ n, x, y, z: 0, vx: 0, vy: 0, vz: 0, g: 0, w0: 20, w1: o.w0 || 20, h: 1, r: 0, vr: 0, a: 1, v: 30, m: 'cima', at: 1, ch: 0, cor: '#ffffff', t: 0, ...o }); this.liga(); },
  liga() { if (this.f && J.fx.includes(this.f)) return; const pinta = (g, X, Y, m) => { for (const p of this.l) if (p.m === m && p.t >= 0) this.um(g, p, X, Y); g.globalAlpha = 1; }; this.f = { t: 0, d: 1e9, chao: (g, q, X, Y) => pinta(g, X, Y, 'chao'), cima: (g, q, X, Y) => { pinta(g, X, Y, 'cima'); if (this.pouco()) this.soma(g, () => pinta(g, X, Y, 'luz')); }, brilho: (g, q, X, Y) => { if (!this.pouco()) pinta(g, X, Y, 'luz'); } }; J.fx.push(this.f); },
  um(g, p, X, Y) { const k = p.t / p.v, w = lerp(p.w0, p.w1, 1 - (1 - k) ** 2), a = p.a * Math.min(1, (1 - k) * (p.some || 2.2), p.nasce ? p.t / p.nasce : 1), x = p.x - X, y = p.y - Y - p.z, r = p.dir ? Math.atan2(p.vy - p.vz, p.vx) + PI / 2 : p.r; if (p.pc) this.peca(g, p.n, x, y, a, r, w, p.vira); else this.d(g, p.n, p.cor, x, y, w, a, r, p.ch, w * p.h); },
  tick() { filtra(this.l, p => { if (++p.t <= 0) return true; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= p.g; p.vx *= p.at; p.vy *= p.at; p.r += p.vr; if (p.ondula) p.x += Math.sin(p.t * .11 + p.ondula) * .5; if (p.z < 0) { p.z = 0; if (p.quica && p.vz < -.7) { p.vz *= -.42; p.vx *= .6; p.vy *= .6; p.vr *= .5; } else { p.vz = 0; if (p.g) { p.vx *= .8; p.vy *= .8; p.vr *= .6; } } } return p.t < p.v; }); if (!this.l.length && this.f) { this.f.d = 0; this.f = null; } },
  // efeito solto, com desenho próprio
  fx(d, o) { const x = { t: 0, d, ...o }; J.fx.push(x); return x; },

  /* ---------- receitas prontas ---------- */
  poeira(x, y, n, r, cor = '#b89a72', f = 1) { if (this.pouco()) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(-.3, .3), v = rnd(.7, 1.5) * f; this.p(escolha(['smoke_01', 'smoke_04', 'smoke_07', 'smoke_09']), x + Math.cos(a) * r, y + Math.sin(a) * r * .66, { cor, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .66, vz: rnd(.05, .35), at: .94, w0: rnd(14, 24) * f, w1: rnd(44, 74) * f, r: rnd(TAU), vr: rnd(-.02, .02), a: rnd(.35, .6), v: irnd(28, 52) }); } },
  pedras(x, y, n, f = 1) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.8, 3.2) * f; this.p('pedra' + irnd(0, 5), x + Math.cos(a) * 8, y + Math.sin(a) * 6, { pc: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(2, 4.8) * f, z: 3, g: .19, w0: rnd(.4, .95), vr: rnd(-.25, .25), r: rnd(TAU), v: irnd(54, 90), some: 6, quica: 1 }); } },
  folhas(x, y, n, r, f = 1) { for (let i = 0; i < n; i++) { const a = rnd(TAU), v = rnd(.4, 2.2) * f; this.p('folha' + irnd(0, 7), x + Math.cos(a) * r, y + Math.sin(a) * r * .66, { pc: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(.6, 2.2) * f, z: rnd(4, 20), g: .045, at: .96, w0: rnd(.35, .7), vr: rnd(-.16, .16), r: rnd(TAU), v: irnd(46, 84), ondula: rnd(.1, 6) }); } },
  faiscas(x, y, z, n, cor, f = 1, an, abre = PI) { if (this.pouco()) n = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const a = (an === undefined ? rnd(TAU) : an) + rnd(-abre, abre), v = rnd(1.6, 5) * f; this.p('trace_06', x, y, { cor, m: 'luz', z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(-.2, 1.7) * f, g: .09, at: .93, w0: rnd(3, 5) * f, w1: 1.2, h: rnd(3.4, 6), dir: 1, v: irnd(12, 24) }); } },
  anel(x, y, r, cor, d = 20, n = 'circle_03', a = 1) { this.fx(d, { chao: (g, q, X, Y) => { const k = q.t / d; this.soma(g, () => this.d(g, n, cor, x - X, y - Y, r * 2.35 * sai3(k), a * (1 - k) ** 1.2, 0, .66)); }, brilho: this.pouco() ? null : (g, q, X, Y) => { const k = q.t / d; this.d(g, n, cor, x - X, y - Y, r * 2.35 * sai3(k), a * .5 * (1 - k) ** 1.4, 0, .66); } }); },
  clarao(x, y, z, w, cor, d = 9, n = 'star_08') { const r = rnd(TAU); this.fx(d, { brilho: (g, q, X, Y) => { const k = q.t / d; this.d(g, 'light_02', cor, x - X, y - Y - z, w * 1.5, (1 - k) * .55); this.d(g, n, cor, x - X, y - Y - z, w * (1 - k * .5), 1 - k, r); this.d(g, 'magic_05', '#ffffff', x - X, y - Y - z, w * .6 * (1 - k), 1 - k, r); } }); },
  queimado(x, y, w, cor = '#120d08', v = 260, n = 'scorch_02') { const r = rnd(TAU); this.fx(v, { chao: (g, q, X, Y) => this.d(g, n, cor, x - X, y - Y, w, Math.min(.7, (v - q.t) / 80), r, .66) }); },
  corte(x, y, z, w, cor, r = rnd(TAU)) { this.fx(12, { brilho: (g, q, X, Y) => { const k = q.t / 12, e = sai3(Math.min(1, k * 2)); this.d(g, 'scratch_01', cor, x - X, y - Y - z, w * (.7 + .5 * e), (1 - k) * .9, r); this.d(g, 'trace_06', '#ffffff', x - X, y - Y - z, w * .16 * (1 - k), 1 - k * k, r + PI / 4, 0, w * (.7 + .8 * e)); } }); },

  /* ---------- Quebra-chão ---------- */
  salto(x, y, r) { this.poeira(P.x, P.y, 9, 10); this.anel(P.x, P.y, 46, '#ffe0b0', 16); this.fx(26, { chao: (g, q, X, Y) => { const k = q.t / 26; this.soma(g, () => { this.d(g, 'grafismo', '#ffb060', x - X, y - Y, r * 2 * (1.25 - .25 * k), .25 + .5 * k, -k * 1.2, .66); this.d(g, 'circle_04', '#ffd8a0', x - X, y - Y, r * 2.6 * (1.3 - k * .8), k * .8, 0, .66); }); } }); },
  impacto(x, y, R) {
    this.clarao(x, y, 12, R * 1.05, '#ffc880', 9); this.anel(x, y, R * 1.12, '#fff0d0', 18); this.anel(x, y, R * .9, '#ff9a48', 28, 'circle_01'); const r = rnd(TAU);
    this.fx(16, { brilho: (g, q, X, Y) => { const k = q.t / 16; this.d(g, 'effect_2', '#ffc070', x - X, y - Y - 4, R * (1.3 + sai3(k)), (1 - k) * .9, r, .7); this.d(g, 'scorch_03', '#ffb870', x - X, y - Y, R * (1.1 + .7 * sai3(k)), (1 - k) * .5, -r, .66); } });
    this.fx(460, { chao: (g, q, X, Y) => { const t = q.t, k = sai3(Math.min(1, t / 9)); this.d(g, 'scorch_03', '#1c120a', x - X, y - Y, R * 2 * k, Math.min(.5, (460 - t) / 120), r, .66); this.chao(g, 'racha', x - X, y - Y, R * 2.15 * k, Math.min(1, (460 - t) / 110), r); if (t < 120) this.soma(g, () => this.d(g, 'brasa', '#ff7a1c', x - X, y - Y, R * 2.15 * k, (1 - t / 120) ** 1.4, r, .68)); }, brilho: this.pouco() ? null : (g, q, X, Y) => { if (q.t < 110) this.d(g, 'brasa', '#ff9a3c', x - X, y - Y, R * 2.15 * sai3(Math.min(1, q.t / 9)), .85 * (1 - q.t / 110) ** 1.6, r, .68); } });
    this.poeira(x, y, 18, R * .34, '#a88a64', 1.35); for (let i = 0; i < 7; i++) { const a = rnd(TAU), q = rnd(6, R * .5); this.p(escolha(['dirt_01', 'dirt_02', 'dirt_03']), x + Math.cos(a) * q, y + Math.sin(a) * q * .66, { cor: escolha(['#5a4028', '#74563a', '#3c2a1a']), vx: Math.cos(a) * rnd(.3, 1.2), vy: Math.sin(a) * .6, vz: rnd(1.6, 3.2), g: .13, w0: rnd(20, 34), w1: rnd(70, 110), r: rnd(TAU), v: irnd(30, 46), a: .95 }); } this.pedras(x, y, this.pouco() ? 8 : 17, 1.15); this.faiscas(x, y, 6, 16, '#ffc070', 1.2);
    this.p('smoke_10', x, y, { cor: '#c8ac84', w0: R * .8, w1: R * 2.7, ch: .6, a: .6, v: 44, m: 'chao', r, vr: .01 }); luz(x, y, 240, '#ffb060', 1);
  },

  /* ---------- Redemoinho ---------- */
  rodopio(R, cor) {
    const x = this.fx(400, {
      f: q => q.sai ? Math.max(0, 1 - (q.t - q.sai) / 13) : Math.min(1, q.t / 7),
      chao: (g, q, X, Y) => { const f = q.f(q), a = P.x - X, b = P.y - Y; this.d(g, 'smoke_10', '#c0a47c', a, b, R * 2.9, .5 * f, q.t * .13, .64); this.soma(g, () => { this.d(g, 'twirl_01', '#e0b080', a, b, R * 2.7, .55 * f, q.t * .3, .64); this.d(g, 'twirl_01', '#ff8a50', a, b, R * 2.2, .45 * f, q.t * .3 + 2.6, .64); }); },
      cima: (g, q, X, Y) => { const f = q.f(q), a = P.x - X, b = P.y - Y - 19, s = 1 + Math.sin(q.t * .5) * .04; this.soma(g, () => { const pc = this.pouco(); for (let i = 0; i < (pc ? 1 : 3); i++) this.d(g, 'twirl_03', cor, a, b + i * 2, R * 2.55 * s, .85 * f, P.ang + i * TAU / 3, .66); if (!pc) this.d(g, 'effect_4', '#ff6a3a', a, b, R * 2.7, .75 * f, P.ang * .8, .66); this.d(g, 'twirl_02', '#ffffff', a, b, R * 2.4 * s, .95 * f, P.ang, .66); }); },
      brilho: this.pouco() ? null : (g, q, X, Y) => { const f = q.f(q), a = P.x - X, b = P.y - Y - 19; for (let i = 0; i < 2; i++) this.d(g, 'twirl_03', cor, a, b, R * 2.55, .55 * f, P.ang + i * PI, .66); this.d(g, 'twirl_02', '#fff4e0', a, b, R * 2.4, .6 * f, P.ang, .66); const c = Math.cos(P.ang + .3) * R, s = Math.sin(P.ang + .3) * R * .66; this.d(g, 'star_07', '#ffffff', a + c, b + s, 34, .9 * f, q.t * .2); }
    }); this.anel(P.x, P.y, R * 1.1, cor, 16, 'circle_02'); this.poeira(P.x, P.y, 8, 14); return x;
  },
  rodopioTick(R) { const a = P.ang + rnd(-.5, .5), c = Math.cos(a), s = Math.sin(a); this.p('trace_06', P.x + c * R * .92, P.y + s * R * .62, { cor: escolha(['#ffffff', '#ffd8b0', '#ff9a68']), m: 'luz', z: rnd(10, 28), vx: -s * 3.6 + c, vy: c * 2.5 + s * .6, at: .9, w0: 4.4, w1: 1.4, h: rnd(5, 9), dir: 1, v: 15 }); if (this.t2 = !this.t2) this.p(escolha(['smoke_01', 'smoke_04']), P.x + c * R * .8, P.y + s * R * .55, { cor: '#bfa27a', vx: -s * 1.6 + c * .6, vy: c * 1.1, vz: .2, at: .95, w0: 14, w1: 42, r: a, a: .42, v: 28 }); if (chance(.16)) this.folhas(P.x, P.y, 1, R * .8, 1.2); },

  /* ---------- Rasgo de vento ---------- */
  rasgo(a) {
    const x0 = P.x, y0 = P.y; this.anel(x0, y0, 54, '#b8f0ff', 18, 'circle_02'); this.poeira(x0, y0, 7, 8, '#c8d8d8', .9); this.fx(20, { brilho: (g, q, X, Y) => { const k = q.t / 20; this.d(g, 'twirl_02', '#a8ecff', x0 - X, y0 - Y - 14, 70 + 60 * k, 1 - k, q.t * .4, .7); } });
    this.fx(17, { brilho: (g, q, X, Y) => { const k = q.t / 17, c = Math.cos(a), s = Math.sin(a), x = P.x - X + c * 10, y = P.y - Y - 20 + s * 8, f = Math.min(1, q.t / 3) * (1 - k * k); this.d(g, 'slash_03', '#58c0f0', x - c * 6, y - s * 5, 138, f * .9, a); this.d(g, 'slash_03', '#e8fcff', x, y, 116, f, a); this.d(g, 'trace_05', '#d8f8ff', x - c * 44, y - s * 38, 30, f * .8, a + PI / 2, 0, 150); } });
  },
  rasgoTick(a, t) {
    if (t % 2 === 1) { const l = camadas({ d: P.d, an: 'e', q: 3 }), x = P.x, y = P.y; this.fx(20, { cima: (g, q, X, Y) => { const k = q.t / 20; for (const [im, s] of l) if (im) desCor(g, im, s, meio(x - X), meio(y - Y), '#8ce4ff', .42 * (1 - k)); }, brilho: this.pouco() ? null : (g, q, X, Y) => { const k = q.t / 20; for (const [im, s] of l) if (im) desCor(g, im, s, meio(x - X), meio(y - Y), '#58c8ff', .24 * (1 - k)); } }); }
    for (let i = 0; i < 3; i++) { const o = rnd(-24, 24); this.p('trace_06', P.x - Math.sin(a) * o, P.y + Math.cos(a) * o * .8, { cor: escolha(['#ffffff', '#a8ecff', '#d8f8ff']), m: 'luz', z: rnd(4, 40), vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.2, w0: rnd(3, 7), w1: 1, h: rnd(12, 24), r: a + PI / 2, v: irnd(12, 22), a: .9 }); } if (t % 2) this.poeira(P.x, P.y, 1, 4, '#c0c4b4', .8); if (t % 3 === 0) this.folhas(P.x, P.y, 1, 8, 1.1);
  },

  /* ---------- Trovão ---------- */
  invoca() { const x = P.x, y = P.y; this.fx(56, { chao: (g, q, X, Y) => { const k = q.t / 56, f = Math.min(1, q.t / 8) * Math.min(1, (56 - q.t) / 16); this.soma(g, () => { this.d(g, 'grafismo', '#b48cff', x - X, y - Y, 150 * (.7 + .3 * sai3(Math.min(1, k * 2))), .95 * f, k * 1.6, .66); this.d(g, 'twirl_01', '#7ab4ff', x - X, y - Y, 176, .5 * f, -k * 5, .66); }); }, brilho: (g, q, X, Y) => { const f = Math.min(1, q.t / 8) * Math.min(1, (56 - q.t) / 16); this.d(g, 'grafismo', '#8c78ff', x - X, y - Y, 150, .45 * f, q.t / 56 * 1.6, .66); if (q.t % 6 < 4) this.d(g, 'spark_03', '#c8dcff', P.x - X, P.y - Y - 26, 74, .9 * f, (q.t / 6 | 0) * 1.9); } }); },
  nuvem(x, y) { for (let i = 0; i < 4; i++) this.p(escolha(['smoke_04', 'smoke_07', 'smoke_09']), x + rnd(-30, 30), y + rnd(-6, 6), { cor: escolha(['#28303e', '#3a4456', '#1c222e']), z: rnd(176, 204), vx: rnd(-.2, .2), w0: rnd(50, 70), w1: rnd(96, 130), r: rnd(TAU), vr: rnd(-.01, .01), a: .72, v: irnd(50, 72), nasce: 10 }); },
  raio(x, y) {
    const h = 214; this.queimado(x, y, 92, '#0c0c14', 300, 'scorch_01'); this.anel(x, y, 64, '#a8d8ff', 18); luz(x, y - 20, 260, '#a8c8ff', 1); this.faiscas(x, y, 6, 12, '#c8e8ff', 1.25); this.poeira(x, y, 5, 8, '#8a8490', .9);
    this.fx(24, { brilho: (g, q, X, Y) => { const k = q.t / 24, v = q.t / 3 | 0, f = (1 - k) * (q.t < 4 ? 1 : q.t % 3 ? .9 : .45), a = x - X, b = y - Y; this.d(g, 'light_02', '#6aa8ff', a, b - 60, 230, .5 * (1 - k)); this.d(g, 'trace_05', '#8cc4ff', a, b - h / 2, 74, f * .9, 0, 0, h * 1.3); this.d(g, 'spark_06', '#9cd4ff', a, b - h / 2 + 6, 150, f, 0, 0, h * 1.12, v & 1); this.d(g, 'spark_05', '#ffffff', a, b - h / 2 + 6, 120, f, 0, 0, h * 1.12, v & 2); this.d(g, 'spark_02', '#c8e8ff', a, b - 4, 120 * (.8 + k * .5), f, v * 1.7, .66); this.d(g, 'star_08', '#ffffff', a, b - 6, 90 * (1 - k), 1 - k); } });
    for (let i = 0; i < 5; i++) this.p(escolha(['spark_01', 'spark_03']), x + rnd(-22, 22), y + rnd(-10, 10), { cor: '#a8dcff', m: 'luz', z: rnd(4, 34), w0: rnd(26, 46), w1: 20, r: rnd(TAU), vr: rnd(-.3, .3), v: irnd(10, 18), t: -irnd(6, 34) });
  },

  /* ---------- Laço ---------- */
  prende(e) {
    this.fx(230, { cima: (g, q, X, Y) => { if (e.morto || !(e.presoT > 0)) { q.t = 1e9; return; } const f = Math.min(1, q.t / 7), x = e.x - X, y = e.y - Y, rx = Math.max(10, e.r * 1.15) * (1.9 - .9 * f), al = e.alt || 40; for (const [z, w] of [[al * .22, 1], [al * .4, .92], [al * .56, .8]]) corda(g, x, y - z * f - 2, rx * w, rx * w * .42, q.t * .02); g.globalAlpha = 1; }, chao: (g, q, X, Y) => { if (e.morto) return; this.soma(g, () => this.d(g, 'grafismo', '#7ce068', e.x - X, e.y - Y, 74, .6 * Math.min(1, q.t / 8, (230 - q.t) / 30), q.t * .02, .66)); } });
    this.fx(18, { brilho: (g, q, X, Y) => { const k = q.t / 18; this.d(g, 'twirl_02', '#a8ff90', e.x - X, e.y - Y - 14, 60 + 60 * k, 1 - k, q.t * .5, .7); } }); this.folhas(e.x, e.y, 12, 10, 1.2); this.poeira(e.x, e.y, 6, 10); this.anel(e.x, e.y, 44, '#b8ff9c', 16);
  },

  /* ---------- Matilha ---------- */
  chega(x, y, cor) { this.anel(x, y, 40, cor, 20, 'circle_02'); this.clarao(x, y, 12, 90, cor, 14); this.fx(24, { brilho: (g, q, X, Y) => { const k = q.t / 24; this.d(g, 'twirl_02', cor, x - X, y - Y - 8, 90 * (1.2 - k * .6), 1 - k, -q.t * .4, .66); this.d(g, 'trace_05', cor, x - X, y - Y - 40, 40 * (1 - k), (1 - k) * .9, 0, 0, 120); } }); for (let i = 0; i < 6; i++) this.p('star_02', x + rnd(-14, 14), y + rnd(-6, 6), { cor, m: 'luz', z: rnd(0, 16), vz: rnd(.4, 1.5), w0: rnd(10, 20), w1: 3, v: irnd(20, 40), r: rnd(TAU) }); }
};
/* pata acesa no chão */
{ const t0 = Ef.tinta; Ef.tinta = function (n, cor, tam) { if (n !== 'pata') return t0.call(this, n, cor, tam); return Forno.pega('ef|pata|' + cor, 48, 48, g => { g.fillStyle = cor; g.shadowColor = cor; g.shadowBlur = 6; g.beginPath(); g.ellipse(24, 30, 8.5, 7, 0, 0, TAU); g.fill(); for (const [x, y, r] of [[12, 21, -.5], [19.5, 14.5, -.15], [28.5, 14.5, .15], [36, 21, .5]]) { g.beginPath(); g.ellipse(x, y, 3.7, 5, r, 0, TAU); g.fill(); } }); }; }
/* a metade da frente de uma volta de corda torcida */
function corda(g, x, y, rx, ry, giro) { g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, -.12, PI + .12); g.strokeStyle = '#1c1206'; g.lineWidth = 5.4; g.stroke(); g.strokeStyle = '#9a7434'; g.lineWidth = 3.8; g.stroke(); g.strokeStyle = '#e8cc88'; g.lineWidth = 2.2; g.setLineDash([2.4, 2.6]); g.lineDashOffset = giro; g.stroke(); g.setLineDash([]); g.strokeStyle = 'rgba(255,250,220,.5)'; g.lineWidth = .7; g.beginPath(); g.ellipse(x, y - 1.2, rx, ry, 0, .2, PI - .2); g.stroke(); g.lineCap = 'butt'; }
