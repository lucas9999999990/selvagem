'use strict';
/* ============================================================
   VISÃO: o zoom do jogo, o mapa que aproxima e a caixa de quantidade da loja
   ============================================================ */

/* ------------------------ Zoom do jogo ------------------------
   sete alturas de câmera em volta da normal. a troca é lisa: a tela pronta estica até o tamanho novo e só então o jogo redesenha */
const Visao = {
  F: [.5, .625, .75, 1, 1.25, 1.5, 2], s: 1, ox: 0, oy: 0, alvo: 0, quer: 0, ts: 0, ac: 0, acT: 0, n: 0,
  nivel() { const k = J.op && J.op.visao; return Number.isInteger(k) && k >= 0 && k < this.F.length ? k : 3; },
  // quanto cada ponto do mundo ocupa na tela, em cada altura. o limite evita pôr mata demais num monitor grande
  de(k) { const f = this.F[k], b = this.base; return f === 1 ? b : Math.max(Math.min(b, Math.ceil(Math.sqrt(this.px / 1e6) * 4) / 4), Math.round(b * f * 4) / 4); },
  zoom(base, px) { this.base = base; this.px = px; return this.de(J.est === 'jogo' ? this.nivel() : 3); },
  confere() { if (Tela.z !== this.de(J.est === 'jogo' ? this.nivel() : 3)) ajustarTela(); this.s = 1; this.alvo = this.quer = 0; Tela.final.style.transform = ''; },
  muda(d) { const a = this.nivel(); let k = a; do k += d; while (k > 0 && k < this.F.length - 1 && this.de(k) === this.de(a)); if (k < 0 || k >= this.F.length || this.de(k) === this.de(a)) { this.mostra(d > 0 ? 'Mais perto não dá' : 'Mais alto não dá'); return; } this.poe(k); },
  poe(k, mudo) { J.op.visao = k; J.op.viuZoom = 1; Save.gravarOpcoes(J.op); if (J.est === 'jogo') this.quer = this.de(k); if (!mudo) this.mostra(`Zoom ${Math.round(this.de(k) / this.base * 100)}%`); },
  mostra(t) { const e = $('zoomT') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'zoomT' })); e.textContent = t; e.classList.add('on'); clearTimeout(this._t); this._t = setTimeout(() => e.classList.remove('on'), 1100); },
  // onde a câmera vai ficar com a tela de outro tamanho
  mira(z) { const w = Tela.final.width / z, h = Tela.final.height / z, o = Faz.obra, x = o || J.foco ? cam.x + Tela.VW / 2 : P.x + cam.ax, y = o || J.foco ? cam.y + Tela.VH / 2 : P.y - 20 + cam.ay; const l = limCam(); return [clamp(x - w / 2, l[0], l[2] - Math.ceil(w)), clamp(y - h / 2, l[1], l[3] - Math.ceil(h)), w, h]; },
  troca(x, y) { ajustarTela(); const l = limCam(); cam.x = clamp(x, l[0], l[2] - Tela.VW); cam.y = clamp(y, l[1], l[3] - Tela.VH); if (Suave.cx !== null) { Suave.cx = cam.x; Suave.cy = cam.y; } if (Faz.obra) { Faz.obra.cx = cam.x; Faz.obra.cy = cam.y; Faz.obra.pan = null; Faz.obra.tec = 0; } },
  // a cada quadro, logo antes de desenhar a cena
  quadro(ts) {
    const dt = clamp(ts - this.ts, 1, 50); this.ts = ts; if (J.est !== 'jogo' || !P) { if (this.s !== 1 || this.alvo) this.confere(); return; } if (!J.op.viuZoom) this.avisa(); const W = Tela.final.width, H = Tela.final.height;
    if (this.quer) {
      const z = this.quer; this.quer = 0; this.alvo = z; if (z < Tela.z) { // subiu: a cena maior entra já, esticada, e encolhe até o lugar
        const ef = Tela.z * this.s, cx = cam.x + Tela.VW / 2, cy = cam.y + Tela.VH / 2, [, , w, h] = this.mira(z); this.troca(cx - w / 2, cy - h / 2); const s = this.s = ef / Tela.z; if (s !== 1) { this.ox = (W / 2 - (cx - cam.x) * z * s) / (1 - s); this.oy = (H / 2 - (cy - cam.y) * z * s) / (1 - s); }
      }
    }
    if (!this.alvo) return; const fim = this.alvo / Tela.z; this.s *= Math.pow(fim / this.s, 1 - Math.exp(-dt / 60));
    if (Math.abs(this.s / fim - 1) < .006) { if (this.alvo !== Tela.z) { const [x, y] = this.mira(this.alvo); this.troca(x, y); } this.s = 1; this.alvo = 0; Tela.final.style.transform = ''; return; }
    if (fim !== 1) { const [x, y, w, h] = this.mira(this.alvo); this.ox = (W / 2 - (x + w / 2 - cam.x) * Tela.z * fim) / (1 - fim); this.oy = (H / 2 - (y + h / 2 - cam.y) * Tela.z * fim) / (1 - fim); }
    const q = Tela.dpr, e = Tela.final.style; e.transformOrigin = `${this.ox / q}px ${this.oy / q}px`; e.transform = `scale(${this.s})`;
  },
  // cursor na tela esticada -> na cena, e o contrário
  ponto(x, y) { if (this.s === 1) return [x, y]; const a = this.ox / Tela.dpr, b = this.oy / Tela.dpr; return [a + (x - a) / this.s, b + (y - b) / this.s]; },
  naTela(x, y) { if (this.s === 1) return [x, y]; const a = this.ox / Tela.dpr, b = this.oy / Tela.dpr; return [a + (x - a) * this.s, b + (y - b) * this.s]; },
  avisa() { if (++this.n < 420 || J.perigo > 0 || UI.pausa() || I.usaToque || !matchMedia('(pointer:fine)').matches) return; J.op.viuZoom = 1; Save.gravarOpcoes(J.op); UI.dica('Novidade: role a roda do mouse para ver mais do alto ou mais de perto. O mapa, no {mapa}, também aproxima.'); },
  // uma volta da roda, ou o arrasto de dois dedos no touchpad, vira passos
  passos(e) { const t = performance.now(); if (t - this.acT > 260) this.ac = 0; this.acT = t; this.ac += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); if (Math.abs(this.ac) < 60) return 0; const d = this.ac > 0 ? -1 : 1; this.ac = 0; return d; }
};
addEventListener('wheel', e => {
  if (Mapa.on && !UI.qt) { if (e.target.closest('#mapaC')) { e.preventDefault(); Mapa.roda(e); } return; }
  if (J.est !== 'jogo' || e.ctrlKey || UI.pausa() || e.target.closest('#obra')) return; e.preventDefault(); const d = Visao.passos(e); if (d) Visao.muda(d);
}, { passive: false });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'INPUT' && e.target.type === 'text') return; const d = e.key === '+' || e.key === '=' ? 1 : e.key === '-' || e.key === '_' ? -1 : e.key === '0' ? 0 : null; if (d === null) return;
  if (Mapa.on && !UI.qt) { e.preventDefault(); if (d) Mapa.passo(d); else Mapa.tudo(); return; } if (J.est !== 'jogo' || UI.pausa()) return; e.preventDefault(); if (d) Visao.muda(d); else Visao.poe(3);
});
/* no celular, dois dedos na cena */
{ const l = new Map(); let d0 = 0; const dd = () => { const [a, b] = [...l.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }; addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || e.target !== Tela.final || UI.pausa() || Faz.obra) return; l.set(e.pointerId, [e.clientX, e.clientY]); if (l.size === 2) d0 = dd(); });
  addEventListener('pointermove', e => { if (!l.has(e.pointerId)) return; l.set(e.pointerId, [e.clientX, e.clientY]); if (l.size !== 2 || J.est !== 'jogo') return; const r = dd() / d0; if (r > 1.28 || r < .78) { d0 = dd(); Visao.muda(r > 1 ? 1 : -1); } }); const f = e => l.delete(e.pointerId); addEventListener('pointerup', f); addEventListener('pointercancel', f); }

