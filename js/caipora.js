'use strict';
/* ============================================================
   CAIPORA: a guardiã da caça. Luta, acordos e o que ela entrega
   ============================================================ */
/* de sexta a domingo ela fica mais forte. o dia 1 é uma segunda */
const SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'], diaSemana = (d = S.dia) => ((d - 1) % 7 + 7) % 7, diaForte = () => diaSemana() >= 4;
/* quem não mexe com quem usa o cocar dela, nem com quem deixou fumo no toco */
const DA_MATA = new Set(['queixada', 'cobra', 'toco', 'aranha', 'jacare']), respeita = t => DA_MATA.has(t) && (S.eq.cabeca === 'c_cocar' || S.fumoDia === S.dia);
Object.assign(ROUPAS, {
  c_cocar: { nome: 'Cocar da Caipora', slot: 'cabeca', def: 12, look: 'cocar', mitico: 1, crit: .10, folego: .35, d: 'Crítico +10% e fôlego 35% mais rápido. Queixada, cobra, jacaré, caranguejeira e toco-vivo só te atacam se você bater primeiro. {hab1} solta o Grito da mata.' },
  a_cachimbo: { nome: 'Cachimbo da Caipora', slot: 'amuleto', mitico: 1, vida: 35, d: 'Vida +35. Esquivar deixa um anel de fumaça: quem encosta nele perde o rumo e ataca os outros.' }
});
Object.assign(ITENS, { fumo: { nome: 'Fumo de corda', tipo: 'material', v: 6, d: 'A Caipora aceita. Leve até ela, nas pedras do norte.' } }); LOJA_TIAO.push(['fumo', 14]);
HABS.cocar_e = { nome: 'Grito da mata', cd: 16, ic: 'c_cocar', fn() { P.muda('grita'); gritoDaMata(P.x, P.y, '#b49ade'); for (const e of J.bichos.slice()) { if (e.morto || e.agua || dist(e.x, e.y, P.x, P.y) > 150) continue; if (e.mestre) { e.atordoar(26); continue; } ferir(e, .5, { tipo: 'grito' }); if (!e.morto) { e.medo = 210; texto(e.x, e.y - e.alt - 12, 'Assustado', '#c8b0f0'); } } } };
BICHOS.caipora.hp = 780; BICHOS.caipora.dano = 11;

