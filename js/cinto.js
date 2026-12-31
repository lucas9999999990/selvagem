/* O cinturão: a cuia da vida, a cuia do fôlego, os bolsos dos atalhos e a fivela com o nível. No toque, quem aparece são as barras antigas. As peças vêm do ateliê (gera/cinto_arte.js). */
const Cinto = {
  mq: matchMedia('(prefers-reduced-motion:reduce)'), ult: 0, pin: 0, dpr: 0, vis: new Map(), nivel: 0,
  cores: { v: { a: '#ff8a62', b: '#d23c26', c: '#7c160f', l: '#ffd2b0', f: 'rgba(255,214,160,.62)' }, f: { a: '#ffe48c', b: '#e6a828', c: '#8a5510', l: '#fff3c4', f: 'rgba(255,248,214,.34)' } },
  cv: { v: { id: 'cV', v: 1, f: 1, ag: 0, seg: 0 }, f: { id: 'cF', v: 1, f: 1, ag: 0, seg: 0 } },

  /* ---- o líquido ---- */
  prepara(c, K) {
    const R = 43, d = this.dpr, S = Math.round(R * 2 * d), novo = (w, h) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const g = e.getContext('2d'); g.scale(d, d); return [e, g]; }; let sd = 7; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
    const e = $(c.id).firstElementChild; e.width = e.height = S; c.g = e.getContext('2d'); c.R = R; c.des = -1;
    { const [t, g] = novo(S, S + Math.round(6 * d)), q = g.createLinearGradient(0, 0, 0, R * 2); q.addColorStop(0, K.a); q.addColorStop(.2, K.b); q.addColorStop(1, K.c); g.fillStyle = q; g.fillRect(0, 0, R * 2, R * 2 + 6); for (let i = 0; i < 44; i++) { g.fillStyle = `rgba(255,240,215,${.05 + r() * .2})`; g.beginPath(); g.arc(r() * R * 2, 6 + r() * R * 2, .6 + r() * 2.1, 0, 7); g.fill(); } g.lineWidth = 2.4; for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(255,235,200,${.11 - .018 * i})`; g.beginPath(); g.ellipse(R * .9, R * 1.25, R * (.25 + i * .17), R * (.12 + i * .09), -.25, .4, 4.4); g.stroke(); } c.tex = t; }
    { const [t, g] = novo(S, S), q = g.createRadialGradient(R, R, R * .55, R, R, R); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.58)'); g.fillStyle = q; g.fillRect(0, 0, R * 2, R * 2); g.strokeStyle = 'rgba(255,248,235,.28)'; g.lineCap = 'round'; g.lineWidth = 3; g.beginPath(); g.arc(R, R, R * .84, 3.5, 4.3); g.stroke(); c.vidro = t; }
  },
  onda(g, R, y, fase, a) { g.beginPath(); g.moveTo(0, R * 2); for (let x = 0; x <= R * 2; x += 4) g.lineTo(x, y + Math.sin(x * .11 + fase) * a); g.lineTo(R * 2, R * 2); g.closePath(); },
  pinta(c, K, t) {
    const g = c.g, R = c.R, d = this.dpr, a = this.manso ? 0 : 1.6 + c.ag, y = v => R * 2 * (1 - v), f = this.manso ? 0 : t * .0022; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, R * 2, R * 2); const m = v => v <= 0 ? R * 2 + 9 : v >= .995 ? -6 : y(v);
    if (c.f > c.v + .004) { this.onda(g, R, m(c.f), f, a * .7); g.fillStyle = K.f; g.fill(); }
    if (c.v > 0) { const t0 = m(c.v); this.onda(g, R, t0 - 2.6, f * .8 + 2, a); g.globalAlpha = .8; g.fillStyle = K.c; g.fill(); g.globalAlpha = 1; g.save(); this.onda(g, R, t0, f, a); g.clip(); g.drawImage(c.tex, 0, Math.max(-4, t0 - 3), R * 2, R * 2 + 6); g.restore(); g.strokeStyle = K.l; g.globalAlpha = .75; g.lineWidth = 1.4; g.beginPath(); for (let x = 0; x <= R * 2; x += 4) g.lineTo(x, t0 + Math.sin(x * .11 + f) * a); g.stroke(); g.globalAlpha = 1; }
    g.drawImage(c.vidro, 0, 0, R * 2, R * 2);
  },
  // o nível do líquido corre atrás do valor; o que se perdeu fica claro por um instante e depois escorre
  anda(c, alvo, dt, seg) {
    alvo = clamp(alvo, 0, 1); if (alvo < c.alvo - .002) { c.ag = Math.min(6, c.ag + (c.alvo - alvo) * 26); c.seg = seg; } c.alvo = alvo; c.v += (alvo - c.v) * (1 - Math.exp(-dt / 80)); if (Math.abs(alvo - c.v) < .001) c.v = alvo; c.ag *= Math.exp(-dt / 420); if (c.seg > 0) c.seg -= dt; else c.f += (c.v - c.f) * (1 - Math.exp(-dt / 190)); if (c.f < c.v) c.f = c.v;
  },

  /* ---- tamanho: cabe em qualquer janela e cresce um pouco em tela grande ---- */
  mede() {
    const e = $('cinto'), w = e.offsetWidth; if (!w) return; const k = clamp(Math.min((innerWidth - 12) / w, Math.max(.72, innerHeight / 740)), .36, 1.3), d = Math.min(3, Math.max(1, (devicePixelRatio || 1) * k)); e.style.setProperty('--ck', k.toFixed(3)); document.body.style.setProperty('--bc', Math.round(120 * k) + 'px');
    if (Math.abs(d - this.dpr) > .01) { this.dpr = d; this.prepara(this.cv.v, this.cores.v); this.prepara(this.cv.f, this.cores.f); const x = $('cXp'); x.width = x.height = Math.round(62 * d); UI.ult.cXp = null; for (const q of 'vf') this.pinta(this.cv[q], this.cores[q], this.ult); if (S) this.anel(clamp(S.xp / xpPara(S.nivel), 0, 1)); }
  },

  anel(x) { const e = $('cXp'), g = e.getContext('2d'), d = this.dpr; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, 62, 62); if (x <= 0) return; g.lineCap = 'round'; for (const [c, w] of [['#4a7420', 4.4], ['#a4d85a', 3], ['rgba(240,255,200,.7)', 1]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(31, 31, 26.5, -PI / 2, -PI / 2 + x * PI * 2); g.stroke(); } },

  /* ---- efeitos em ícones, com o tempo correndo em volta ---- */
  efs() {
    const l = [], p = (k, n, ic, t, v, c) => l.push({ k, n, ic, t, v, c: c || '#e2ab2e' }), e = (k, n, ic, c) => { if (efeito(k)) p(k, n, ic, P.efeitos[k], '', c); }, ruim = '#e0503a', cura = '#8cd060', az = '#8cd0e8';
    if (P.venenoT > 0) p('veneno', 'Veneno', 'f_curare', P.venenoT, '', ruim); e('cego', 'Cego', 'f_trombeta', ruim); e('rumo', 'Sem rumo', 'a_cachimbo', ruim); e('lento', 'Lento', 'timbo', ruim); if (P.regen > 0) p('regen', 'Curando', 'atadura', P.regen, '', cura); if (efeito('banquete')) e('banquete', 'Banquete', 'feijoada'); else { e('forca', 'Força', 'espeto'); e('folego', 'Fôlego', 'cafezinho'); }
    e('guarana', 'Guaraná', 'guarana'); e('jambu', 'Jambu', 'jambu'); e('sangue', 'Seiva rubra', 'p_sangue'); e('antidoto', 'Antídoto', 'antidoto', cura); e('predador', 'Fúria', 'xe_onca'); e('frenesi', 'Frenesi', 'xe_ariranha'); e('rapina', 'Rapina', 'xe_harpia'); e('jatoba', 'Casca de jatobá', 'c_casca'); e('reflexo', 'Reflexo', 'a_olho'); e('vento', 'Vento', 'a_pena', az); e('sumico', 'Invisível', 'fumo', az);
    if (Hab.emb > 1) p('emb', 'Embalo', 'facao2', Hab.embT, `${Hab.emb * 2}%`); if (P.escudo >= 1) p('escudo', 'Escudo', 'b_casco', 0, Math.floor(P.escudo), az); if (P.fundo) p('fundo', 'Mergulhado', 'escama', 0, '', az); if (P.camu) p('camu', 'Camuflado', 'fibra', 0, '', cura); if (P.tochaT > 0) p('tocha', 'Tocha', 'tocha', P.tochaT); if (P.velha > 0 && usaAm('a_velha')) p('velha', 'Embalo', 'a_velha', 0, `${P.velha * 4}%`); if (usaAm('a_fita')) p('fita', 'Fita', 'a_fita', 0, Arsenal.nos().n || ''); if (P.lento) p('devagar', 'Devagar', 'pelemapa', 0, '', az);
    return l;
  },
  efeitos() {
    const cx = $('efs'), l = this.efs(), vi = this.vis, tem = new Set(l.map(q => q.k)); for (const [k, q] of vi) if (!tem.has(k)) { q.e.remove(); vi.delete(k); }
    for (const q of l) { let o = vi.get(q.k); if (!o) { const e = document.createElement('div'); e.className = 'ef'; e.style.setProperty('--c', q.c); const s = ARTE.ui['i_' + q.ic] || ARTE.ui.i_erva; e.innerHTML = `<i class="aro"></i><i class="ic" style="${icEstilo(ARTE.ui['i_' + q.ic] ? 'i_' + q.ic : 'i_erva', 21 / Math.max(s[2], s[3]))}"></i><small></small><em>${esc(q.n)}</em>`; cx.append(e); o = { e, mx: 0, f: -1, v: null }; vi.set(q.k, o); } if (q.t > o.mx || o.u !== undefined && q.t > o.u + 30) o.mx = q.t; o.u = q.t; const f = q.t ? Math.ceil(q.t / o.mx * 40) : 40; if (f !== o.f) { o.f = f; o.e.style.setProperty('--f', f * 2.5 + '%'); } if (q.v !== o.v) { o.v = q.v; o.e.children[2].textContent = q.v || ''; } }
  },

  /* ---- a cada quadro novo do jogo ---- */
  quadro() {
    if (I.usaToque) { $('sangue').classList.toggle('some', !this.mal()); return; } const t = performance.now(), dt = Math.min(120, t - this.ult), U = UI; this.ult = t; this.manso = !!J.op.leve || this.mq.matches; U.por('manso', this.manso, (_, m) => document.body.classList.toggle('leve', m));
    const v = this.cv.v, f = this.cv.f; U.por('cinto', [innerWidth, innerHeight, devicePixelRatio].join(), () => this.mede()); if (!v.g) return;
    if (this.dono !== P) { this.dono = P; this.nivel = S.nivel; v.v = v.f = v.alvo = P.hp / P.max; f.v = f.f = f.alvo = P.fol / P.folMax; }
    this.anda(v, P.hp / P.max, dt, 520); this.anda(f, P.fol / P.folMax, dt, 260); U.por('cVn', Math.max(0, Math.ceil(P.hp)), (_, n) => $('cV').children[1].textContent = n); U.por('cVm', P.max, (_, n) => $('cV').children[2].textContent = 'de ' + n); U.por('cFn', Math.max(0, Math.floor(P.fol)), (_, n) => $('cF').children[1].textContent = n);
    if (t - this.pin > 38) { for (const [c, K] of [[v, this.cores.v], [f, this.cores.f]]) { const m = Math.round(c.v * 500) * 1000 + Math.round(c.f * 500); if (this.manso && m === c.des) continue; c.des = m; this.pinta(c, K, t); } this.pin = t; }
    const mal = this.mal(); U.por('mal', mal, () => { $('cV').classList.toggle('baixa', mal); $('sangue').classList.toggle('some', !mal); });
    const x = clamp(S.xp / xpPara(S.nivel), 0, 1); U.por('cXp', Math.round(x * 200), () => this.anel(x));
    U.por('cNi', S.nivel, (_, n) => { $('fivela').children[2].textContent = n; if (n > this.nivel) { const e = $('fivela'); e.classList.remove('subiu'); void e.offsetWidth; e.classList.add('subiu'); } this.nivel = n; });
    const pts = S.pontos + S.pTal; U.por('cPt', [pts, I.usaCtrl].join(), () => { const e = $('cPts'); e.classList.toggle('some', !pts); e.innerHTML = `<b>${pts}</b> ${pts > 1 ? 'pontos' : 'ponto'} <kbd>${tecla('bolsa')}</kbd>`; });
    if (J.t % 3 === 0) this.efeitos(); if (J.perigo > 0 || J.chefe || J.briga || P.hp < P.max * .98 || UI.fila) this.cl = t; U.por('quieta', !!J.op.disc && t - (this.cl || 0) > 4000, (_, q) => $('cinto').classList.toggle('quieta', q));
  },
  mal: () => P.hp < P.max * .3 && P.hp > 0 && P.est !== 'morta'
};
new ResizeObserver(() => Cinto.mede()).observe($('cinto')); // bolso a mais ou a menos muda a largura