/* ------------------------ Mapa ------------------------
   o mundo pintado sobre papel velho. o que ainda não foi visto continua só papel */
const Mapa = {
  on: 0, z: 0, u: 1, x: 0, y: 0, tu: 1, tx: 0, ty: 0, l: [], pts: new Map(), sujo: 1, ts: 0, perto: null,
  VILAS: ['acampamento', 'urucum', 'tambor', 'canoas', 'arara', 'arraial', 'vale'],
  pagina() { return `<div id="mapaC"><canvas id="mapa"></canvas><canvas id="mapaP" data-foco tabindex="-1" aria-label="Mapa. Arraste para mover e role para aproximar"></canvas><p class="mpD${J.op.viuMapa ? ' some' : ''}">${I.usaToque ? 'Arraste para mover. Dois dedos aproximam.' : 'Arraste para mover. Role para aproximar.'}</p><div id="mpN" class="some"></div><div class="mpB"><button data-f="mapaZ" data-v="1" aria-label="Aproximar">+</button><button data-f="mapaZ" data-v="-1" aria-label="Afastar">&minus;</button><button data-f="mapaEu" class="eu">Onde estou</button><button data-f="mapaTudo" class="eu">Mapa todo</button></div></div>`; },
  abre() {
    this.c = $('mapa'); this.p = $('mapaP'); if (!this.c) return; this.g = this.c.getContext('2d', { alpha: false }); this.q = this.p.getContext('2d'); this.cw = 0; this.mede(); this.lista(); this.fazenda(); this.nevoa(); this.pts.clear(); this.perto = null;
    const novo = !J.op.viuBrasil; if (novo) { J.op.viuBrasil = 1; Save.gravarOpcoes(J.op); } const z = novo ? 1 : clamp(this.z || Math.max(.2 / this.k0, this.capa), 1, this.max); this.u = this.tu = 1 / z; [this.x, this.y] = [this.tx, this.ty] = this.prende(...this.de(P.x, P.y), z); for (const k in REGIAO) for (const q of REGIAO[k].arte) if (q[0] === 'b') folha(FOLHA_DE[q[1]]); this.sujo = 1; this.on = 1; this.n = 0; this.ts = performance.now(); const p = this.p;
    p.addEventListener('pointerdown', e => { p.setPointerCapture(e.pointerId); this.pts.set(e.pointerId, [e.clientX, e.clientY]); this.mexeu = this.pts.size > 1 ? 9 : 0; this.d0 = 0; p.classList.add('pega'); });
    p.addEventListener('pointermove', e => { const a = this.pts.get(e.pointerId); if (!a) { this.olha(e); return; } const b = [e.clientX, e.clientY], k = this.k0 / this.u; this.pts.set(e.pointerId, b); if (this.pts.size > 1) { this.pinca(); return; } this.mexeu += Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]); if (this.mexeu < 5) return; $('mpN').classList.add('some'); this.vai(this.x - (b[0] - a[0]) / k, this.y - (b[1] - a[1]) / k, 1); this.usou(); });
    const sai = e => { const era = this.pts.delete(e.pointerId); this.d0 = 0; if (!this.pts.size) p.classList.remove('pega'); if (era && this.mexeu < 5 && e.type === 'pointerup') { this.olha(e); this.toca(); } }; p.addEventListener('pointerup', sai); p.addEventListener('pointercancel', sai); p.addEventListener('pointerleave', e => { if (!this.pts.size && e.pointerType !== 'touch') { this.perto = null; $('mpN') && $('mpN').classList.add('some'); } });
    p.addEventListener('dblclick', e => { const r = p.getBoundingClientRect(); this.passo(2, e.clientX - r.x, e.clientY - r.y); });
    const id = this.id = (this.id || 0) + 1, laco = t => { if (this.id !== id) return; if (!this.c.isConnected) { this.on = 0; this.solta(); return; } this.quadro(t); requestAnimationFrame(laco); }; this.quadro(this.ts); requestAnimationFrame(laco);
  },
  // o mundo do jogo costurado no Brasil de verdade: de(x, y) dá o lugar no mapa. a tabela vem do ateliê, de 128 em 128
  de(x, y) { const v = MAPA.arte.vai, a = clamp(x / 128, 0, v.n - 1.001), b = clamp(y / 128, 0, v.m - 1.001), i = a | 0, j = b | 0, u = a - i, w = b - j, p = v.p, q = (j * v.n + i) * 2, r = q + v.n * 2, f = k => lerp(lerp(p[q + k], p[q + 2 + k], u), lerp(p[r + k], p[r + 2 + k], u), w); return [f(0), f(1)]; },
  // longitude e latitude no mapa
  ll(lo, la) { const g = MAPA.arte.geo; return [(lo - g[0]) * g[2], (g[1] - la) * g[3]]; },
  // a que quadro do mundo pertence um ponto do mapa
  cel(u, v) { const A = MAPA.arte; if (!A._c) { const b = atob(A.cel), c = A._c = new Uint16Array(b.length / 2); for (let i = 0; i < c.length; i++) c[i] = b.charCodeAt(i * 2) | b.charCodeAt(i * 2 + 1) << 8; } const n = A.w >> 7; return A._c[clamp(v >> 7, 0, (A.h >> 7) - 1) * n + clamp(u >> 7, 0, n - 1)]; },
  // fechou: devolve a memória dos desenhos grandes
  solta() { this.art = this.faz = null; },
  mede() { const r = this.c.parentNode.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); if (r.width === this.cw && r.height === this.ch && d === this.d) return; this.cw = Math.max(80, r.width); this.ch = Math.max(80, r.height); this.d = d; for (const c of [this.c, this.p]) { c.width = Math.round(this.cw * d); c.height = Math.round(this.ch * d); } { const A = MAPA.arte; this.k0 = Math.min((this.cw - 30) / A.w, (this.ch - 30) / A.h); this.capa = Math.max(this.cw / A.w, this.ch / A.h) / this.k0; } this.max = Math.max(4, 1.05 / this.k0); this.sujo = 1; },
  prende(x, y, z) { const k = this.k0 * z, a = this.cw / 2 / k, b = this.ch / 2 / k, m = 26 / k; const A = MAPA.arte; return [a * 2 >= A.w ? A.x + A.w / 2 : clamp(x, A.x + a - m, A.x + A.w - a + m), b * 2 >= A.h ? A.y + A.h / 2 : clamp(y, A.y + b - m, A.y + A.h - b + m)]; },
  // o quanto está perto, na mesma medida para qualquer tela
  get perta() { return this.k0 / this.u / .12; },
  vai(x, y, ja) { [this.tx, this.ty] = this.prende(x, y, 1 / this.tu); if (ja) { this.x = this.tx; this.y = this.ty; this.u = this.tu; this.sujo = 1; } },
  // aproxima mantendo parado o ponto que está debaixo do cursor
  escala(z, sx = this.cw / 2, sy = this.ch / 2, ja) { z = clamp(z, 1, this.max); const k = this.k0 / this.tu, k2 = this.k0 * z, dx = sx - this.cw / 2, dy = sy - this.ch / 2, x = this.tx + dx / k - dx / k2, y = this.ty + dy / k - dy / k2; this.tu = 1 / z; this.z = z; this.vai(x, y, ja); },
  passo(d, x, y) { this.escala(Math.pow(1.38, d) / this.tu, x, y); this.usou(); }, tudo() { this.escala(1); }, eu() { if (this.k0 / this.tu < .22) this.escala(Math.max(.3 / this.k0, this.capa * 1.1)); this.vai(...this.de(P.x, P.y)); Som.fx('menu'); },
  roda(e) { const r = this.p.getBoundingClientRect(), v = clamp(-e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1) / 100, -1.5, 1.5); this.passo(v, e.clientX - r.x, e.clientY - r.y); },
  pinca() { const [a, b] = [...this.pts.values()], r = this.p.getBoundingClientRect(), d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2 - r.x, y = (a[1] + b[1]) / 2 - r.y; if (this.d0) { this.escala(d / this.d0 / this.tu, x, y, 1); const k = this.k0 / this.u; this.vai(this.x - (x - this.mx) / k, this.y - (y - this.my) / k, 1); this.usou(); } this.d0 = d; this.mx = x; this.my = y; },
  usou() { if (J.op.viuMapa) return; J.op.viuMapa = 1; Save.gravarOpcoes(J.op); const e = document.querySelector('.mpD'); if (e) e.classList.add('some'); },
  tecla(a) { const k = this.k0 / this.tu, p = 110 / k, m = { cima: [0, -p], baixo: [0, p], esq: [-p, 0], dir: [p, 0] }[a]; if (m) { this.vai(this.tx + m[0], this.ty + m[1]); return true; } if (a === 'frasco' || a === 'ataque') { this.passo(1); return true; } if (a === 'lento') { this.passo(-1); return true; } if ((a === 'usar' || a === 'esquiva') && !(document.activeElement && document.activeElement.closest('.mpB'))) { this.eu(); return true; } return false; },

  /* ---------- o que aparece por cima ---------- */
  visto(x, y) { return S.nev[(clamp(y >> 7, 0, NH - 1)) * NW + clamp(x >> 7, 0, NW - 1)] === '1'; },
  lista() {
    const l = this.l = []; for (const n in BICHO) { const [x, y] = BICHO[n].pos; if (this.visto(x, y)) l.push({ t: 'ic', ic: 'i_xe_' + n, x, y: y - 26, cor: BICHO[n].cor, tem: pecasDe(n).length, nome: `Totem: ${BICHO[n].nome}`, d: pecasDe(n).length === N_PARTE ? 'Armadura completa' : `${pecasDe(n).length} de ${N_PARTE} peças` }); }
    for (const [i, t, x, y] of tuneis()) if (i === 'f' || this.visto(x, y)) l.push({ t: 'ic', ic: 'i_xb_tatu', x, y, cor: '#c89058', tem: i === 'f' || S.tun[i], nome: 'Buraco de tatu', d: i === 'f' || S.tun[i] ? `Aberto. Leva para ${t}` : 'Ainda fechado' });
    const seg = Historia.seguida(), ja = {}; for (const m in MISSOES) if (S.miss[m] === 'ativa' && !(m === 'principal' && S.etapa === 9)) { const a = MISSOES[m].alvo(); if (!a) continue; const c = (a[0] >> 5) + ',' + (a[1] >> 5), n = ja[c] = (ja[c] || 0) + 1; l.push({ t: 'mis', m, x: a[0], y: a[1], lado: n - 1, nome: MISSOES[m].nome, d: MISSOES[m].nota(), seg: m === seg }); } l.sort((a, b) => !!a.seg - !!b.seg);
  },
  pos(o) { const k = this.k0 / this.u, [u, v] = this.de(o.x, o.y); return [(u - this.x) * k + this.cw / 2 + (o.lado || 0) * 17, (v - this.y) * k + this.ch / 2]; },
  olha(e) {
    const r = this.p.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y, z = this.perta; let m = null, md = 20; for (const o of this.l) { if (o.t === 'ic' && z < 1.9) continue; const [a, b] = this.pos(o), d = Math.hypot(x - a, y - b + (o.t === 'mis' ? 17 : 0)); if (d < md) { md = d; m = o; } }
    this.perto = m; this.p.style.cursor = m && m.t === 'mis' && !m.seg ? 'pointer' : ''; const n = $('mpN'); n.classList.toggle('some', !m); if (m) { const [a, b] = this.pos(m); n.innerHTML = `<b>${esc(m.nome)}</b><small>${esc(m.d)}</small>${m.t === 'mis' ? `<em>${m.seg ? 'A seta já aponta para cá' : 'Clique para a seta apontar para cá'}</em>` : ''}`; const w = n.offsetWidth, h = n.offsetHeight; n.style.left = clamp(a - w / 2, 10, this.cw - w - 10) + 'px'; n.style.top = (b - h - 44 < 10 ? b + 18 : b - h - 44) + 'px'; } else this.regiao(x, y, z, n);
  },
  // em cima de uma região: o que vive lá. a fechada mostra sempre; a aberta, só com o mapa de longe
  regiao(x, y, z, n) {
    const k = this.k0 / this.u, r = Brasil.regiaoEm((x - this.cw / 2) / k + this.x, (y - this.ch / 2) / k + this.y), R = r && REGIAO[r]; n.classList.toggle('reg', !!R); if (!R || R.aberta && z > 1.15) return; n.classList.remove('some'); const fig = (l, enf) => `<span class="rf">${l.map(i => { const s = enf ? REGIOES.enf[i].para[1][0] : ARTE.mato[i], e = Math.min((enf ? 78 : 46) / s[2], 46 / s[3], enf ? 1.7 : 1); return `<i style="width:${s[2] * e}px;height:${s[3] * e}px;background-image:url(${Img.regioes.src});background-size:${Img.regioes.width / DEN * e}px auto;background-position:${-s[0] * e}px ${-s[1] * e}px"></i>`; }).join('')}</span>`;
    n.innerHTML = `<b>${R.nome}</b><small>${R.bioma}</small>${R.aberta ? `<small>${R.fauna}.</small><small>${R.flora}.</small>` : `${fig(R.fauna, 1)}${fig(R.flora)}<small>${R.nomes}.</small><em>Ainda fechada. Abre depois do Norte e do Centro-Oeste.</em>`}`; const w = n.offsetWidth, h = n.offsetHeight; n.style.left = clamp(x - w / 2, 10, this.cw - w - 10) + 'px'; n.style.top = (y - h - 22 < 10 ? Math.min(y + 22, this.ch - h - 10) : y - h - 22) + 'px';
  },
  toca() { const m = this.perto; if (!m || m.t !== 'mis' || m.seg) return; S.segue = m.m; Som.fx('pega'); UI.sujo = 1; this.lista(); this.perto = null; $('mpN').classList.add('some'); },

  /* ---------- desenho ---------- */
  // o contorno do que já foi visto: a grade de 128 em 128 vira uma margem irregular, com borda de tinta
  nevoa() {
    if (this.nevS === S.nev) return; this.nevS = S.nev; this.mask = this.borda = null; let N = S.nev; const R_ = MAPA.arte.regioes;
    // meio de rio e canto sem passagem, cercados de lugar já visto, não ficam como buraco
    for (let v = 0; v < 3; v++) { const a = N.split(''); for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) if (N[j * NW + i] !== '1') { let n = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ((x || y) && (i + x < 0 || j + y < 0 || i + x >= NW || j + y >= NH || N[(j + y) * NW + i + x] === '1')) n++; if (n >= 5) a[j * NW + i] = '1'; } N = a.join(''); }
    // cada quadro do mapa sabe a que pedaço do mundo pertence; fora do mundo vale o mais perto
    const A_ = MAPA.arte, cw = A_.w >> 7, ch = A_.h >> 7, W = cw * 16, H = ch * 16, novo = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, f = novo(cw, ch), q = f.getContext('2d'); q.fillStyle = '#fff'; const sv = this.semVer = new Uint8Array(cw * ch); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) if (N[this.cel(i << 7, j << 7)] === '1') q.fillRect(i, j, 1, 1); else sv[j * cw + i] = 1;
    // só o pedaço aberto do país tem névoa: o mar, os vizinhos e as regiões fechadas aparecem sempre
    const de = novo(), dg = de.getContext('2d', { willReadFrequently: true }); dg.scale(1 / 8, 1 / 8); dg.fillStyle = '#fff'; for (const k of ['norte', 'oeste']) for (const l of R_[k]) { dg.beginPath(); for (const [x, y] of l) dg.lineTo(x, y); dg.fill(); dg.lineWidth = 14; dg.strokeStyle = '#fff'; dg.stroke(); } const D = dg.getImageData(0, 0, W, H).data; for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) if (sv[j * cw + i]) { let t = 0; for (let b = 1; b < 16; b += 4) for (let a = 1; a < 16; a += 4) t |= D[((j * 16 + b) * W + i * 16 + a) * 4 + 3]; if (!t) sv[j * cw + i] = 0; }
    const m = this.mask = novo(), b = this.borda = novo(), g = m.getContext('2d', { willReadFrequently: true }), h = b.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(f, 0, 0, W, H); const a = g.getImageData(0, 0, W, H), c = h.createImageData(W, H), A = a.data, C = c.data;
    const R = 64, r = new Float32Array(R * R).map(() => Math.random()), ru = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = (i, j) => r[(j & R - 1) * R + (i & R - 1)], s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v); return lerp(lerp(p(i, j), p(i + 1, j), s), lerp(p(i, j + 1), p(i + 1, j + 1), s), t); };
    // a máscara guarda onde ainda é papel
    for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k += 4) { const dd = D[k + 3]; if (!dd) { A[k + 3] = 0; continue; } let v = A[k + 3] / 255; if (v > .02 && v < .98) v += (ru(x / 17, y / 17) + ru(x / 6, y / 6) * .5 - .75) * .62; A[k + 3] = (1 - clamp((v - .47) * 16, 0, 1)) * dd; const e = Math.exp(-(((v - .5) / .055) ** 2)); C[k] = 74; C[k + 1] = 50; C[k + 2] = 24; C[k + 3] = e * 205 * dd / 255; } g.putImageData(a, 0, 0); h.putImageData(c, 0, 0);
    // guarda só a caixa das duas regiões abertas, em tela comum, que a placa de vídeo segura sozinha
    let x0 = W, y0 = H, x1 = 0, y1 = 0; for (const k of ['norte', 'oeste']) for (const l of R_[k]) for (const [x, y] of l) { x0 = Math.min(x0, x / 8); y0 = Math.min(y0, y / 8); x1 = Math.max(x1, x / 8); y1 = Math.max(y1, y / 8); } x0 = Math.max(0, Math.floor(x0) - 3); y0 = Math.max(0, Math.floor(y0) - 3); const w = Math.min(W, Math.ceil(x1) + 3) - x0, z = Math.min(H, Math.ceil(y1) + 3) - y0; this.cx = [x0 * 8, y0 * 8, w * 8, z * 8]; for (const n of ['mask', 'borda']) { const e = novo(w, z); e.getContext('2d').drawImage(this[n], -x0, -y0); this[n] = e; }
  },
  // a fazenda do jogador entra no mapa como ela está agora
  fazenda() {
    this.faz = null; if (!S.faz || !Img.fazenda || !this.visto(FZ.x + 300, FZ.y + 300)) return; const K = .75, E = .86, X = FZ.x - 40, Y = FZ.y - 110, W = NQX * QX + 80, H = NQY * QY + 150, cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }, bom = g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return g; }, a = cv(W * K, H * K), g = bom(a.getContext('2d')); g.scale(K, K);
    let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { const [u, v] = this.de(X + W * i / 8, Y + H * j / 8); x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); } x0 -= 70; x1 += 70; y0 -= 90; y1 += 20; const t = cv((x1 - x0) * K, (y1 - y0) * K), h = bom(t.getContext('2d')); h.scale(K, K); h.translate(-x0, -y0);
    try {
      // o chão entra em ladrilhos, cada um torcido como o mapa torce naquele ponto; as construções ficam em pé
      Faz.desChao(g, X, Y, W, H); const T = 80; for (let y = 0; y < H; y += T) for (let x = 0; x < W; x += T) { const w = Math.min(T + 1, W - x), z = Math.min(T + 1, H - y), p = this.de(X + x, Y + y), q = this.de(X + x + T, Y + y), r = this.de(X + x, Y + y + T); h.save(); h.transform((q[0] - p[0]) / T, (q[1] - p[1]) / T, (r[0] - p[0]) / T, (r[1] - p[1]) / T, p[0], p[1]); h.drawImage(a, x * K, y * K, w * K, z * K, 0, 0, w, z); h.restore(); }
      const l = []; Faz.lista(l, X, Y, W, H); l.sort((a, b) => a.k - b.k); for (const o of l) { const s = o.s, [u, v] = this.de(o.x, o.y); if (o.som) sombra(h, u, v, o.som[0] * E, o.som[1] * E); h.globalAlpha = 1; pintar(h, Img[s.fl || 'mato'], s, u - s[4] * E, v - s[5] * E, s[2] * E, s[3] * E); }
    } catch (e) { return; }
    const c = cv(t.width, t.height), m = c.getContext('2d'); m.filter = 'brightness(1.22) saturate(1.12)'; m.drawImage(t, 0, 0); this.faz = { c, X: x0, Y: y0, W: x1 - x0, H: y1 - y0 };
  },
  // tem pedaço ainda não visto dentro da tela?
  falta1(x0, y0, x1, y1) { const n = MAPA.arte.w >> 7, m = MAPA.arte.h >> 7, i0 = Math.max(0, (x0 >> 7) - 1), i1 = Math.min(n - 1, (x1 >> 7) + 1), j1 = Math.min(m - 1, (y1 >> 7) + 1); for (let j = Math.max(0, (y0 >> 7) - 1); j <= j1; j++) for (let i = i0; i <= i1; i++) if (this.semVer[j * n + i]) return true; return false; },
  mundo(g, s, X, Y) {
    const A = MAPA.arte, T = 1024, tem = A._t || (A._t = new Set(A.tem)), X0 = X + A.x * s, Y0 = Y + A.y * s; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(Img.minimapa, X0, Y0, A.w * s, A.h * s); this.falta = 0;
    if (s > .27) for (let j = Math.max(0, Math.floor(-Y0 / s / T)); j * T < A.h; j++) { if (Y0 + j * T * s > this.c.height) break; for (let i = Math.max(0, Math.floor(-X0 / s / T)); i * T < A.w; i++) { if (X0 + i * T * s > this.c.width) break; if (!tem.has(i + '_' + j)) continue; const im = folha(`mapa_${i}_${j}`); if (!im) { this.falta++; continue; } const x = Math.round(X0 + i * T * s), y = Math.round(Y0 + j * T * s), w = Math.round(X0 + (i * T + im.width / .75) * s) - x, h = Math.round(Y0 + (j * T + im.height / .75) * s) - y; g.drawImage(im, x, y, w, h); } }
    const f = this.faz; if (f) g.drawImage(f.c, X + f.X * s, Y + f.Y * s, f.W * s, f.H * s);
  },
  base() {
    const g = this.g, W = this.c.width, H = this.c.height, s = this.k0 / this.u * this.d, X = W / 2 - this.x * s, Y = H / 2 - this.y * s, A = MAPA.arte, ax = X + A.x * s, ay = Y + A.y * s, aw = A.w * s, ah = A.h * s, d = this.d; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const pa = folha('mapa_papel'), papel = q => { if (pa) { if (this.paI !== pa) { this.paI = pa; this.pat = q.createPattern(pa, 'repeat'); } const e = s * 2.7; this.pat.setTransform(new DOMMatrix([e, 0, 0, e, X, Y])); q.fillStyle = this.pat; } else q.fillStyle = '#dcc894'; q.fillRect(0, 0, W, H); }; papel(g);
    g.save(); g.beginPath(); g.rect(ax, ay, aw, ah); g.clip(); this.mundo(g, s, X, Y); if (!pa) this.falta++;
    if (this.mask) {
      // o papel cobre o que falta ver, só no pedaço que está na tela
      const [bx, by, bw, bh] = this.cx, mx = X + bx * s, my = Y + by * s, mw = bw * s, mh = bh * s, cx = Math.max(0, Math.floor(mx)), cy = Math.max(0, Math.floor(my)), cw = Math.min(W, Math.ceil(mx + mw)) - cx, ch = Math.min(H, Math.ceil(my + mh)) - cy;
      if (cw > 0 && ch > 0 && this.falta1(-X / s, -Y / s, (W - X) / s, (H - Y) / s)) { const a = this.art && this.art.width === W && this.art.height === H ? this.art : (this.art = Object.assign(document.createElement('canvas'), { width: W, height: H })), q = a.getContext('2d'); q.save(); q.beginPath(); q.rect(cx, cy, cw, ch); q.clip(); q.globalCompositeOperation = 'source-over'; papel(q); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'low'; q.drawImage(this.mask, mx, my, mw, mh); q.restore(); g.drawImage(a, cx, cy, cw, ch, cx, cy, cw, ch); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; { const e = bw / this.borda.width, u0 = Math.max(0, Math.floor((cx - mx) / s / e) - 1), v0 = Math.max(0, Math.floor((cy - my) / s / e) - 1), uw = Math.min(this.borda.width - u0, Math.ceil(cw / s / e) + 3), vh = Math.min(this.borda.height - v0, Math.ceil(ch / s / e) + 3); g.drawImage(this.borda, u0, v0, uw, vh, mx + u0 * e * s, my + v0 * e * s, uw * e * s, vh * e * s); } }
    }
    this.divisas(g, s, X, Y, d); g.restore();
    // moldura: dois traços de tinta em volta do mundo
    g.strokeStyle = '#2e2413'; g.lineWidth = 2.4 * d; g.strokeRect(ax - 3 * d, ay - 3 * d, aw + 6 * d, ah + 6 * d); g.lineWidth = d; g.strokeRect(ax - 9 * d, ay - 9 * d, aw + 18 * d, ah + 18 * d); g.fillStyle = '#2e2413'; for (const [a, b] of [[ax, ay], [ax + aw, ay], [ax, ay + ah], [ax + aw, ay + ah]]) { g.save(); g.translate(a + (a > ax ? 6 : -6) * d, b + (b > ay ? 6 : -6) * d); g.rotate(PI / 4); g.fillRect(-5 * d, -5 * d, 10 * d, 10 * d); g.restore(); }
    this.nomes(g, d);
  },
  // o contorno do país e as divisas entre as regiões, em tinta por cima de tudo
  divisas(g, s, X, Y, d) {
    const A = MAPA.arte, C = A._p || (A._p = (() => {
      // cada linha vira pedaços de 60 pontos com a sua caixa, e uma versão com menos pontos para ver de longe
      const raleia = (l, m) => { const o = [l[0]]; for (const p of l) if (Math.hypot(p[0] - o[o.length - 1][0], p[1] - o[o.length - 1][1]) >= m) o.push(p); o.push(l[l.length - 1]); return o; }, corta = L => L.flatMap(l => { const o = []; for (let i = 0; i < l.length - 1; i += 60) { const c = l.slice(i, i + 61), p = new Path2D(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; c.forEach(([x, y], k) => { k ? p.lineTo(x, y) : p.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }); o.push({ p, x0, y0, x1, y1 }); } return o; }), f = L => [corta(L), corta(L.map(l => raleia(l, 26)))];
      return { pais: f(A.linhas.pais), ilhas: f(A.linhas.ilhas), divisa: f(A.linhas.divisa) };
    })()), longe = s / d < .16 ? 1 : 0, vx0 = -X / s - 20, vy0 = -Y / s - 20, vx1 = (this.c.width - X) / s + 20, vy1 = (this.c.height - Y) / s + 20, risca = (l, c, w) => { g.strokeStyle = c; g.lineWidth = w * d / s; for (const q of l[longe]) if (q.x1 > vx0 && q.x0 < vx1 && q.y1 > vy0 && q.y0 < vy1) g.stroke(q.p); }, fino = clamp(this.perta * 1.6, .62, 1); g.save(); g.translate(X, Y); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
    // de perto a divisa some, para não riscar aldeia e trilha
    const dv = clamp((1.9 - this.perta) * 1.4, 0, 1); if (dv) { g.globalAlpha = dv; risca(C.divisa, 'rgba(248,236,200,.75)', 3.6 * fino); g.setLineDash([7, 4.5, 1.5, 4.5].map(v => v * d / s)); risca(C.divisa, '#7a2a18', 1.7 * fino); g.setLineDash([]); g.globalAlpha = 1; } risca(C.pais, 'rgba(46,36,19,.30)', 5 * fino); risca(C.pais, '#2e2413', 1.9 * fino); if (this.perta > .8) { g.globalAlpha = clamp((this.perta - .8) * 2, 0, 1); risca(C.ilhas, '#2e2413', 1.6 * fino); g.globalAlpha = 1; } g.restore();
  },
  faixa(g, x, Y, w, h, cor = '#efe0b4', fundo = '#b99a5e') { const e = 8; g.beginPath(); g.moveTo(x - w - e, Y - h + 3); g.lineTo(x - w, Y - h + 3); g.lineTo(x - w, Y - h); g.lineTo(x + w, Y - h); g.lineTo(x + w, Y - h + 3); g.lineTo(x + w + e, Y - h + 3); g.lineTo(x + w + e - 5, Y + 3); g.lineTo(x + w + e, Y + h + 3); g.lineTo(x + w - 3, Y + h + 3); g.lineTo(x + w - 3, Y + h); g.lineTo(x - w + 3, Y + h); g.lineTo(x - w + 3, Y + h + 3); g.lineTo(x - w - e, Y + h + 3); g.lineTo(x - w - e + 5, Y + 3); g.closePath(); g.fillStyle = fundo; g.strokeStyle = '#241a0c'; g.lineWidth = 2.4; g.stroke(); g.fill(); g.beginPath(); g.rect(x - w, Y - h, w * 2, h * 2); g.lineWidth = 2; g.stroke(); g.fillStyle = cor; g.fill(); },
  // nome das regiões, com o bioma embaixo, e os desenhos do que vive em cada uma. somem quando o mapa chega perto
  regioes(g, z, k, cx) {
    const al = clamp((1.75 - z) * 2.2, 0, 1), px = (a, b) => { const [x, y] = this.ll(a, b); return [(x - this.x) * k + this.cw / 2, (y - this.y) * k + this.ch / 2]; }, t = clamp(this.k0 / this.u / .07, .62, 1.5), al2 = clamp((1.35 - z) * 3, 0, 1);
    if (al2) { for (const r in REGIAO) for (const [q, n, wx, wy, tam] of REGIAO[r].arte) { const s = q === 'e' ? REGIOES.enf[n].para[1][0] : q === 'b' ? (ARTE.bichos[n].para || ARTE.bichos[n].anda)[1][0] : ARTE.mato[n], im = q === 'e' ? Img.regioes : q === 'b' ? folha(FOLHA_DE[n]) : Img[s.fl || 'mato']; if (!im) { this.falta++; continue; } if (REGIAO[r].aberta && S.nev[this.cel(...this.ll(wx, wy))] !== '1') continue; const [x, y] = px(wx, wy), e = tam * t / Math.max(s[2], s[3]); g.globalAlpha = al2; g.fillStyle = 'rgba(30,20,8,.32)'; g.beginPath(); g.ellipse(x, y, s[2] * e * .34, s[2] * e * .12, 0, 0, TAU); g.fill(); pintar(g, im, s, x - s[2] * e / 2, y - s[3] * e * .96, s[2] * e, s[3] * e); } }
    for (const r in REGIAO) {
      const R = REGIAO[r], a = R.aberta ? al : 1; if (!a) continue; const [x, y] = px(...R.c); if (x < -160 || y < -80 || x > this.cw + 160 || y > this.ch + 80) continue; const f = Math.round(clamp(27 * t, 18, 40)); g.globalAlpha = a; g.font = `${f}px Bahiana, sans-serif`; const n = R.nome.toUpperCase(); try { g.letterSpacing = `${f * .10}px`; } catch (e) { } const w = g.measureText(n).width / 2; g.lineWidth = 6; g.strokeStyle = 'rgba(30,22,10,.86)'; g.strokeText(n, x + f * .05, y); g.fillStyle = '#ffe9ac'; g.fillText(n, x + f * .05, y); try { g.letterSpacing = '0px'; } catch (e) { }
      g.font = `${Math.round(f * .56)}px Bahiana, sans-serif`; g.lineWidth = 4; g.strokeText(R.bioma, x, y + f * .78); g.fillStyle = '#fbf0cf'; g.fillText(R.bioma, x, y + f * .78); let b = y + f * 1.2; if (!R.aberta) { const h = f * .34, l = g.measureText('Em breve').width / 2 + 10; this.faixa(g, x, y + f * 1.56, l, h, '#a83222', '#6a1d10'); g.fillStyle = '#ffe9c0'; g.fillText('Em breve', x, y + f * 1.56 + 1); b = y + f * 2; } g.globalAlpha = 1; if (a > .4) cx.push([x - w - 4, y - f * .6, x + w + 4, b]);
    }
    if (al2) {
      const fala = (n, lo, la, a, f, cor, esp) => { const [x, y] = px(lo, la); g.save(); g.translate(x, y); g.rotate(a); g.font = `italic 700 ${Math.round(f * t)}px Alegreya, Georgia, serif`; g.fillStyle = cor; try { g.letterSpacing = esp + 'px'; } catch (e) { } g.fillText(n, 0, 0); g.restore(); };
      g.globalAlpha = al2 * .85; fala('Oceano Atlântico', -39.9, -27.8, 0, 19, '#e8f2e0', 3); fala('Oceano Atlântico', -43.2, 1.2, .32, 15, '#e8f2e0', 2); g.globalAlpha = al2 * .62; for (const [n, lo, la] of VIZINHOS) fala(n, lo, la, 0, 13.5, '#5a4322', 1.2); g.globalAlpha = 1;
    }
  },
  // nomes: aldeias numa faixa de papel, os outros lugares em letra solta. quando dois se atropelam, o menos importante espera o zoom
  nomes(g, d) {
    const z = this.perta, k = this.k0 / this.u, cx = [], bate = (a) => cx.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]); g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; const [px, py] = this.pos(P); cx.push([px - 20, py - 20, px + 20, py + 20]); this.regioes(g, z, k, cx);
    for (const o of this.l) if (o.t === 'mis') { const [x, y] = this.pos(o); cx.push([x - 11, y - 31, x + 11, y + 2]); } else if (z > 1.8) { const [x, y] = this.pos(o); cx.push([x - 15, y - 15, x + 15, y + 15]); } const V = this.VILAS, l = Object.keys(NOMES_LUGAR).filter(n => S.vistos[n] || V.includes(n) && Aldeias.vista && 0).sort((a, b) => V.includes(b) - V.includes(a));
    for (const n of l) {
      const v = V.includes(n); if (z < (v ? .85 : 1.12)) continue; const t = n === 'vale' && S.faz && S.faz.nome || NOMES_LUGAR[n], [wx, wy] = this.de(...M.L[n]), x = (wx - this.x) * k + this.cw / 2, y = (wy - this.y) * k + this.ch / 2, f = Math.round((v ? 17 : 15.5) + clamp((z - 1.2) * 2.6, 0, v ? 6 : 5)); if (x < -120 || y < -60 || x > this.cw + 120 || y > this.ch + 60) continue; g.font = `${f}px Bahiana, sans-serif`; const w = g.measureText(t).width / 2 + (v ? 13 : 3), h = f * .5 + (v ? 5 : 1); let c = null;
      for (const dy of [-14, 16, -34, 36, 0]) { const Y = y + dy * (.8 + z * .2), q = [x - w, Y - h, x + w, Y + h]; if (!bate(q)) { c = [Y, q]; break; } } if (!c) continue; const Y = c[0]; cx.push(c[1]);
      if (v) { this.faixa(g, x, Y, w, h); g.fillStyle = '#2a1d0d'; g.fillText(t, x, Y + 1); }
      else { g.lineWidth = 4.5; g.strokeStyle = 'rgba(30,22,10,.88)'; g.strokeText(t, x, Y); g.fillStyle = '#fbf0cf'; g.fillText(t, x, Y); }
    } g.textBaseline = 'alphabetic';
  },
  quadro(t) {
    const dt = clamp(t - this.ts, 1, 60); this.ts = t; this.n++; this.mede(); const f = 1 - Math.exp(-dt / 75), a = Math.abs(this.tu / this.u - 1) + (Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y)) * this.k0 / this.u / 300; if (a > .0012) { this.u = lerp(this.u, this.tu, f); this.x = lerp(this.x, this.tx, f); this.y = lerp(this.y, this.ty, f); this.sujo = 1; } else if (a) { this.u = this.tu; this.x = this.tx; this.y = this.ty; this.sujo = 1; }
    if (this.falta && this.n % 8 === 0) this.sujo = 1; if (this.sujo) { this.sujo = 0; this.base(); } else if (this.n % 120 === 0) { for (const n in Img) if (n.startsWith('mapa_') && t - (Folhas.uso[n] || 0) < 9000) Folhas.uso[n] = t; }
    this.cima(t);
  },
  cima(t) {
    const g = this.q, d = this.d, z = this.perta, W = this.cw, H = this.ch, fora = (x, y) => x < -40 || y < -40 || x > W + 40 || y > H + 50; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    const al = clamp((z - 1.7) * 3, 0, 1); if (al) for (const o of this.l) if (o.t === 'ic') { const [x, y] = this.pos(o); if (fora(x, y)) continue; const r = o === this.perto ? 17 : 14.5, s = ARTE.ui[o.ic]; g.globalAlpha = al; g.beginPath(); g.arc(x, y, r + 1.5, 0, TAU); g.fillStyle = '#241a0c'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = o.tem ? '#efe0b4' : '#b5a57c'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = o.cor; g.beginPath(); g.arc(x, y, r - 1.5, 0, TAU); g.stroke(); if (s) { const e = r * 1.5; g.globalAlpha = al * (o.tem ? 1 : .55); pintar(g, Img[s.fl || 'icones'], s, x - e / 2, y - e / 2, e, e); } } g.globalAlpha = 1;
    for (const o of this.l) if (o.t === 'mis') { const [x, y0] = this.pos(o); if (fora(x, y0)) continue; const pu = o.seg ? Math.abs(Math.sin(t * .0028)) * 4 : 0, y = y0 - pu, e = o.seg ? 1.18 : o === this.perto ? 1.1 : .92; if (o.seg) { const u = t * .0008 % 1; g.globalAlpha = (1 - u) * .8; g.strokeStyle = '#ffdf7a'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y0, 6 + u * 22, (6 + u * 22) * .55, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } g.fillStyle = 'rgba(20,14,6,.35)'; g.beginPath(); g.ellipse(x, y0 + 1, 6, 2.6, 0, 0, TAU); g.fill(); g.save(); g.translate(x, y); g.scale(e, e); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-3, -8, -10.5, -11, -10.5, -19); g.arc(0, -19, 10.5, PI, 0); g.bezierCurveTo(10.5, -11, 3, -8, 0, 0); g.fillStyle = o.seg ? '#f0b52c' : '#efe0b4'; g.strokeStyle = '#241a0c'; g.lineWidth = 2.4; g.fill(); g.stroke(); g.font = '19px Bahiana, sans-serif'; g.textAlign = 'center'; g.fillStyle = o.seg ? '#6a1d10' : '#3a2a14'; g.fillText('!', 0, -12.5); g.restore(); }
    // você: o rosto numa medalha e a ponta para onde está olhando
    { const [x, y] = this.pos(P), r = 16; if (!fora(x, y)) { g.save(); g.translate(x, y); g.save(); g.rotate(P.ang); g.beginPath(); g.moveTo(r + 11, 0); g.lineTo(r - 2, -8.5); g.lineTo(r - 2, 8.5); g.closePath(); g.fillStyle = '#d8452c'; g.strokeStyle = '#241a0c'; g.lineWidth = 2.5; g.stroke(); g.fill(); g.restore(); g.beginPath(); g.arc(0, 0, r + 2.5, 0, TAU); g.fillStyle = '#241a0c'; g.fill(); g.beginPath(); g.arc(0, 0, r + 1, 0, TAU); g.fillStyle = '#d8452c'; g.fill(); g.beginPath(); g.arc(0, 0, r - 1.5, 0, TAU); g.fillStyle = '#4c5a3e'; g.fill(); g.clip(); const s = ARTE.ui.p_heroi; if (s) { const e = (r * 2 + 3) / Math.min(s[2], s[3]); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; pintar(g, Img[s.fl || 'icones'], s, -s[2] * e / 2, -r, s[2] * e, s[3] * e); } g.restore(); } }
    this.rosa(g, W - 56, 60, 34); this.regua(g, H);
  },
  rosa(g, x, y, r) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r + 6, 0, TAU); g.fillStyle = 'rgba(239,224,180,.86)'; g.fill(); g.strokeStyle = '#2e2413'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.arc(0, 0, r - 11, 0, TAU); g.lineWidth = 1; g.stroke(); for (let i = 0; i < 8; i++) { const m = i % 2, l = m ? r * .62 : r - 2, w = m ? 4 : 6.5; g.save(); g.rotate(i * PI / 4 + (m ? 0 : 0)); g.beginPath(); g.moveTo(0, -l); g.lineTo(w, -w); g.lineTo(0, 0); g.closePath(); g.fillStyle = i ? '#4a3418' : '#a83222'; g.fill(); g.beginPath(); g.moveTo(0, -l); g.lineTo(-w, -w); g.lineTo(0, 0); g.closePath(); g.fillStyle = i ? '#d9c288' : '#e0705a'; g.fill(); g.stroke(); g.restore(); } g.font = '17px Bahiana, sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#efe0b4'; g.strokeText('N', 0, -r - 1); g.fillStyle = '#8a2418'; g.fillText('N', 0, -r - 1); g.restore(); },
  regua(g, H) { const k = this.k0 / this.u * 16, n = [5, 10, 25, 50, 100, 200, 400].find(n => n * k > 74) || 400, w = n * k, x = 22, y = H - 24; g.fillStyle = 'rgba(239,224,180,.86)'; g.strokeStyle = '#2e2413'; g.lineWidth = 1.2; g.beginPath(); g.rect(x - 8, y - 22, w + 16, 34); g.fill(); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#efe0b4' : '#2e2413'; g.fillRect(x + i * w / 4, y, w / 4, 5); } g.strokeRect(x, y, w, 5); g.font = '15px Bahiana, sans-serif'; g.textAlign = 'left'; g.fillStyle = '#2e2413'; g.fillText(`${n} passos`, x, y - 6); }
};

