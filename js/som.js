/* ============================ Som gravado ============================
   efeitos, ambiente e trilha com gravações de verdade (pasta som/). quem monta é o ateliê, em som/ (sons.py, musica.py, empacota_som.py).
   Som.fx(nome, força) continua igual para o resto do jogo. o que mudou: cada nome tem várias gravações, sai do lado certo e some com a distância */
const VOZ = {
  // cada bicho com a sua voz: [nome pedido]: [gravação, tom]
  onca: { rosna: ['rosna', 1], urro: ['oncaUrro', 1], bichoMorre: ['oncaUrro', .85] }, sucuarana: { rosna: ['oncaUrro', 1.12], bichoMorre: ['oncaUrro', .95] },
  lobo: { rosna: ['rosnaCao', .92], bichoMorre: ['latido', .8] }, jacare: { rosna: ['rosna', .74] }, macaco: { rosna: ['macaco', 1], latido: ['macaco', 1.1], bichoMorre: ['macaco', .85] },
  queixada: { bichoMorre: ['ronco', .8] }, anta: { ronco: ['ronco', .7], bichoMorre: ['ronco', .62] }, aranha: { silvo: ['inseto', .9], bichoMorre: ['inseto', .7] }, marimbondo: { silvo: ['zumbido', 1], bichoMorre: ['inseto', 1.2] },
  cascavel: { silvo: ['guizo', 1] }, cobra: { bichoMorre: ['silvo', .8] }, sucuri: { silvo: ['silvo', .72], bichoMorre: ['silvo', .6] }, toco: { bichoMorre: ['madeiraMorre', 1], rosna: ['raiz', .8] },
  corposeco: { rosna: ['lamento', .9], urro: ['lamento', .75], bichoMorre: ['lamento', 1.05] }, cumacanga: { silvo: ['grito', .8], urro: ['grito', .7], bichoMorre: ['fogo', .8] }, capelobo: { rosna: ['rosnaCao', .62], urro: ['urroGrande', 1.15] },
  mapa: { urro: ['urroGrande', .95], rosna: ['rosna', .62] }, boitata: { urro: ['urroGrande', 1.1], silvo: ['silvo', .6] }, mula: { rosna: ['cavalo', .8] }, tamandua: { rosna: ['homem', .6] }
};
for (const n of ['capanga', 'cacador', 'lacador', 'armador', 'rufino']) VOZ[n] = { bichoMorre: ['homemMorre', n === 'rufino' ? .85 : 1], rosna: ['homem', 1], ronco: ['homem', .9] };
/* nomes antigos que hoje têm outra gravação */
const OUTRO_SOM = { grilo: null, morte: 'morte', cavalo: 'cavalo' };
Object.assign(Som, {
  buf: {}, vez2: {}, de: null, soando: 0, laco: {}, pedidos: {}, onde: {},
  acordar() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { this.ctx = new C({ latencyHint: 'interactive' }); } catch (e) { return; }
    const c = this.ctx; this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -10; this.comp.knee.value = 14; this.comp.ratio.value = 4; this.comp.attack.value = .004; this.comp.release.value = .18; const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08; this.comp.connect(lim); lim.connect(c.destination); this.saida = lim;
    const g = (v, d) => { const q = c.createGain(); q.gain.value = v; q.connect(d); return q; }; this.gE = g(this.volE * 1.25, this.comp); this.gA = g(1, this.gE); this.gM = g(this.volM * .9, this.comp);
    // eco curto de mata fechada, para golpe e bicho não soarem secos
    const d = c.createDelay(.5), lp = c.createBiquadFilter(), fb = c.createGain(); d.delayTime.value = .115; lp.type = 'lowpass'; lp.frequency.value = 1500; fb.gain.value = .24; this.eco = g(.16, d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.gE);
    this.pega('sons_a').then(() => this.pega('sons_b')).catch(() => { }); if (this.pend) { const m = this.pend; this.pend = null; this.tocar(m); }
  },
  volumes(m, e) { this.volM = m; this.volE = e; if (this.ctx) { const t = this.ctx.currentTime; this.gM.gain.setTargetAtTime(m * .9, t, .05); this.gE.gain.setTargetAtTime(e * 1.25, t, .05); } },
  /* baixa e abre um arquivo. abre em 32 mil amostras por segundo, para gastar menos memória */
  pega(n) {
    if (this.buf[n]) return Promise.resolve(this.buf[n]); if (this.pedidos[n]) return this.pedidos[n];
    const v = (async () => { const r = await fetch('som/' + n + '.mp3'); if (!r.ok) throw new Error('som ' + n); const a = await r.arrayBuffer(); let b; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; const abre = k => new Promise((ok, no) => { const p = k.decodeAudioData(a.slice(0), ok, no); if (p && p.then) p.then(ok, no); });
      try { b = await abre(O ? new O(1, 1, 32000) : this.ctx); } catch (e) { b = await abre(this.ctx); }
      if (n.startsWith('sons_')) { const s = b.getChannelData(0); let i = 0, m = 0; for (let k = 0; k < b.sampleRate * .22; k++) if (Math.abs(s[k]) > m) { m = Math.abs(s[k]); i = k; } b.atraso = clamp(i / b.sampleRate - .1, -.02, .08); }   // o estalo de marcação diz quanto o navegador atrasou o arquivo
      return this.buf[n] = b; })(); this.pedidos[n] = v; v.catch(() => setTimeout(() => delete this.pedidos[n], 4000)); return v;
  },
  /* força: volume (na fala é o tom da voz). o: { x, y, tom, vol } */
  fx(nome, forca = 1, o = {}) {
    if (!this.ctx || this.volE <= 0) return; const e = this.de; let tom = o.tom || 1; if (e && VOZ[e.tipo] && VOZ[e.tipo][nome]) { const q = VOZ[e.tipo][nome]; nome = q[0]; tom *= q[1]; }
    if (nome in OUTRO_SOM) nome = OUTRO_SOM[nome]; const S_ = nome && SOMD.fx[nome]; if (!S_) return; const c = this.ctx, t = c.currentTime; if (t - (this.ult[nome] || 0) < .035) return; const b = this.buf['sons_' + S_[0]]; if (!b) { this.pega('sons_' + S_[0]).catch(() => { }); return; }
    let vol = 1, lado = 0, x = o.x, y = o.y; if (x === undefined && e && e !== P) { x = e.x; y = e.y; } if (nome === 'fala') tom *= forca; else vol = Math.pow(clamp(forca, 0, 1.9), .85);
    if (x !== undefined && P) { const dx = x - P.x, d = Math.hypot(dx, y - P.y); if (d > 620) return; vol *= 1 / (1 + Math.pow(d / 230, 2)); lado = clamp(dx / 330, -.85, .85); } if (o.lado !== undefined) lado = o.lado; if (vol < .03 || this.soando > 26) return;
    this.ult[nome] = t; const L = S_[1], k = this.vez2[nome] = ((this.vez2[nome] === undefined ? irnd(0, L.length - 1) : this.vez2[nome]) + (L.length > 2 ? irnd(1, L.length - 1) : 1)) % L.length, [ini, dur] = L[k], s = c.createBufferSource(), g = c.createGain(); s.buffer = b;
    s.playbackRate.value = tom * (['item', 'missao', 'nivel', 'mitico', 'morteM', 'cura', 'fisgou'].includes(nome) ? 1 : rnd(.95, 1.05)); g.gain.value = vol * (o.vol || 1); s.connect(g); let f = g; if (lado && c.createStereoPanner) { f = c.createStereoPanner(); f.pan.value = lado; g.connect(f); } f.connect(this.gE); if (dur < 1.6 && !['menu', 'abre', 'nao', 'fala', 'moeda', 'pega', 'passo', 'passoTerra'].includes(nome)) f.connect(this.eco);
    this.soando++; s.onended = () => { this.soando--; g.disconnect(); if (f !== g) f.disconnect(); }; s.start(t, Math.max(0, ini + (b.atraso || 0) - .001), dur + .02); return s;
  },
  /* ambiente: um laço para cada lugar, que só abre quando começa a soar */
  ambiente(k, v) { this.clima({ [k === 'agua' ? 'rio' : k]: v }); },
  clima(o) {
    if (!this.ctx) return; const c = this.ctx, t = c.currentTime;
    for (const k in o) {
      const v = o[k]; let q = this.laco[k]; if (!SOMD.laco[k]) continue;
      if (!q) { if (v < .02) continue; q = this.laco[k] = { v, g: null, quieto: 0 }; this.pega('a_' + k).then(b => { if (!this.laco[k]) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + SOMD.laco[k]; g.gain.value = 0; s.connect(g); g.connect(this.gA); s.start(0, .1 + Math.random() * SOMD.laco[k] * .9); q.s = s; q.g = g; g.gain.setTargetAtTime(q.v, c.currentTime, .9); }).catch(() => { delete this.laco[k]; }); continue; }
      q.v = v; if (q.g) q.g.gain.setTargetAtTime(v, t, .8); if (v < .01) { if (!q.quieto) q.quieto = t; else if (t - q.quieto > 25 && q.s) { q.s.stop(); q.g.disconnect(); delete this.laco[k]; delete this.buf['a_' + k]; delete this.pedidos['a_' + k]; } } else q.quieto = 0;
    }
  },
  /* trilha: uma entra enquanto a outra sai */
  tocar(nome) {
    if (this.atual === nome) return; if (!this.ctx) { this.pend = nome; return; } const c = this.ctx, ant = this.mus, t = c.currentTime, corte = nome === 'luta' || nome === 'chefe'; this.atual = nome; this.mus = null; if (ant && ant.g && SOMD.mus[ant.nome] && ant.nome !== 'luta' && ant.nome !== 'chefe') this.onde[ant.nome] = (ant.p0 + t - ant.t0) % SOMD.mus[ant.nome];
    if (ant && ant.g) { ant.g.gain.cancelScheduledValues(t); ant.g.gain.setTargetAtTime(0, t, corte ? .25 : nome ? .9 : .5); ant.s.stop(t + (corte ? 1.6 : 5)); }
    if (!nome || !SOMD.mus[nome]) return; const q = this.mus = { nome }; this.pega('m_' + nome).then(b => {
      if (this.mus !== q) return; const s = c.createBufferSource(), g = c.createGain(), a = c.currentTime; s.buffer = b; s.loop = true; s.loopStart = .1; s.loopEnd = .1 + SOMD.mus[nome]; g.gain.value = 0; g.gain.setTargetAtTime(1, a, corte ? .12 : 1.1); s.connect(g); g.connect(this.gM); const p0 = this.onde[nome] || 0; s.start(a, .1 + p0); q.s = s; q.g = g; q.t0 = a; q.p0 = p0;
      for (const n in this.buf) if (n.startsWith('m_') && n !== 'm_' + nome && n !== 'm_luta') { delete this.buf[n]; delete this.pedidos[n]; }
    }).catch(() => { if (this.mus === q) this.atual = null; });
  },
  bombear() { }, tom() { }, chiado() { }
});
/* de quem é o som: tudo que um bicho ou uma pessoa toca sai do lugar onde ela está */
for (const C of [Bicho, typeof Cria !== 'undefined' && Cria]) if (C) { const t0 = C.prototype.tick; C.prototype.tick = function (...a) { const v = Som.de; Som.de = this; try { return t0.apply(this, a); } finally { Som.de = v; } }; }
{ const m0 = morreuDe; morreuDe = function (e, a) { const v = Som.de; Som.de = e; try { return m0(e, a); } finally { Som.de = v; } }; }
/* na chegada dos sons novos o volume volta ao normal, uma vez só, e o jogo avisa onde mexer */
{ const e0 = entrar; entrar = function (s) { e0(s); if (J.op.avisaSom) setTimeout(() => { if (!J.op.avisaSom || J.est !== 'jogo') return; delete J.op.avisaSom; Save.gravarOpcoes(J.op); if (s.tempo > 600) UI.dica('Novidade: músicas e sons gravados de verdade. O volume voltou ao normal; para mexer, abra Opções no menu.'); }, 6000); }; }
/* em que chão se pisa */
const Chao = {
  t: null, prep() { const s = this.t = new Set(); for (const l of MAPA.trilhas) for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], n = Math.ceil(dist(a, b, c, d) / 12); for (let k = 0; k <= n; k++) { const x = a + (c - a) * k / n, y = b + (d - b) * k / n; for (const [p, q] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) s.add((x + p >> 4) * 4096 + (y + q >> 4)); } } },
  som(x, y) { if (!this.t) this.prep(); for (const k of ['cais', 'caisI', 'caisL', 'caisV']) { const c = MAPA[k]; if (c && dist(c.x, c.y, x, y) < 34) return 'passoMad'; } if (Brasil.naPonte(x, y)) return 'passoMad'; const l = M.lugar(x, y); if (['ruinas', 'capela'].includes(l) && dist(...M.L[l].slice(0, 2), x, y) < 120) return 'passoPedra'; return this.t.has((x >> 4) * 4096 + (y >> 4)) || Aldeias.aqui() || l === 'acampamento' || emCerrado(x) > .6 ? 'passoTerra' : 'passo'; }
};