/* ------------------------ Fumaça ------------------------ */
const FUMO_COR = ['#dfe6e8', '#aeb8bc', '#f4f8f8'];
// anelzinho que sobe do cachimbo, como no desenho
function anelSobe(x, y, r = 1) { J.fx.push({ t: 0, d: 78, x, y, s: rnd(TAU), cima(g, q, X, Y) { const k = q.t / q.d, R = (1.4 + k * 6) * r; g.globalAlpha = (1 - k) * .62; g.strokeStyle = '#dfe6e8'; g.lineWidth = 1.7 - k * .9; g.beginPath(); g.ellipse(q.x - X + Math.sin(q.s + k * 4) * 3 * k - k * 6, q.y - Y - k * 30, R, R * .55, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; } }); }
function fumaca(x, y, n = 18, f = 1) { for (let i = 0; i < n; i++) part(x + rnd(-10, 10) * f, y + rnd(-5, 5) * f, { z: rnd(0, 42), vx: rnd(-1.1, 1.1) * f, vy: rnd(-.7, .7) * f, vz: rnd(.1, .8), g: 0, cor: escolha(FUMO_COR), r: irnd(4, 9), v: irnd(28, 56), some: 2 }); }
function gritoDaMata(x, y, cor) { Som.fx('coruja', 1.6); Som.fx('rosna', 1.4); Som.fx('silvo', 1.2); tremer(5); J.fx.push({ t: 0, d: 30, cima(g, q, X, Y) { for (let i = 0; i < 4; i++) { const k = q.t / q.d - i * .13; if (k <= 0) continue; const r = 14 + k * 150; g.globalAlpha = (1 - k) * .7; g.strokeStyle = cor; g.lineWidth = 3.4 * (1 - k) + .5; g.beginPath(); for (let a = 0; a <= 48; a++) { const t = a / 48 * TAU, w = r + Math.sin(t * 9 + q.t * .5 + i) * 4 * (1 - k), px = x - X + Math.cos(t) * w, py = y - 18 - Y + Math.sin(t) * w * .62; a ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); } g.globalAlpha = 1; } }); }
/* anel de fumaça que ela sopra: abre devagar e vira a cabeça de quem ele atravessa */
class AnelFumo {
  constructor(x, y, a, d, dono, v = 1.75) { Object.assign(this, { x, y, a, d, dono, v, t: 0, r: 7 }); }
  tick() {
    this.t++; this.r = Math.min(19, 7 + this.t * .13); const m = Math.atan2(P.y - this.y, P.x - this.x); if (this.t < 60 && !this.amigo) this.a += clamp(difAng(m, this.a), -.011, .011); this.x += Math.cos(this.a) * this.v; this.y += Math.sin(this.a) * this.v * .92; if (J.t % 5 === 0) part(this.x + rnd(-this.r, this.r), this.y, { z: 16 + rnd(-6, 6), g: 0, cor: escolha(FUMO_COR), r: 3, v: 26, some: 2 });
    if (this.amigo) { for (const e of J.bichos) if (!e.morto && dist(e.x, e.y, this.x, this.y) < e.r + this.r) { ferir(e, 0, { direto: this.d * 2, tipo: 'fogo' }); fumaca(this.x, this.y, 8, .7); return false; } }
    else if (dist(P.x, P.y, this.x, this.y) < this.r + 5 && P.est !== 'morta') { if (P.inv > 0 && P.est === 'esquiva') return this.t < 150; if (P.recebe(this.d, this.dono, { x: this.x, y: this.y, proj: this, empurra: 1 })) perderRumo(110); if (!this.amigo) { fumaca(this.x, this.y, 10, .8); return false; } }
    if (this.t > 150 || M.solido(this.x, this.y) && !M.agua(this.x, this.y)) { fumaca(this.x, this.y, 6, .6); return false; } return true;
  }
  devolve() { this.amigo = 1; this.a = this.dono ? Math.atan2(this.dono.y - this.y, this.dono.x - this.x) : this.a + PI; this.v = 3.4; this.t = 0; }
  des(g, x, y) { const k = Math.min(1, this.t / 10) * (this.t > 120 ? (150 - this.t) / 30 : 1); for (const [w, a, c] of [[7, .20, '#8a9498'], [4.4, .42, '#c4cccf'], [1.8, .85, '#f4f8f8']]) { g.globalAlpha = a * k; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y - 17, this.r, this.r * (.78 + Math.sin(this.t * .12) * .06), Math.sin(this.t * .05) * .3, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
}
/* perder o rumo: por um tempo, o passo sai ao contrário */
function perderRumo(n) { if (P.est === 'morta') return; if (!(P.efeitos.rumo > 0)) texto(P.x, P.y - 58, 'Perdeu o rumo', '#dfe6e8', 1); P.efeitos.rumo = Math.max(P.efeitos.rumo || 0, n); }
const temCachimbo = () => usaAm('a_cachimbo');
/* o anel que o cachimbo deixa na esquiva: confunde quem encosta */
class FumoAmigo {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, r: 8, ja: new Set() }); fumaca(x, y, 8, .7); Som.fx('esquiva', .6); }
  tick() { this.t++; this.r = 8 + Math.min(1, this.t / 26) * 34 * Math.sqrt(J.C.area); for (const e of J.bichos) { if (e.morto || e.caido || e.agua || oculto(e) || this.ja.has(e) || dist(e.x, e.y, this.x, this.y) > this.r + e.r) continue; this.ja.add(e); if (e.mestre) { e.lentoT = Math.max(e.lentoT || 0, 90); texto(e.x, e.y - e.alt - 8, 'Lento', '#dfe6e8'); } else if (!e.B.foge) { e.confT = Math.max(e.confT || 0, 210); e.notar(1); texto(e.x, e.y - e.alt - 8, 'Sem rumo', '#dfe6e8'); } } if (this.t % 4 === 0) { const a = rnd(TAU); part(this.x + Math.cos(a) * this.r, this.y + Math.sin(a) * this.r * .7, { z: rnd(2, 14), vz: .2, g: 0, cor: escolha(FUMO_COR), r: irnd(3, 6), v: 26, some: 2 }); } return this.t < 64; }
  des(g, x, y) { const k = this.t < 40 ? 1 : (64 - this.t) / 24; for (const [w, a, c] of [[9, .20, '#8a9498'], [5, .40, '#c4cccf'], [2, .8, '#f4f8f8']]) { g.globalAlpha = a * k; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(x, y - 6, this.r, this.r * .62, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
}
/* cópia de fumaça: imita tudo o que ela faz, mas não machuca e a brasa não acende */
class Visagem {
  constructor(e, giro) { Object.assign(this, { e, giro, x: e.x, y: e.y, t: 0, ang: 0 }); this.lugar(); fumaca(this.x, this.y, 10); }
  lugar() { const e = this.e, c = Math.cos(this.giro), s = Math.sin(this.giro), dx = e.x - e.px, dy = (e.y - e.py) / .9; this.x = e.px + dx * c - dy * s; this.y = e.py + (dx * s + dy * c) * .9; this.ang = e.ang + this.giro; }
  tick() { this.t++; const e = this.e; if (e.morto || !e.copias || this.fim || P.est === 'morta') { fumaca(this.x, this.y, 14); return false; } this.lugar(); if (this.t > 4 && ['ataque', 'pesado'].includes(P.est) && P.t > 5 && P.t < 18 && P.at && P.at.A) { const d = dist(P.x, P.y, this.x, this.y); if (d < (P.at.A.alc || 40) + 10 && Math.abs(difAng(Math.atan2(this.y - P.y, this.x - P.x), P.ang)) < 1) { this.fim = 1; texto(this.x, this.y - 50, 'Fumaça', '#dfe6e8'); } } return true; }
  des(g, x, y) { const a = ARTE.gente.caipora[this.e.an][dir8(this.ang)], s = a[this.e.q % a.length]; g.globalAlpha = Math.min(1, this.t / 10) * .92; des(g, folha('g_caipora'), s, meio(x), meio(y)); g.globalAlpha = 1; }
}

/* ------------------------ A luta ------------------------ */
IA.caipora = (e, d) => {
  if (dist(P.x, P.y, e.cx, e.cy) > 620 && J.duelo && P.est !== 'morta') { largarDuelo(e); return; } if (d < 340) J.chefe = e; const k = e.hp / e.max, f = k < .32 ? 3 : k < .64 ? 2 : 1, rap = (e.forca ? .74 : 1) * (f === 3 ? .8 : 1), pausa = (a, b) => { e.cd = Math.round(irnd(a, b) * rap); e.muda('luta'); };
  // a brasa do cachimbo: é por ela que se sabe quem é a de verdade
  if (e.alfa > .3 && e.an !== 'grita') { const bx = e.x + Math.cos(e.ang) * 9, by = e.y + Math.sin(e.ang) * 5; luz(bx + Math.cos(e.ang) * 5, by - 34, 26, '#ff8a30', .8); if (J.t % 40 === 0) anelSobe(bx, by - 40); if (J.t % 9 === 0) part(bx, by, { z: 39, vz: .5, g: -.004, cor: escolha(['#ffb040', '#ff7a20']), v: 22, brilha: 1 }); }
  if (e.forca && J.t % 7 === 0) part(e.x + rnd(-11, 11), e.y + rnd(-3, 3), { z: rnd(2, 40), vz: rnd(.3, .8), g: 0, cor: escolha(['#7f66b0', '#b49ade', '#efc044']), v: 34, brilha: 1 });
  if (f > (e.fase || 1) && e.est === 'luta') { e.fase = f; e.chama = 1; e.copias = 0; UI.fala(e, f === 2 ? 'A mata escuta quando eu chamo.' : 'Agora você se perde de vez.'); e.muda('p_grito'); return; }
  if (P.est === 'morta') { e.an = 'para'; e.q = Math.floor(J.t / 18) % 4; return; }
  switch (e.est) {
    case 'vaga': e.muda('luta'); return;
    case 'luta': {
      e.copias = 0; e.alfa = 1; e.inv = 0; if (d > 250) { e.muda('some'); return; }
      if (e.cd <= 0) { const r = Math.random(); if (d < 54 && r < .52) e.muda('p_garras'); else if (d < 120 && r > .90) e.muda('p_grito'); else { const q = Math.random(); e.muda(q < .32 ? 'p_sopro' : q < .54 ? 'p_raiz' : q < .80 ? 'some' : d < 150 ? 'p_fura' : 'p_sopro'); } return; }
      if (d < 62) e.anda(e.aP + PI * .72 * e.lado, e.vel); else if (d > 140) e.anda(e.aP, e.vel); else e.anda(e.aP + e.lado * 1.5, e.vel * .9); return;
    }
    // sopro: os anéis de fumaça do desenho
    case 'p_sopro': e.ang = e.aP; e.an = 'sopro'; e.q = 0; e.aviso = e.t > 8; if (e.t > 26 * rap) { e.aviso = 0; e.muda('sopro'); } return;
    case 'sopro': { e.an = 'sopro'; e.q = 1; const n = f + 2, t = 11; if (e.t % t === 1 && e.t < n * t) { const i = (e.t / t | 0) - (n - 1) / 2; e.ang = e.aP; Som.fx('esquiva', .7); J.proj.push(new AnelFumo(e.x + Math.cos(e.ang) * 14, e.y + Math.sin(e.ang) * 11, e.ang + i * (f === 1 ? .16 : .27), e.dano * .7, e, 1.7 + (e.forca ? .35 : 0))); } if (e.t > n * t + 16) pausa(40, 80); return; }
    // unhas: dois talhos de perto
    case 'p_garras': e.ang = e.aP; e.an = 'a'; e.q = 0; e.aviso = 1; if (e.t > 17 * rap) { e.aviso = 0; e.muda('garras'); } return;
    case 'garras': { const v = e.t < 17 ? e.t : e.t - 17; e.an = 'a'; e.q = v < 3 ? 1 : v < 7 ? 2 : v < 12 ? 3 : 4; if (e.t < 5 || e.t > 16 && e.t < 22) mover(e, Math.cos(e.ang) * 3, Math.sin(e.ang) * 2.7); if (v === 4) { Som.fx('corte', 1.2); garrasDela(e, e.t > 16); e.bater(42, 1.7, .85, { empurra: 3 }); } if (e.t === 15) e.ang = e.aP; if (e.t > 48) pausa(34, 66); return; }
    // bote com as duas mãos
    case 'p_fura': e.ang = e.aP; e.an = 'e'; e.q = 0; e.aviso = 1; if (e.t > 25 * rap) { e.aviso = 0; e.bt = 0; e.muda('fura'); Som.fx('estocada'); } return;
    case 'fura': e.an = 'e'; e.q = e.t < 5 ? 1 : e.t < 18 ? 2 : 3; if (e.t < 14) mover(e, Math.cos(e.ang) * 5.1, Math.sin(e.ang) * 4.6); if (!e.bt && e.t > 2 && e.t < 16) { if (e.t === 5) garrasDela(e); e.bt = e.bater(40, .9, 1.1, { empurra: 4 }) ? 1 : 0; } if (e.t > 20) e.copias = 0; if (e.t > 36) pausa(36, 70); return;
    // raízes que correm atrás de você
    case 'p_raiz': e.an = 'c'; e.q = e.t < 12 ? 0 : e.t < 26 ? 1 : 2; e.ang = e.aP; e.aviso = e.t < 24; if (e.t === 26) { e.aviso = 0; Som.fx('tremor', .6); const n = [0, 5, 7, 8][f]; for (let i = 0; i < n; i++) { const a = i / n * TAU + e.t, r = i ? 40 : 0; raizes(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * .8, e.dano * .8, e, 40 + i * 5); } if (f > 1) for (let i = 1; i < 6; i++) raizes(e.x + Math.cos(e.ang) * i * 30, e.y + Math.sin(e.ang) * i * 26, e.dano * .7, e, 14 + i * 7); } if (e.t > 62) pausa(40, 80); return;
    // some na fumaça e volta de outro lado. da metade em diante, volta com cópias
    case 'some':
      e.an = 'para'; e.q = 0; if (e.t === 1) { Som.fx('folha'); fumaca(e.x, e.y, 26, 1.2); e.copias = 0; } e.inv = 1; e.alfa = 0;
      if (e.t === 26) { const r0 = f > 1 ? 88 : rnd(46, 70); for (let i = 0; i < 24; i++) { const a = P.ang + PI + rnd(-1.2, 1.2) * (1 + i / 12), x = P.x + Math.cos(a) * r0, y = P.y + Math.sin(a) * r0 * .9; if (M.livre(x, y, e.r, e)) { e.x = x; e.y = y; break; } } }
      if (e.t > 32) { e.alfa = 1; e.inv = 0; e.ang = e.aP; Som.fx('esquiva', .8); fumaca(e.x, e.y, 14); if (f > 1) { e.px = P.x; e.py = P.y; e.copias = f; e.gl = chance(.5) ? 1 : -1; for (let i = 1; i <= f; i++) J.proj.push(new Visagem(e, i / (f + 1) * TAU)); if (!S.flags.viuVisagem) { S.flags.viuVisagem = 1; UI.dica('Só a de verdade tem a brasa do cachimbo acesa.'); } e.muda('roda'); } else { e.muda('p_fura'); e.t = 6; } } return;
    case 'roda': { e.px = lerp(e.px, P.x, .10); e.py = lerp(e.py, P.y, .10); const a = Math.atan2((e.y - e.py) / .9, e.x - e.px) + .021 * e.gl * (e.forca ? 1.3 : 1), r = 84; e.x = e.px + Math.cos(a) * r; e.y = e.py + Math.sin(a) * r * .9; e.ang = Math.atan2(e.py - e.y, e.px - e.x); e.an = 'para'; e.an = 'anda'; e.af += .22; e.q = Math.floor(e.af) % 8; if (e.t > 88 * rap) { desentalar(e, e.r); e.muda('p_fura'); e.t = 4; } return; }
    // o grito na mata: empurra, espanta o cachorro e chama as queixadas
    case 'p_grito': e.ang = e.aP; e.an = 'grita'; e.q = 0; e.treme = 1; e.aviso = 1; if (e.t > 32) { e.treme = e.aviso = 0; e.muda('grito'); } return;
    case 'grito': {
      e.an = 'grita'; e.q = 1; if (e.t === 1) { gritoDaMata(e.x, e.y, '#f0b0a0'); const c = J.gente.find(g => g.id === 'caramelo'); if (c && S.flags.cao === 'comigo') { c.medo = 420; c.de = e; } if (d < 132) { if (P.recebe(e.dano * .8, e, { empurra: 9 })) perderRumo(70); } }
      if (e.t === 20 && e.chama) { e.chama = 0; Som.fx('ronco'); for (let i = 0; i < 2; i++) for (let j = 0; j < 20; j++) { const a = rnd(TAU), x = e.x + Math.cos(a) * 130, y = e.y + Math.sin(a) * 105; if (!M.livre(x, y, 9)) continue; const b = new Bicho('queixada', x, y, { viu: 9999, dela: 1, est: 'luta', cd: 40 + i * 30 }); b.hp = b.max = Math.round(b.max * .55); J.bichos.push(b); poeira(x, y, 12, 1.6); break; } }
      if (e.t > 58) pausa(30, 60); return;
    }
    default: e.muda('luta');
  }
};
/* foi embora no meio do duelo: ela volta para as pedras e nada se perde */
function largarDuelo(e) { fumaca(e.x, e.y, 20); e.morto = e.semCorpo = e.sumiu = 1; e.copias = 0; J.chefe = J.briga = null; J.duelo = 0; for (const b of J.bichos) if (b.dela) b.sumiu = 1; Historia.povoar(); UI.aviso('Você largou o duelo. Ela voltou para as pedras.'); salvar(); }
function garrasDela(e, volta) { const a0 = e.ang, s = volta ? 1 : -1, x = e.x + Math.cos(a0) * 6, y = e.y - 20; J.fx.push({ t: 0, d: 12, cima(g, q, X, Y) { const k = q.t / q.d; g.globalAlpha = (1 - k) * .95; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? '#ff9a88' : '#fff0e8'; g.lineWidth = 2.6 * (1 - k) + .3; g.beginPath(); g.ellipse(x - X, y - Y, 24 + i * 5, 17 + i * 4, 0, a0 - s * (1 - k * .4), a0 - s * (1 - k * 2.3), s < 0); g.stroke(); } g.lineCap = 'butt'; g.globalAlpha = 1; } }); }

/* ------------------------ Prêmio, conversa e duelo ------------------------ */
// peça mítica: não troca sozinha a que você está usando
function mitico(id) { if (S.pecas.includes(id)) return false; S.pecas.push(id); const q = ROUPAS[id]; $('dica').classList.add('some'); Som.fx('nivel'); UI.achado(id, q.nome, 'Peça mítica. Está na aba Equipar.'); UI.titulo(q.nome, 'Peça mítica'); for (let i = 0; i < 46; i++) part(P.x + rnd(-14, 14), P.y + rnd(-5, 5), { z: rnd(0, 26), vz: rnd(.5, 2), g: 0, cor: escolha(['#b49ade', '#7f66b0', '#efc044', '#ffe58a']), v: irnd(40, 80), brilha: 1 }); UI.sujo = 1; return true; }
const miticosDela = () => ['c_cocar', 'a_cachimbo'].filter(i => S.pecas.includes(i)).length;
Object.assign(Historia, {
  // a briga: a da história (não tem volta) ou o duelo por respeito
  brigaCaipora(duelo) {
    const [x, y] = M.L.ruinas; if (!duelo) S.lado = null; J.briga = 'caipora'; J.duelo = duelo ? 1 : 0; this.povoar(); const forca = diaForte(), e = new Bicho('caipora', x, y + 4, { viu: 9999, est: 'luta', cd: 60, forca, ang: PI / 2 });
    if (duelo) { e.hp = e.max = Math.round(520 + S.nivel * S.nivel * 17); e.dano = 9 + S.nivel * .85; } if (forca) { e.hp = e.max = Math.round(e.max * 1.3); e.dano *= 1.18; } UI.titulo('Caipora', forca ? 'A guardiã da caça, no dia de força' : 'A guardiã da caça');
    e.aoCair = () => {
      e.hp = 1; e.morto = 1; e.semCorpo = 1; e.sumiu = 1; e.copias = 0; J.chefe = null; J.briga = null; J.duelo = 0; J.proj = J.proj.filter(q => !(q instanceof AnelFumo || q instanceof Visagem)); P.efeitos.rumo = 0; for (const b of J.bichos) if (b.dela && !b.morto) { b.sumiu = 1; poeira(b.x, b.y, 12, 1.5); }
      Som.fx('folha'); fumaca(e.x, e.y, 40, 1.4); ganharXP(e.B.xp + (forca ? 120 : 0)); const novo = !S.pecas.includes('c_cocar') ? 'c_cocar' : forca && !S.pecas.includes('a_cachimbo') ? 'a_cachimbo' : null, C = 'caipora';
      const fim = () => { if (novo) mitico(novo); this.povoar(); UI.sujo = 1; salvar(); };
      if (!duelo) { S.flags.venceuCaipora = 1; for (let i = 0; i < 60; i++) part(e.x + rnd(-12, 12), e.y, { z: rnd(0, 50), vx: rnd(-2, 2), vy: rnd(-1.4, 1.4), vz: rnd(0, 2), g: .02, cor: escolha([...FOLHAS_COR, '#b49ade']), r: 2, v: 70 }); return UI.falar([[C, 'Então é assim. Quando ela cair, escute bem o barulho.'], ['', novo === 'c_cocar' ? 'Ela se desfaz em fumaça e folha seca. No chão fica o cocar.' : 'Ela se desfaz em fumaça e folha seca.']], fim), true; }
      S.flags.dueloCaipora = (S.flags.dueloCaipora || 0) + 1;
      UI.falar(novo === 'c_cocar' ? [[C, 'Chega. Chega!'], ['', 'Ela ri, tosse fumaça e ri de novo.'], [C, 'Faz tempo que ninguém me cansa. Tome. Com isso na cabeça, a mata sabe que você é gente minha.'], [C, 'De sexta a domingo eu fico mais forte. Se ganhar de mim num dia desses, eu te dou o que mais gosto.']] : novo === 'a_cachimbo' ? [[C, 'No meu dia. Na minha pedra. E você ainda está de pé.'], ['', 'Ela olha o cachimbo um tempo. Sopra um anel, e o anel passa pela sua cabeça sem encostar.'], [C, 'Leve. Eu faço outro. O rumo dos outros agora é problema seu.']] : [[C, forca ? 'Bom. Muito bom. Já te dei tudo o que eu tinha para dar.' : 'Bom. Mas hoje eu estou fraca. Volte de sexta a domingo.']], fim); return true;
    };
    J.bichos.push(e); J.chefe = e; Som.fx('raiz'); fumaca(e.x, e.y, 20);
  },
  c_caipora() {
    const C = 'caipora', f = S.flags;
    if ((S.etapa >= 7 || S.etapa === 5) && !(S.lado === 'paz' && !f.caiporaPaga)) {
      const op = [], m = miticosDela(), hoje = SEMANA[diaSemana()].toLowerCase(), cura = P.hp < P.max * .5;
      op.push({ t: m ? 'Quero me medir com você de novo.' : 'Quero me medir com você.', d: diaForte() ? 'Dia de força: ela está mais forte' + (m === 1 ? ' e o prêmio é o cachimbo' : '') : m === 1 ? 'De sexta a domingo o prêmio é o cachimbo' : 'Duelo. Quem ganha leva uma peça mítica', fn: () => { if (cura) return UI.falar([[C, 'Machucado assim? Vá comer alguma coisa antes.']]); UI.falar([[C, f.venceuCaipora ? 'Você já me desfez uma vez. Folha junta de novo.' : diaForte() ? 'Hoje é ' + hoje + '. Você escolheu mal o dia. Ou bem.' : 'Está bem. Mas não chore.']], () => this.brigaCaipora(1)); } });
      if (S.fumoDia !== S.dia) op.push(qtd('fumo') ? { t: 'Trouxe fumo de corda.', d: 'Hoje a caça rende o dobro e os bichos da mata te deixam passar', fn: () => { tirar('fumo', 1); S.fumoDia = S.dia; Som.fx('fogo', .5); const g = J.gente.find(g => g.id === 'caipora'); if (g) for (let i = 0; i < 4; i++) anelSobe(g.x + rnd(-6, 6), g.y - 36, 1.4); UI.falar([[C, 'Hum. Do bom.'], [C, 'Hoje a mata não te vê. Pegue o que precisar. Só o que precisar.']], () => { UI.aviso('Oferenda aceita: caça em dobro hoje.', '#e0c8ff'); salvar(); }); } } : { t: 'Do que você gosta?', fn: () => UI.falar([[C, 'De silêncio. E de fumo de corda. O velho do cais vende.'], [C, 'Me traga um pedaço e eu fecho o olho da mata para você, por um dia.']]) });
      op.push({ t: 'Até mais.' });
      return UI.falar([[C, f.venceuCaipora ? 'De novo aqui. As folhas me contaram.' : S.fim === 'soltou' ? 'Ele dormiu. Dá para ouvir daqui, se você ficar quieto.' : S.fim === 'matou' ? 'A grota está vazia. Mata vazia não é mata em paz.' : 'Ande leve.']], null, op);
    }
    return this.c_caiporaAntes();
  }
});