/* ------------------------ Caixa de quantidade ------------------------ */
const Qtd = {
  // q: { i: item, nome, verbo, max, nota(n), fn(n), ini, tudo }
  abre(q) { const a = document.activeElement; q.volta = a && a.dataset ? a.dataset.k : null; q.n = clamp(q.ini || 1, 1, q.max); UI.qt = q; Som.fx('menu'); UI.render(); },
  fecha(q = UI.qt) { UI.qt = null; UI.render(); const b = q && q.volta && $('modal').querySelector(`[data-k="${CSS.escape(q.volta)}"]:not(:disabled)`); if (b && !I.usaToque) b.focus({ preventScroll: true }); },
  html(q) { const b = (n, t, r) => `<button type="button" class="bt claro" data-f="qMais" data-v="${n}" aria-label="${r}">${t}</button>`, d = q.max >= 20; return `<div class="qtd"><form id="fQtd" class="peq" role="dialog" aria-label="${esc(q.verbo)} ${esc(q.nome)}"><div class="qc">${ic(q.i, 2)}<div><b>${esc(q.nome)}</b><small>Até ${q.max}</small></div></div><div class="qn">${d ? b(-10, '&minus;10', 'Menos 10') : ''}${b(-1, '&minus;', 'Menos 1')}<input type="text" id="qN" inputmode="numeric" maxlength="4" autocomplete="off" value="${q.n}" aria-label="Quantidade">${b(1, '+', 'Mais 1')}${d ? b(10, '+10', 'Mais 10') : ''}</div><input type="range" id="qR" min="1" max="${q.max}" step="1" value="${q.n}" aria-label="Quantidade"><div class="qa"><button type="button" data-f="qPoe" data-v="1">Só 1</button>${q.max > 3 ? `<button type="button" data-f="qPoe" data-v="${Math.ceil(q.max / 2)}">Metade</button>` : ''}<button type="button" data-f="qPoe" data-v="${q.max}">${q.tudo || 'Tudo'}</button></div><p id="qT">${q.nota ? q.nota(q.n) : ''}</p><div class="lin"><button class="bt" type="submit" id="qB">${esc(q.verbo)} ${q.n}</button><button class="bt claro" type="button" data-f="qFecha">Voltar</button></div></form></div>`; },
  foca() { const e = $('qN'); if (e && !I.usaToque) { e.focus({ preventScroll: true }); e.select(); } },
  poe(n, digita) { const q = UI.qt; if (!q) return; q.n = clamp(Math.round(n) || 1, 1, q.max); if (!digita) $('qN').value = q.n; $('qR').value = q.n; $('qT').textContent = q.nota ? q.nota(q.n) : ''; $('qB').textContent = `${q.verbo} ${q.n}`; },
  vai() { const q = UI.qt; if (!q) return; q.fn(q.n); this.fecha(q); }
};
document.addEventListener('input', e => { if (e.target.id === 'qN') { const v = e.target.value.replace(/\D/g, ''); if (v !== e.target.value) e.target.value = v; if (+v > UI.qt.max) e.target.value = UI.qt.max; Qtd.poe(+v || 1, 1); } else if (e.target.id === 'qR') Qtd.poe(+e.target.value); });
document.addEventListener('keydown', e => { if (e.target.id !== 'qN') return; if (e.key === 'Escape') { e.preventDefault(); Qtd.fecha(); } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); Qtd.poe(UI.qt.n + (e.key === 'ArrowUp' ? 1 : -1)); } });
document.addEventListener('focusout', e => { if (e.target.id === 'qN' && UI.qt) e.target.value = UI.qt.n; });
document.addEventListener('click', e => { if (e.target.classList && e.target.classList.contains('qtd')) Qtd.fecha(); });
