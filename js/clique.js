'use strict';
/* ============================================================
   CLIQUE: andar, atacar e usar as coisas só com o mouse
   ============================================================ */
const Rato = {
  q: null,        // o que o personagem está indo fazer: { tipo, x, y, rota, ... }
  seg: false,     // botão esquerdo apertado
  mirando: null, mirT: 0, sobre: null,
  ligado() { return J.op.clique !== false && !I.usaToque; },
  para() { this.q = null; I.eixoR = null; },

  /* ---------- caminho ---------- */
  livre(x, y) { return M.livre(x, y, P.r, P); },
  reta(x0, y0, x1, y1) { const d = dist(x0, y0, x1, y1), n = Math.ceil(d / 4); for (let i = 1; i <= n; i++) if (!this.livre(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; },
  // o lugar livre mais perto do ponto pedido; entre os iguais, o do lado do personagem
  pertoDe(x, y, max = 96) { if (this.livre(x, y)) return [x, y]; for (let d = 5; d <= max; d += 5) { let m = null, md = 1e9; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d, q = dist(X, Y, P.x, P.y); if (q < md && this.livre(X, Y)) { md = q; m = [X, Y]; } } if (m) return m; } return [x, y]; },
  // A* numa grade que nasce no pé do personagem. se o ponto não tem caminho, vai até onde der
  rota(x, y) {
    [x, y] = this.pertoDe(x, y); const preso = !this.livre(P.x, P.y), [x0, y0] = preso ? this.pertoDe(P.x, P.y, 60) : [P.x, P.y], sai = preso ? [[x0, y0]] : []; if (this.reta(x0, y0, x, y)) return [...sai, [x, y]];
    const G = 9, L = 256, N = L * L; if (!this._g) { this._g = new Float32Array(N); this._de = new Int32Array(N); this._v = new Uint32Array(N); this._n = 0; } const g = this._g, de = this._de, v = this._v, n = this._n += 2; // v = n: aberto, n+1: fechado
    const h = [], pos = (k, f) => { let i = h.length; h.push([f, k]); while (i) { const p = i - 1 >> 1; if (h[p][0] <= f) break; h[i] = h[p]; i = p; } h[i] = [f, k]; }, tira = () => { const t = h[0], u = h.pop(); if (h.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= u[0]) break; h[i] = h[c]; i = c; } h[i] = u; } return t[1]; };
    const ini = 128 * L + 128, X = k => x0 + (k % L - 128) * G, Y = k => y0 + ((k / L | 0) - 128) * G; g[ini] = 0; de[ini] = ini; v[ini] = n; pos(ini, 0); let m = ini, md = dist(x0, y0, x, y), c = 0;
    while (h.length && c++ < 6500) { const k = tira(); if (v[k] === n + 1) continue; v[k] = n + 1; const a = X(k), b = Y(k), d = dist(a, b, x, y); if (d < md) { md = d; m = k; } if (d < G * 1.1) break; const i = k % L, j = k / L | 0; if (i < 2 || j < 2 || i > L - 3 || j > L - 3) continue;
      for (let q = 0; q < 8; q++) { const di = DIR8[q][0], dj = DIR8[q][1], w = k + dj * L + di; if (v[w] === n + 1) continue; const z = g[k] + (di && dj ? 1.4142 : 1); if (v[w] === n && g[w] <= z) continue; if (v[w] !== n && !this.livre(X(w), Y(w))) { v[w] = n + 1; continue; } if (di && dj && !this.livre(a + di * G * .5, b + dj * G * .5)) continue; g[w] = z; de[w] = k; v[w] = n; pos(w, z + dist(X(w), Y(w), x, y) / G * 1.05); } }
    const o = []; for (let k = m; k !== ini; k = de[k]) o.push([X(k), Y(k)]); o.reverse(); if (md < G * 1.6 && (!o.length || this.reta(o[o.length - 1][0], o[o.length - 1][1], x, y))) o.push([x, y]);
    // tira as curvas que não servem para nada
    const l = []; let a = x0, b = y0, i = 0; while (i < o.length) { let j = i; while (j + 1 < o.length && j - i < 24 && this.reta(a, b, o[j + 1][0], o[j + 1][1])) j++; l.push(o[j]); [a, b] = o[j]; i = j + 1; } return [...sai, ...l];
  },

  /* ---------- o que está embaixo do cursor ---------- */
  bichoEm(x, y) { let m = null, md = 1e9; for (const e of J.bichos) { if (e.morto || e.sumiu || e.pacifico || oculto(e)) continue; const alt = e.alt || 30; if (Math.abs(x - e.x) > e.r + 9 || y > e.y + 9 || y < e.y - (e.z || 0) - alt - 6) continue; const d = dist(x, y, e.x, e.y - alt / 2); if (d < md) { md = d; m = e; } } return m; },
  // distância do clique até uma coisa que dá para usar; infinito se o clique caiu fora do desenho dela
  toca(c, x, y, o) {
    const dx = Math.abs(c.x - x), dy = c.y - y; if (o && o.s) { const s = o.s, w = Math.min(s[2], 110), h = Math.min(s[3], 96); if (Math.abs(c.x - o.x) > w / 2 + 2 || c.y > o.y + (s[3] - s[5]) + 3 || c.y < o.y + (s[3] - s[5]) - h - 3) return 1e9; return dist(c.x, c.y, o.x, o.y - Math.min(18, h / 3)); }
    if (o && o.e) return dx < 22 && dy < 14 && dy > -26 ? dist(c.x, c.y, x, y) : 1e9; if (o && o.gaiola) return dx < 34 && dy < 14 && dy > -44 ? dist(c.x, c.y, x, y - 14) : 1e9; if (o && o.pet) { const z = o.z || 0; return dx < 20 && dy < 10 - z && dy > -30 - z ? dist(c.x, c.y, x, y - 10 - z) : 1e9; } if (o) return dx < 15 * (o.verde ? 2.4 : 1) && dy < 10 && dy > -54 * (o.verde ? 1.6 : 1) ? dist(c.x, c.y, x, y - 22) * .7 : 1e9;
    const d = dist(c.x, c.y, x, y - 8); return d < 24 ? d : 1e9;
  },

  /* ---------- botão esquerdo ---------- */
  aperta(e) {
    if (!this.ligado() || e.shiftKey || P.est === 'pesca') return false; const [x, y] = doMundo(e.clientX, e.clientY); this.seg = true; this.segT = 0; const b = this.bichoEm(x, y);
    if (b) { this.q = { tipo: 'bicho', e: b, t: 0, x: b.x, y: b.y, rota: null }; this.marca(b.x, b.y, '#ff8a70', b.r + 7); return true; }
    const a = J.briga ? null : procurarAlvo({ x, y }); if (a) { this.q = { tipo: 'usar', alvo: a, t: 0, x: a.x, y: a.y, rota: this.rota(a.x, a.y), rep: a.o && a.o.no && COLETA[a.o.no].bater }; this.marca(a.x, a.y, '#ffe9a8', 13); return true; }
    if (S.flags.vara && !J.C.nada && !J.briga && M.agua(x, y)) { this.q = { tipo: 'pesca', t: 0, x, y, rota: this.rota(x, y) }; this.marca(x, y, '#a8dce0', 12); return true; }
    this.q = { tipo: 'ir', t: 0, x, y, rota: this.rota(x, y) }; this.marca(x, y, '#f4ecd0', 10); return true;
  },
  solta() { this.seg = false; },
  marca(x, y, cor, r) { J.fx.push({ t: 0, d: 24, chao(g, f, X, Y) { const k = f.t / f.d; g.globalAlpha = 1 - k; g.strokeStyle = cor; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x - X, y - Y, r * (1.25 - k * .7), r * (1.25 - k * .7) * .58, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }); },
  ataca(e) { this.para(); this.mirando = e; this.mirT = 26; if (this.seg) I.rato.ataque = true; I.apertar('ataque'); },
  alcance(e) { const A = ARMAS[armaAtual()]; return (A.classe === 'arco' ? 215 : deLonge(A) ? A.alc * .85 : A.alc * .82) + e.r; },

  tick() {
    I.eixoR = null; if (this.mirT > 0 && (--this.mirT === 0 || this.mirando.morto)) { this.mirando = null; this.mirT = 0; } if (J.t % 5 === 0) this.olhar(); if (!J.op.viuClique && J.t % 90 === 0) this.avisa(); const q = this.q; if (!q) return;
    if (!this.ligado() || I.eixo || I.eixoT || I.seg.cima || I.seg.baixo || I.seg.esq || I.seg.dir || P.est === 'morta' || P.est === 'pesca') return this.para(); if (++q.t > 2400) return this.para();
    // botão segurado: o destino acompanha o cursor
    if (q.tipo === 'ir' && this.seg && ++this.segT > 14 && J.t % 8 === 0) { const [x, y] = doMundo(I.mx, I.my); q.x = x; q.y = y; q.rota = dist(x, y, P.x, P.y) < 9 ? [] : this.rota(x, y); }
    const d = dist(P.x, P.y, q.x, q.y), ok = P.est === 'livre';
    if (q.tipo === 'bicho') { const e = q.e; if (e.morto || e.sumiu || oculto(e) || q.t > 600) return this.para(); q.x = e.x; q.y = e.y; const longe = deLonge(ARMAS[armaAtual()]); if (dist(P.x, P.y, e.x, e.y) <= this.alcance(e)) { if (ok || P.est === 'ataque' || P.est === 'guarda') this.ataca(e); else if (longe) I.eixoR = null; return; } if (!q.rota || q.t % 14 === 0) q.rota = this.rota(e.x, e.y); }
    else if (q.tipo === 'usar') {
      const a = q.alvo, r = a.r || 34; if (a.o && a.o.pet && q.t % 20 === 0) { a.x = q.x = a.o.x; a.y = q.y = a.o.y; q.rota = this.rota(a.x, a.y); }
      if (ok && (d < r * .72 || d < r && !(q.rota && q.rota.length))) { P.ang = Math.atan2(a.y - P.y, a.x - P.x); const u = procurarAlvo({ so: a }); if (!u) return this.para(); if (q.rep) { if (P.fol > 16 && P.comboT < 20) u.fn(); return; } this.para(); I.limpar(); u.fn(); return; }
    } else if (q.tipo === 'pesca' && ok && (q.t % 5 === 0 || !q.rota.length)) { const a = P.ang; P.ang = Math.atan2(q.y - P.y, q.x - P.x); if (Pesca.agua() && Pesca.pontoDe(66)) { this.para(); I.limpar(); return Pesca.comecar(); } P.ang = a; if (!q.rota.length) return this.para(); }
    const r = q.rota; if (!r || !r.length) { if (!(q.tipo === 'ir' && this.seg)) this.para(); return; } if (!ok) return;
    if (q.t % 6 === 0) while (r.length > 1 && this.reta(P.x, P.y, r[1][0], r[1][1])) r.shift();
    const dx = r[0][0] - P.x, dy = (r[0][1] - P.y) / .9, l = Math.hypot(dx, dy); if (l < (r.length > 1 ? 6 : 3)) { r.shift(); return; } const f = r.length > 1 ? 1 : clamp(l / 9, .35, 1); I.eixoR = [dx / l * f, dy / l * f];
    // travou em alguma quina: procura outro caminho; na segunda vez, desiste
    if (q.t % 26 === 0) { if (q.px !== undefined && dist(P.x, P.y, q.px, q.py) < 4) { if (q.trava) return this.para(); q.trava = 1; q.rota = this.rota(q.x, q.y); } else q.trava = 0; q.px = P.x; q.py = P.y; }
  },

  avisa() { if (!this.ligado() || S.tempo < 3600 || J.perigo > 0 || UI.pausa() || !matchMedia('(pointer:fine)').matches) return; J.op.viuClique = 1; Save.gravarOpcoes(J.op); UI.dica('Novidade: clique no chão para andar e segure para seguir o cursor. Clicar em bicho, morador ou planta também funciona.'); },

  /* ---------- cursor e nome do que está embaixo dele ---------- */
  olhar() {
    this.sobre = null; if (!this.ligado() || this.seg || P.est === 'pesca' || I.miraRato <= 0) { this.cur('default'); return; } const [x, y] = doMundo(I.mx, I.my), b = this.bichoEm(x, y); if (b) { this.sobre = { t: b.B.nome, cor: '#ffb8a0' }; return this.cur('crosshair'); }
    const a = J.briga ? null : procurarAlvo({ x, y }); if (a) { this.sobre = { t: a.rot, cor: '#ffe9a8' }; return this.cur('pointer'); } if (S.flags.vara && !J.C.nada && M.agua(x, y)) { this.sobre = { t: 'Pescar', cor: '#c0e4e8' }; return this.cur('pointer'); } this.cur('default');
  },
  cur(c) { if (this._c !== c) Tela.final.style.cursor = this._c = c; },
  hud(f) { const s = this.sobre; if (!s || J.est !== 'jogo' || UI.pausa() || I.miraRato <= 0) return; const k = Tela.dpr, x = I.mx * k, y = I.my * k - 16 * k; f.font = `700 ${Math.round(15 * k)}px Alegreya, serif`; f.textAlign = 'center'; f.lineJoin = 'round'; f.lineWidth = 4 * k; f.strokeStyle = 'rgba(18,16,12,.9)'; f.strokeText(s.t, x, y); f.fillStyle = s.cor; f.fillText(s.t, x, y); }
};
const DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
