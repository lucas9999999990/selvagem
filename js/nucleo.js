'use strict';
/* ============================================================
   NÚCLEO: utilidades, controles, som e save
   ============================================================ */
const PI = Math.PI, TAU = PI * 2, $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const chance = p => Math.random() < p;
const escolha = l => l[Math.floor(Math.random() * l.length)];
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const suave = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
const difAng = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
// direção em 8 partes, na ordem das folhas de sprite: 0 sul, 1 sudoeste, 2 oeste, 3 noroeste, 4 norte, 5 nordeste, 6 leste, 7 sudeste
const dir8 = a => ((Math.round((a - PI / 2) / (PI / 4)) % 8) + 8) % 8;

/* ------------------------ Controles ------------------------ */
const ACOES = ['cima', 'baixo', 'esq', 'dir', 'ataque', 'aparar', 'esquiva', 'usar', 'pocao', 'frasco', 'trocaF', 'hab1', 'hab2', 'hab3', 'hab4', 'pod1', 'pod2', 'pod3', 'troca', 'lento', 'bolsa', 'fabricar', 'mapa', 'missoes', 'obra', 'cavalo', 'pausa'];
const TECLAS = {
  ArrowUp: 'cima', KeyW: 'cima', ArrowDown: 'baixo', KeyS: 'baixo', ArrowLeft: 'esq', KeyA: 'esq', ArrowRight: 'dir', KeyD: 'dir',
  KeyJ: 'ataque', KeyK: 'aparar', Space: 'esquiva', KeyL: 'esquiva', KeyE: 'usar', Enter: 'usar', KeyR: 'pocao', KeyF: 'frasco', KeyG: 'trocaF', KeyZ: 'hab1', KeyX: 'hab2', KeyV: 'hab3', KeyT: 'hab4', Digit1: 'pod1', Digit2: 'pod2', Digit3: 'pod3', Numpad1: 'pod1', Numpad2: 'pod2', Numpad3: 'pod3', KeyQ: 'troca', ShiftLeft: 'lento', ShiftRight: 'lento',
  KeyI: 'bolsa', Tab: 'bolsa', KeyC: 'fabricar', KeyM: 'mapa', KeyN: 'missoes', KeyB: 'obra', KeyH: 'cavalo', Escape: 'pausa', KeyP: 'pausa'
};
const CTRL = { 0: 'esquiva', 2: 'ataque', 1: 'usar', 3: 'pocao', 4: 'troca', 5: 'aparar', 6: 'lento', 7: 'frasco', 8: 'bolsa', 9: 'pausa', 10: 'hab1', 11: 'hab3', 12: 'cima', 13: 'baixo', 14: 'esq', 15: 'dir' };
const I = {
  tecla: {}, toque: {}, ctrl: {}, rato: {}, novos: new Set(), seg: {}, ap: {}, sol: {}, eixo: null, eixoT: null, eixoR: null, mx: 0, my: 0, miraRato: 0, usaToque: false, usaCtrl: false,
  apertar(a) { this.novos.add(a); },
  tick() { for (const a of ACOES) { const antes = this.seg[a]; this.ap[a] = this.novos.has(a); this.seg[a] = !!(this.tecla[a] || this.toque[a] || this.ctrl[a] || this.rato[a]) || this.ap[a]; this.sol[a] = antes && !this.seg[a]; } this.novos.clear(); if (this.miraRato > 0) this.miraRato--; },
  limpar() { if (typeof Rato !== 'undefined') { Rato.para(); Rato.seg = false; } this.eixoR = null; this.tecla = {}; this.toque = {}; this.rato = {}; this.novos.clear(); for (const a of ACOES) this.seg[a] = this.ap[a] = this.sol[a] = false; },
  // direção de movimento: vetor com tamanho até 1
  mover() { const e = this.eixoT || this.eixo; if (e) return e; let x = (this.seg.dir ? 1 : 0) - (this.seg.esq ? 1 : 0), y = (this.seg.baixo ? 1 : 0) - (this.seg.cima ? 1 : 0); if (!x && !y && this.eixoR) return this.eixoR; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; },
  lerControle() {
    let g = null; try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected) { g = p; break; } } catch (e) { } if (!g) return;
    const n = {}; for (const b in CTRL) if (g.buttons[b] && g.buttons[b].pressed) n[CTRL[b]] = true; const x = g.axes[0] || 0, y = g.axes[1] || 0, l = Math.hypot(x, y); this.eixo = l > .25 ? [x / Math.max(1, l), y / Math.max(1, l)] : null; if (l > .6 && typeof UI !== 'undefined' && UI.menu) { if (Math.abs(x) > Math.abs(y)) n[x > 0 ? 'dir' : 'esq'] = true; else n[y > 0 ? 'baixo' : 'cima'] = true; }
    // L2 segurado: L1, R1 e Y soltam os três poderes
    if (typeof UI !== 'undefined' && !UI.menu) for (const [a, b] of [['troca', 'pod1'], ['aparar', 'pod2'], ['pocao', 'pod3']]) if (n[a] && !this.ctrl[a] && (this.ctrl[b] || n.lento && this.ctrl.lento)) { delete n[a]; n[b] = true; }
    for (const a in n) if (!this.ctrl[a]) { this.novos.add(a); this.usaCtrl = true; if (typeof UI !== 'undefined') UI.teclaMenu(a); } this.ctrl = n;
  }
};
addEventListener('keydown', e => {
  const a = TECLAS[e.code]; Som.acordar(); if (e.target && e.target.tagName === 'INPUT' && e.target.type === 'text') return; if (!a) return;
  I.usaCtrl = false; if (typeof UI !== 'undefined' && UI.aberto()) { if (UI.teclaMenu(a, e)) e.preventDefault(); return; } e.preventDefault(); if (!e.repeat) I.apertar(a); I.tecla[a] = true;
});
addEventListener('keyup', e => { const a = TECLAS[e.code]; if (a) I.tecla[a] = false; });
addEventListener('blur', () => I.limpar());

/* --------------------------- Som --------------------------- */
// o motor está em som.js; aqui fica só o nome, para os arquivos que carregam antes
const Som = { ctx: null, volM: .5, volE: .8, ult: {}, atual: null, acordar() { }, volumes(m, e) { this.volM = m; this.volE = e; }, fx() { }, ambiente() { }, clima() { }, tocar(n) { this.pend = n; }, tom() { }, chiado() { } };

/* -------------------------- Save --------------------------- */
const Save = {
  chave: 'mata-funda-v1',
  ler() { try { const t = localStorage.getItem(this.chave); return t ? JSON.parse(t) : null; } catch (e) { return null; } },
  gravar(s) { s.quando = Date.now(); try { localStorage.setItem(this.chave, JSON.stringify(s)); } catch (e) { } Nuvem.gravar(s); },
  /* saves antigos: começar um jogo novo nunca apaga o anterior, ele vem para cá */
  antigos() { try { return JSON.parse(localStorage.getItem(this.chave + '-ant')) || []; } catch (e) { return []; } },
  guardarAntigos(l) { try { localStorage.setItem(this.chave + '-ant', JSON.stringify(l)); } catch (e) { } Nuvem.gravarAntigos(l); },
  outra(a, b) { return a.id && b.id ? a.id !== b.id : (a.nome || '').toLowerCase() !== (b.nome || '').toLowerCase() || a.quando > b.quando && a.tempo < b.tempo || b.quando > a.quando && b.tempo < a.tempo; },
  juntar(l) { const o = []; for (const s of l.filter(s => s && s.flags && s.flags.comecou).sort((a, b) => b.quando - a.quando)) if (!o.some(q => !this.outra(q, s))) o.push(s); const top = o.reduce((m, s) => !m || s.nivel > m.nivel ? s : m, null), c = o.slice(0, 5); if (top && !c.includes(top)) c[4] = top; return c; },
  arquivar(s) { if (s && s.flags && s.flags.comecou && (s.tempo || 0) > 1800) this.guardarAntigos(this.juntar([s, ...this.antigos()])); },
  opcoes() { try { return JSON.parse(localStorage.getItem(this.chave + '-op')) || {}; } catch (e) { return {}; } },
  gravarOpcoes(o) { try { localStorage.setItem(this.chave + '-op', JSON.stringify(o)); } catch (e) { } }
};
/* Save na nuvem: só funciona na página do claude.ai, com a pessoa conectada. Fora dela, o jogo usa apenas o navegador. */
const Nuvem = {
  doc: null, estado: 'local', fila: null, ocupado: false, ult: 0,
  async iniciar(aoAchar) {
    try {
      if (!window.claude || !window.claude.use) return; this.estado = 'procurando'; setTimeout(() => { if (this.estado === 'procurando') { this.estado = 'local'; aoAchar(undefined); } }, 9000);
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) { this.estado = 'local'; aoAchar(undefined); return; }
      const id = await user.id(); if (!id) { this.estado = 'local'; aoAchar(undefined); return; }
      const col = db.collection('data/users/' + id), doc = col.doc('save'), [s, q] = await Promise.all([doc.get(), col.doc('antigos').get().catch(() => null)]); this.docA = col.doc('antigos'); this.docR = col.doc('ritmo'); try { const l = q && q.exists ? JSON.parse(q.data().json) : []; const meus = Save.antigos(), t = Save.juntar([...meus, ...l]); localStorage.setItem(Save.chave + '-ant', JSON.stringify(t)); if (meus.length && t.length > l.length) this.gravarAntigos(t); } catch (e) { } this.doc = doc; this.estado = 'nuvem';
      if (s.exists) aoAchar(JSON.parse(s.data().json)); else aoAchar(s.metadata && s.metadata.fromCache ? undefined : null);
    } catch (e) { this.estado = 'local'; aoAchar(undefined); }
  },
  async gravarAntigos(l) { if (this.docA) try { await this.docA.set({ json: JSON.stringify(l), quando: Date.now() }); } catch (e) { } },
  async gravar(s) {
    if (!this.doc) return; this.fila = JSON.stringify(s); if (this.ocupado) return; this.ocupado = true;
    while (this.fila) { const esp = 4000 - (Date.now() - this.ult); if (esp > 0) await new Promise(r => setTimeout(r, esp)); const j = this.fila; this.fila = null; this.ult = Date.now(); try { await this.doc.set({ json: j, quando: Date.now() }); } catch (e) { this.estado = 'local'; } }
    this.ocupado = false;
  }
};
/* Medida do ritmo: anota, por minuto de jogo, quantos quadros por segundo o aparelho fez, onde foi e que erro apareceu. Fica junto do save, só na conta de quem joga, e serve para achar o que trava. */
const Medida = {
  v: 16, l: [], m: null, erros: [], ult: 0, can: null, tq: 0,
  novo() { return { n: 0, s: 0, js: 0, a25: 0, a50: 0, a100: 0, mx: 0, tt: 0, tn: 0 }; },
  // t0: hora em que o quadro começou. de vez em quando mede também quanto o navegador leva para acabar de pintar
  quadro(dt, t0) { const js = performance.now() - t0; if (J.est !== 'jogo' || !P || document.hidden || UI.pausa() || dt > 3000) return; const m = this.m || (this.m = this.novo()); m.n++; m.s += dt; m.js += js; if (dt > 25) m.a25++; if (dt > 50) m.a50++; if (dt > 100) m.a100++; if (m.n % 12 === 0 && typeof MessageChannel === 'function') { if (!this.can) { this.can = new MessageChannel(); this.can.port1.onmessage = () => { const q = this.m; if (q && this.tq) { q.tt += performance.now() - this.tq; q.tn++; } this.tq = 0; }; } if (!this.tq) { this.tq = t0; this.can.port2.postMessage(0); } } if (dt > m.mx) { m.mx = Math.round(dt); m.pior = [Math.round(js), P.x | 0, P.y | 0, J.chefe ? J.chefe.tipo : J.perigo > 0 ? 'luta' : 'calmo']; } if (m.s < 60000) return; this.fecha(); },
  fecha() { const m = this.m; if (!m || m.n < 120) return; this.l.push({ fps: +(1000 * m.n / m.s).toFixed(1), js: +(m.js / m.n).toFixed(1), pinta: m.tn ? +(m.tt / m.tn).toFixed(1) : 0, hz: Math.round(1000 / Suave.per), salto: Suave.salto, fraco: Imp.fraco ? 1 : 0, a25: m.a25, a50: m.a50, a100: m.a100, mx: m.mx, pior: m.pior, h: S.hora | 0, folhas: Object.keys(Img).length, nit: Tela.nit ? 1 : 0, lento: Nit.lento || 0 }); if (this.l.length > 20) this.l.shift(); this.m = null; if (Date.now() - this.ult > 55000) { this.ult = Date.now(); this.grava(); } },
  async grava() { if (!Nuvem.docR) return; const gpu = Nit.nome || ''; try { await Nuvem.docR.set({ json: JSON.stringify({ v: this.v, gpu, tela: [innerWidth, innerHeight, devicePixelRatio, Tela.z, Tela.R], nucleos: navigator.hardwareConcurrency, mem: navigator.deviceMemory, op: J.op, bit: Folhas.bit, erros: this.erros, l: this.l }), quando: Date.now() }); } catch (e) { } }
};
addEventListener('error', e => { if (Medida.erros.length < 8 && e.message) Medida.erros.push(String(e.message).slice(0, 160) + ' ' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
