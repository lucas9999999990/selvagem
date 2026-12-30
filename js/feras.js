'use strict';
/* ============================================================
   FERAS: caçadores, sucuri, correição, corpo-seco, cumacanga,
   capelobo, e as versões mais fortes dos bichos depois da história
   ============================================================ */
const usaAm = id => S.eq.am1 === id || S.eq.am2 === id || S.eq.am3 === id;
Object.assign(BICHOS, {
  cacador: { nome: 'Caçador', hp: 125, dano: 19, vel: 1.15, r: 8, ver: 230, xp: 42, saque: [], tonto: 'dor', caiu: e => bolso(e, ['flecha', 'carne', 'couro', 'atadura']) },
  lacador: { nome: 'Laçador', hp: 110, dano: 9, vel: 1.3, r: 8, ver: 210, xp: 32, saque: [], tonto: 'dor', caiu: e => bolso(e, ['fibra', 'couro', 'isca']) },
  armador: { nome: 'Armador', hp: 150, dano: 14, vel: 1.2, r: 8, ver: 200, xp: 34, saque: [], tonto: 'dor', caiu: e => bolso(e, ['ferro', 'osso', 'tocha']) },
  sucuri: { nome: 'Sucuri', hp: 330, dano: 15, vel: 1.2, r: 13, ver: 110, xp: 75, alt: 26, peso: 3.4, saque: [['carne', 3, 5, 1], ['couro', 2, 4, 1], ['presa', 1, 2, .7]] },
  correicao: { nome: 'Correição', hp: 120, dano: 2, vel: .5, r: 30, ver: 150, xp: 38, alt: 8, peso: 99, saque: [], des: desCorreicao, defesa: (e, a) => a.tipo === 'fogo' || a.fogo || a.tipo === 'veneno' && e.queimaT > 0 ? 1.6 : a.tipo === 'explosao' ? 1.2 : a.tipo === 'veneno' ? .7 : .05 },
  corposeco: { nome: 'Corpo-seco', hp: 170, dano: 16, vel: .85, r: 8, ver: 150, xp: 55, noite: 1, assombra: 1, saque: [['osso', 2, 4, 1], ['casca', 1, 2, .6]], tonto: 'dor', levanta: deitado, aoFerir: (e, a) => { if (e.caido) { if (a.fogo || a.tipo === 'fogo') queimarSeco(e); return false; } if (a.fogo || a.tipo === 'fogo') e.fogoT = J.t; } },
  cumacanga: { nome: 'Cumacanga', hp: 150, dano: 17, vel: 1.7, r: 9, ver: 200, xp: 60, noite: 1, assombra: 1, voa: 1, alt: 46, peso: .8, tonto: 'morto', saque: [], defesa: e => e.tonto > 0 ? 1.7 : .42, caiu: e => { if (chance(.7)) ganhar('lume', irnd(1, 2)); } },
  capelobo: { nome: 'Capelobo', hp: 1050, dano: 21, vel: 1.05, r: 14, ver: 190, xp: 260, mestre: 1, alt: 66, peso: 6, tonto: 'tonto', saque: [['couro', 4, 6, 1], ['osso', 3, 5, 1], ['presa', 3, 4, 1]], defesa: e => ['abre', 'fecha'].includes(e.est) || e.tonto > 0 ? 1.7 : .24 }
});
Object.assign(PASSO, { sucuri: 25 });
function bolso(e, l) { S.moedas += irnd(5, 12) + S.nivel; Som.fx('moeda'); ganhar(escolha(l), irnd(1, 3)); UI.sujo = 1; }
/* dano que não faz recuar nem dá invencibilidade: formiga, aperto de cobra */
function drenar(n, cor = '#ff8a70') { if (P.est === 'morta') return; n = Math.max(1, Math.round(n)); P.hp -= n; UI.sujo = 1; texto(P.x + rnd(-6, 6), P.y - 44, n, cor); if (P.hp <= 0) { P.hp = 0; P.morrer(); } }
const linhaLivre = (x0, y0, x1, y1) => { const d = dist(x0, y0, x1, y1), n = Math.ceil(d / 8); for (let i = 1; i < n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (M.solido(x, y) && !M.agua(x, y)) return false; } return true; };

/* ------------------------ Caçadores ------------------------ */
function bando(e) { if (e.bando) return; e.bando = e; const l = ['lacador', 'armador']; if (S.etapa >= 9 && S.nivel >= 11) l.push('cacador'); l.forEach((t, i) => { const a = i * 2.1 + e.cx, b = new Bicho(t, e.x + Math.cos(a) * 34, e.y + Math.sin(a) * 26, { bando: e, idx: undefined }); desentalar(b, b.r); b.cx = e.cx; b.cy = e.cy; J.bichos.push(b); forcaDoNivel(b); }); }
const avisaBando = e => { if (J.t % 20 === 0) for (const b of J.bichos) if (b !== e && b.bando && b.bando === e.bando && !b.viu && !b.morto) b.notar(1); };
function vagaCacador(e) {
  e.vagar(.55); if (e.tipo !== 'cacador' || (J.t + (e.cx | 0)) % 330) return;
  // de vez em quando um deles atira num bicho, e o bicho foge
  const b = J.bichos.find(b => b.B.foge && !b.viu && !b.morto && dist(b.x, b.y, e.x, e.y) < 190); if (!b) return; e.ang = Math.atan2(b.y - e.y, b.x - e.x); e.an = 'mira'; e.q = 1; disparo(e, 190); b.notar(1);
}
const cano = e => [e.x + Math.cos(e.ang) * 22, e.y + Math.sin(e.ang) * 18];
function disparo(e, alc) { const [x, y] = cano(e); Som.fx('tiro'); luz(x, y - 28, 120, '#ffd890', 1); for (let i = 0; i < 9; i++) part(x, y, { z: 28, vx: Math.cos(e.ang) * rnd(.4, 2.6) + rnd(-.5, .5), vy: Math.sin(e.ang) * rnd(.4, 2.4) + rnd(-.4, .4), vz: rnd(-.1, .5), g: 0, cor: escolha(['#d8d4c8', '#a8a498', '#ffe0a0']), r: irnd(3, 6), v: irnd(18, 40), some: 2 }); J.fx.push({ t: 0, d: 7, cima(g, q, X, Y) { g.globalAlpha = 1 - q.t / 7; g.strokeStyle = '#fff2c8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - X, y - 28 - Y); g.lineTo(x - X + Math.cos(e.ang) * alc, y - 28 - Y + Math.sin(e.ang) * alc * .92); g.stroke(); g.globalAlpha = 1; } }); }
function gritaBando(e) { if (!e.bando || e.bando.falou) return; e.bando.falou = 1; UI.fala(e, escolha(['Olha a caça ali!', 'Esse couro é meu!', 'Fecha por trás!'])); }
IA.cacador = (e, d) => {
  if (e.est === 'vaga') { vagaCacador(e); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; } avisaBando(e); gritaBando(e);
  switch (e.est) {
    case 'luta': if (e.cd <= 0 && d < 46) { e.muda('p_coronha'); return; } if (e.cd <= 0 && d < 270 && linhaLivre(e.x, e.y, P.x, P.y)) { e.muda('p_tiro'); return; } if (d < 100) e.anda(e.aP + PI, e.vel); else if (d > 210) e.anda(e.aP, e.vel); else e.anda(e.aP + e.lado * 1.55, e.vel * .7); e.ang = e.aP; return;
    // a linha vermelha acompanha você, trava e só então vem o tiro
    case 'p_tiro': { e.an = 'mira'; e.q = 0; if (e.t < 44) e.ang += clamp(difAng(e.aP, e.ang), -.07, .07); else if (e.t === 44) Som.fx('corda', .6); e.aviso = e.t > 44; if (e.t === 1) { e.ang = e.aP; J.fx.push({ t: 0, d: 62, cima(g, q, X, Y) { if (e.est !== 'p_tiro' || e.morto) return; const [x, y] = cano(e), tr = e.t > 44; let n = 0; while (n < 300 && !(M.solido(x + Math.cos(e.ang) * n, y + Math.sin(e.ang) * n * .92) && !M.agua(x + Math.cos(e.ang) * n, y + Math.sin(e.ang) * n * .92))) n += 8; g.globalAlpha = tr ? .95 : .30 + .25 * (e.t / 44); g.strokeStyle = tr ? '#fff0d0' : '#ff4030'; g.lineWidth = tr ? 1.6 : 1; g.beginPath(); g.moveTo(x - X, y - 22 - Y); g.lineTo(x - X + Math.cos(e.ang) * n, y - 16 - Y + Math.sin(e.ang) * n * .92); g.stroke(); g.globalAlpha = 1; } }); } if (e.t > 57) { e.aviso = 0; e.muda('tiro'); } return; }
    case 'tiro': e.an = 'mira'; e.q = e.t < 12 ? 1 : 0; if (e.t === 1) { const [x, y] = cano(e); let n = 0, pegou = 0; while (n < 300) { const a = x + Math.cos(e.ang) * n, b = y + Math.sin(e.ang) * n * .92; if (M.solido(a, b) && !M.agua(a, b)) { faiscas(a, b, 14, 8, ['#a18f7b', '#574a3f'], 2); break; } if (dist(a, b, P.x, P.y) < 11) { pegou = 1; break; } n += 6; } disparo(e, n); if (pegou) P.recebe(e.dano, e, { empurra: 6, proj: { devolve() { ferir(e, 0, { direto: e.dano * 3, tipo: 'contra' }); texto(e.x, e.y - 58, 'De volta!', '#ffe08a'); } } }); } if (e.t > 20) e.muda('recarrega'); return;
    case 'recarrega': e.an = 'para'; e.q = Math.floor(J.t / 9) % 4; if (e.t === 4) texto(e.x, e.y - 54, 'Recarregando', '#e8dcc0'); if (d < 90) { e.anda(e.aP + PI, e.vel * .6); e.ang = e.aP; } if (e.t > 84) { e.cd = irnd(20, 50); if (chance(.4)) e.lado *= -1; e.muda('luta'); } return;
    case 'p_coronha': e.ang = e.aP; e.an = 'a'; e.q = 0; e.aviso = 1; if (e.t > 20) { e.aviso = 0; e.muda('coronha'); Som.fx('pesado'); } return;
    case 'coronha': e.an = 'a'; e.q = Math.min(4, 1 + (e.t / 5 | 0)); if (e.t === 5) e.bater(38, 1.8, .7, { empurra: 9 }); if (e.t > 26) { e.cd = 30; e.muda('luta'); } return;
    default: e.muda('luta');
  }
};
class Laco {
  constructor(e) { Object.assign(this, { e, a: e.ang, x: e.x + Math.cos(e.ang) * 14, y: e.y + Math.sin(e.ang) * 12, t: 0 }); }
  tick() { const e = this.e; if (e.morto) return false; this.t++; if (this.pegou) { const k = dist(P.x, P.y, e.x, e.y); this.x = P.x; this.y = P.y; if (this.t > 54 || k > 260 || P.est === 'morta') return false; if (k > 40) mover(P, (e.x - P.x) / k * 1.7, (e.y - P.y) / k * 1.5); return true; } this.x += Math.cos(this.a) * 5; this.y += Math.sin(this.a) * 4.6; if (dist(this.x, this.y, P.x, P.y) < 14) { if (P.inv > 0) return this.t < 40; if (P.est === 'guarda' || usaAm('a_sucuri')) { Som.fx('guarda'); texto(P.x, P.y - 50, 'Escapou do laço', '#c8e4a0'); return false; } this.pegou = 1; this.t = 0; P.presoT = 54; P.recebe(this.e.dano * .5, this.e, { semAparar: 1, empurra: 0 }); texto(P.x, P.y - 56, 'Laçado!', '#e8d8a0'); Som.fx('corda'); return true; } return this.t < 38; }
  devolve() {} des(g, x, y) { const e = this.e, X = x - this.x, Y = y - this.y; g.strokeStyle = '#d8c08a'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(e.x + X, e.y - 30 + Y); g.quadraticCurveTo((e.x + this.x) / 2 + X, (e.y + this.y) / 2 - 14 + Y, x, y - 20); g.stroke(); g.beginPath(); g.ellipse(x, y - 20, 11, 5.5, 0, 0, TAU); g.stroke(); }
}
IA.lacador = (e, d) => {
  if (e.est === 'vaga') { vagaCacador(e); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; } avisaBando(e);
  switch (e.est) {
    case 'luta': if (e.cd <= 0 && d < 165 && d > 40) { e.muda('p_laco'); return; } if (d < 90) e.anda(e.aP + PI, e.vel * .9); else if (d > 140) e.anda(e.aP, e.vel); else e.anda(e.aP + e.lado * 1.55, e.vel * .8); e.ang = e.aP; return;
    case 'p_laco': e.ang = e.aP; e.an = 'gira'; e.q = (e.t / 5 | 0) % 3; e.aviso = e.t > 26; if (e.t % 12 === 1) Som.fx('esquiva', .4); if (e.t === 1) J.fx.push({ t: 0, d: 46, cima(g, q, X, Y) { if (e.est !== 'p_laco' || e.morto) return; const a = e.t * .42; g.strokeStyle = '#d8c08a'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(e.x - X + Math.cos(a) * 5, e.y - Y - 56, 15, 6, Math.sin(a) * .25, 0, TAU); g.stroke(); } }); if (e.t > 42) { e.aviso = 0; J.proj.push(new Laco(e)); Som.fx('esquiva'); e.muda('joga'); } return;
    case 'joga': e.an = 'joga'; e.q = 0; if (e.t > 46) { e.cd = irnd(80, 130); if (chance(.5)) e.lado *= -1; e.muda('luta'); } return;
    default: e.muda('luta');
  }
};
/* armadilha de chão: dá para ver, e a esquiva passa por cima */
class Arapuca {
  constructor(e, x, y) { Object.assign(this, { e, x, y, t: 0, d: e.dano }); }
  tick() { if (++this.t < 30) return true; if (P.est !== 'morta' && dist(this.x, this.y, P.x, P.y) < 13 && P.est !== 'esquiva') { Som.fx('aparar', .8); Som.fx('madeira'); tremer(3); P.recebe(this.d, this.e, { x: this.x, y: this.y, semAparar: 1, empurra: 0 }); if (!usaAm('a_sucuri')) { P.presoT = 50; texto(P.x, P.y - 56, 'Armadilha!', '#ff9a70'); } return false; } for (const b of J.bichos) if (!b.morto && !b.bando && !b.agua && !b.mestre && !b.B.voa && dist(b.x, b.y, this.x, this.y) < b.r + 4) { ferir(b, 0, { direto: 30, tipo: 'espinho' }); b.prender(90); return false; } return this.t < 1300; }
  devolve() {} des(g, x, y) { const k = Math.min(1, this.t / 30); g.globalAlpha = k; g.strokeStyle = '#6a5a48'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, 11, 6.4, 0, 0, TAU); g.stroke(); g.fillStyle = '#a49c90'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 11 - 1.4, y + Math.sin(a) * 6.4); g.lineTo(x + Math.cos(a) * 8.4, y + Math.sin(a) * 6.4 - 5.4); g.lineTo(x + Math.cos(a) * 11 + 1.4, y + Math.sin(a) * 6.4); g.fill(); } g.fillStyle = '#5a7a2a'; g.fillRect(x - 6, y - 1, 5, 1.5); g.fillRect(x + 2, y + 1, 4, 1.5); g.globalAlpha = 1; }
}
IA.armador = (e, d) => {
  if (e.est === 'vaga') { vagaCacador(e); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; } avisaBando(e);
  if (e.est === 'arma') { e.an = 'colhe'; e.q = (e.t / 14 | 0) % 2; if (e.t === 26) { const n = J.proj.filter(q => q instanceof Arapuca && q.e === e).length; if (n < 4) J.proj.push(new Arapuca(e, e.x + Math.cos(e.ang) * 12, e.y + Math.sin(e.ang) * 10)); Som.fx('madeira', .5); } if (e.t > 40) { e.cdA = J.t + irnd(150, 240); e.muda('luta'); } return; }
  if (e.est === 'luta' && d > 70 && d < 190 && !(e.cdA > J.t)) { e.muda('arma'); return; } gente(e, d, { alc: 34, golpes: [['a', 24, 22]] });
};

/* ------------------------ Sucuri: sai da água, agarra e aperta ------------------------ */
Jogador.prototype.e_preso = function () {
  const e = this.presa; this.vx = this.vy = 0; if (!e || e.morto || e.est !== 'aperta') { this.presa = null; this.muda('livre'); return; }
  let f = 0; for (const a of ['ataque', 'esquiva', 'usar', 'aparar']) if (I.ap[a]) f += 9; const [x, y] = I.mover(); if (x || y) { const q = Math.atan2(y, x); if (this._ls === undefined || Math.abs(difAng(q, this._ls)) > 1) { f += 5; this._ls = q; } } if (f) { this.solta += f; e.sacode = 6; if (J.t % 3 === 0) Som.fx('folha', .5); } this.solta = Math.max(0, this.solta - .16);
  if (this.solta >= 100) { this.presa = null; this.inv = 50; this.muda('livre'); Som.fx('aparar'); onda(this.x, this.y, 50, '#e8f0c0'); texto(this.x, this.y - 58, 'Soltou-se!', '#c8f08a', 2); e.x = this.x + Math.cos(this.ang) * 30; e.y = this.y + Math.sin(this.ang) * 26; desentalar(e, e.r); e.atordoar(130); e.frac = 1.3; e.fracT = 130; }
};
function agarrar(e) { P.presa = e; P.solta = 0; P._ls = undefined; P.muda('preso'); P.at = null; e.muda('aperta'); if (Pesca.on) Pesca.parar(); if (!S.flags.dicaSucuri) { S.flags.dicaSucuri = 1; } UI.dica(I.usaToque ? 'A sucuri te agarrou! Toque sem parar em atacar e esquivar.' : 'A sucuri te agarrou! Aperte sem parar {ataque} e {esquiva}.'); J.fx.push({ t: 0, d: 1e9, cima(g, q, X, Y) { if (P.presa !== e) { q.d = 0; return; } const x = P.x - X - 20, y = P.y - Y - 66; g.fillStyle = 'rgba(14,12,10,.85)'; g.fillRect(x - 1, y - 1, 42, 6); g.fillStyle = '#b8e06a'; g.fillRect(x, y, 40 * clamp(P.solta / 100, 0, 1), 4); } }); }
IA.sucuri = (e, d) => {
  if (e.agua) {
    if (e.est === 'vaga') { e.an = 'nada'; e.q = (J.t / 14 + e.cx | 0) % 4; e.alfa = lerp(e.alfa, d < 170 ? .62 : .34, .03); if (!e.destT || --e.destT <= 0) { e.destT = irnd(90, 200); e.dv = rnd(TAU); } const x = e.x + Math.cos(e.dv || 0) * .4, y = e.y + Math.sin(e.dv || 0) * .34; if (M.agua(x + Math.cos(e.dv) * 20, y + Math.sin(e.dv) * 16) && dist(x, y, e.wx, e.wy) < 60) { e.x = x; e.y = y; e.ang = e.dv; } else e.destT = 0; if (J.t % 70 === (e.cx | 0) % 70) onda(e.x, e.y, 20, '#8ab4b8'); return; }
    if (e.est === 'luta') { if (d > 190) { e.viu = 0; e.muda('vaga'); return; } e.an = 'nada'; e.q = (J.t / 8 | 0) % 4; const x = e.x + Math.cos(e.aP) * 1.5, y = e.y + Math.sin(e.aP) * 1.3; e.ang = e.aP; if (M.agua(x, y) && d > 74) { e.x = x; e.y = y; } else if (d < 120 && e.cd <= 0) { e.muda('p_agarra'); Som.fx('silvo'); } return; }
  } else {
    e.firme = 1; if (e.est === 'vaga') e.muda('volta'); if (e.est === 'luta' && (!e.viu || dist(e.x, e.y, e.lx, e.ly) > 300)) { e.viu = 0; e.muda('volta'); }
    if (e.est === 'volta') { if (e.viu && dist(e.x, e.y, e.lx, e.ly) < 220 && P.est !== 'morta') { e.muda('luta'); return; } e.an = 'anda'; const q = dist(e.x, e.y, e.wx, e.wy); if (q > 46) e.anda(Math.atan2(e.wy - e.y, e.wx - e.x), e.vel); else { e.x = lerp(e.x, e.wx, .08); e.y = lerp(e.y, e.wy, .08); if (q < 8) { e.agua = 1; e.alfa = .4; e.hp = Math.min(e.max, e.hp + e.max * .3); onda(e.x, e.y, 40, '#d8f0f0'); Som.fx('agua'); e.muda('vaga'); } } if (e.t > 700) { e.x = e.wx; e.y = e.wy; } return; }
    if (e.est === 'luta') { if (e.cd <= 0 && d < 96) { e.muda(d < 40 && chance(.45) ? 'p_morde' : 'p_agarra'); Som.fx('silvo'); return; } segue(e, d, e.vel, 46); return; }
  }
  switch (e.est) {
    case 'p_agarra': e.ang = e.aP; e.an = 'bote'; e.q = 0; e.aviso = 1; e.alfa = lerp(e.alfa, 1, .2); if (e.t > 34) { e.aviso = 0; e.bt = 0; e.ox = e.x; e.muda('agarra'); Som.fx('esquiva', 1.2); if (e.agua) { Som.fx('agua', 1.3); faiscas(e.x, e.y, 6, 20, ['#d8f0f0', '#8ab0b4'], 3.2); } e.agua = 0; e.alfa = 1; } return;
    case 'agarra': e.an = 'bote'; e.q = 1; if (e.t < 20) { const x = e.x + Math.cos(e.ang) * 5.4, y = e.y + Math.sin(e.ang) * 4.8; if (!M.solido(x, y) || M.agua(x, y)) { e.x = x; e.y = y; } } if (!e.bt && e.t < 21 && d < 25) { e.bt = 1; if (P.inv > 0 || P.est === 'guarda' || usaAm('a_sucuri')) P.recebe(e.dano, e, { empurra: 5 }); else { P.recebe(e.dano * .6, e, { semAparar: 1, empurra: 0 }); if (P.est !== 'morta') { agarrar(e); return; } } } if (e.t > 34) { desentalar(e, e.r); e.cd = irnd(50, 80); e.muda('luta'); } return;
    case 'aperta': e.x = P.x; e.y = P.y + 1; e.an = 'enrola'; e.q = (J.t / 12 | 0) % 2; e.treme = e.sacode-- > 0 ? 1 : 0; e.ang = PI / 2; if (P.presa !== e || P.est === 'morta') { e.treme = 0; if (P.est === 'morta') { e.viu = 0; e.muda('volta'); } return; } if (e.t % 26 === 0) { drenar(e.dano * .42 * 55 / (55 + J.C.def * 1.2)); Som.fx('golpe', .7); tremer(2); } if (e.t > 420) P.solta = 100; return;
    case 'p_morde': e.ang = e.aP; e.an = 'bote'; e.q = 0; e.aviso = 1; if (e.t > 20) { e.aviso = 0; e.muda('morde'); } return;
    case 'morde': e.an = 'bote'; e.q = e.t < 12 ? 1 : 2; if (e.t === 4) { Som.fx('corte'); e.bater(48, 1.5, 1, { empurra: 4 }); } if (e.t > 28) { e.cd = irnd(40, 70); e.muda('luta'); } return;
    default: if (!e.agua) e.muda('luta');
  }
};

/* ------------------------ Correição: um tapete de formigas ------------------------ */
function desCorreicao(e, g, x, y) {
  const n = Math.round(230 * clamp(e.hp / e.max, .25, 1)), R = e.r * clamp(.55 + .45 * e.hp / e.max, .5, 1) * 1.25, t = J.t; g.globalAlpha = .34 * e.alfa; g.fillStyle = '#140805'; g.beginPath(); g.ellipse(x, y, R * 1.05, R * .66, 0, 0, TAU); g.fill(); g.globalAlpha = e.alfa;
  const c = Math.cos(e.ang), s = Math.sin(e.ang); for (let i = 0; i < n; i++) { const a = i * 2.39996, q = Math.sqrt((i + .5) / n), k = ((t * .5 + i * 7.3) % 26 - 13) * .55, px = x + Math.cos(a) * q * R + c * k + Math.sin(t * .11 + i) * 1.4, py = y + Math.sin(a) * q * R * .62 + s * k * .7 + Math.cos(t * .13 + i * 2) * 1; g.fillStyle = e.flash > 0 ? '#fff0e0' : i % 9 === 0 ? '#e07a3a' : i % 3 ? '#7e3416' : '#b0562a'; g.fillRect(meio(px), meio(py), i % 9 === 0 ? 2 : 1.5, 1); } g.globalAlpha = 1;
}
IA.correicao = (e, d) => {
  if (e.queimaT > 0 || e.venenoT > 0) e.hp -= .10; if (P.tochaT > 0 && d < 74) { e.hp -= .32; if (J.t % 12 === 0) part(e.x + rnd(-e.r, e.r), e.y + rnd(-14, 14), { z: 2, vz: .5, g: 0, cor: '#ff9a40', v: 24, brilha: 1 }); if (!e.dicaT) { e.dicaT = 1; texto(e.x, e.y - 20, 'Recuam do fogo', '#ffc070'); } } if (e.hp <= 0 && !e.morto) { morreuDe(e, { tipo: 'fogo' }); return; }
  e.an = 'anda'; e.semCorpo = 1; const fogo = P.tochaT > 0 && d < 84; if (!e.dv2 || --e.dv2 <= 0) { e.dv2 = irnd(140, 260); e.rumoF = dist(e.x, e.y, e.cx, e.cy) > 150 ? Math.atan2(e.cy - e.y, e.cx - e.x) : rnd(TAU); }
  const alvo = e.viu && d < 170 ? e.aP + (fogo ? PI : 0) : e.rumoF; e.ang += clamp(difAng(alvo, e.ang), -.05, .05); const v = fogo ? .9 : e.viu ? .72 : .38, x = e.x + Math.cos(e.ang) * v, y = e.y + Math.sin(e.ang) * v * .8; if (!M.agua(x, y)) { e.x = clamp(x, 60, MAPA.W - 60); e.y = clamp(y, 60, MAPA.H - 60); } else e.dv2 = 0;
  if (d < e.r + 4 && P.est !== 'morta' && P.est !== 'esquiva' && !fogo && P.est !== 'salta') { if (J.t % 24 === 0) { drenar(e.dano * (1 + S.nivel * .03)); faiscas(P.x, P.y, 6, 4, ['#6a2812', '#3a140a'], 1.2); Som.fx('folha', .4); } P.efeitos.lento = Math.max(P.efeitos.lento || 0, 12); if (!S.flags.dicaCor) { S.flags.dicaCor = 1; UI.dica('Correição! Lâmina não resolve. Acenda uma tocha, use flecha de fogo ou jogue um frasco.'); } }
  for (const c of J.caido) if (dist(c.x, c.y, e.x, e.y) < e.r) c.t += 14; for (const b of J.bichos) if (b !== e && !b.morto && !b.agua && !b.mestre && !b.B.voa && b.tipo !== 'correicao' && dist(b.x, b.y, e.x, e.y) < e.r && J.t % 40 === 0 && !b.B.foge) { b.hp -= 4; b.dorT = J.t; morreuDe(b, {}); } else if (b.B.foge && !b.viu && !b.morto && dist(b.x, b.y, e.x, e.y) < e.r + 40) b.notar(1);
};
BICHOS.correicao.caiu = e => { for (let i = 0; i < 40; i++) part(e.x + rnd(-e.r, e.r), e.y + rnd(-18, 18), { vx: rnd(-1.6, 1.6), vy: rnd(-1.1, 1.1), g: 0, cor: escolha(['#3a140a', '#6a2812']), v: irnd(40, 80) }); if (chance(.5)) ganhar('mel', 1); };

/* ------------------------ Corpo-seco: cai, e levanta se você não queimar ------------------------ */
function queimarSeco(e) { if (e.morto) return; e.caido = 0; e.queimou = 1; e.hp = 0; Som.fx('fogo', 1.3); Som.fx('urro', .5); luz(e.x, e.y - 10, 160, '#ff9a40', 1); for (let i = 0; i < 44; i++) part(e.x + rnd(-22, 22), e.y + rnd(-6, 6), { z: rnd(0, 12), vz: rnd(.6, 2.2), g: -.01, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), v: irnd(30, 70), brilha: 1 }); texto(e.x, e.y - 40, 'Queimou', '#ffb060', 2); S.moedas += 8 + S.nivel; UI.sujo = 1; e.semCorpo = 1; const s = e.B.saque; for (const [i, a, b, p] of s) if (chance(p)) ganhar(i, irnd(a, b)); e.aoCair = null; e.morrer(); S.mortos.secoQ = (S.mortos.secoQ || 0) + 1; UI.sujo = 1; }
function deitado(e) { e.an = 'morre'; e.q = Math.min(2, (e.t / 8 | 0)); if (P.tochaT > 0 && dist(e.x, e.y, P.x, P.y) < 34) { queimarSeco(e); return; } if (e.t > 210) { e.treme = 1; e.q = Math.max(0, 2 - ((e.t - 236) / 8 | 0)); } if (e.t > 262) { e.treme = 0; e.caido = 0; e.hp = Math.round(e.max * .55); e.muda('luta'); e.cd = 20; e.viu = 400; Som.fx('rosna', 1.3); texto(e.x, e.y - 50, 'Levantou!', '#c8d870', 2); poeira(e.x, e.y, 12, 1.6); } }
IA.corposeco = (e, d) => {
  if (!e.aoCair) e.aoCair = () => { if (e.queimou) return false; if (e.fogoT > J.t - 4 || e.queimaT > 0) { queimarSeco(e); return true; } e.quedas = (e.quedas || 0) + 1; if (e.quedas > 3) return false; e.caido = 1; e.hp = 1; e.aviso = e.treme = 0; e.tonto = 0; e.muda('caiu'); Som.fx('madeira', 1.3); poeira(e.x, e.y, 10, 1.4); if (!S.flags.dicaSeco) { S.flags.dicaSeco = 1; UI.dica('Ele vai levantar! Chegue perto com uma tocha acesa, ou queime o corpo com 2 galhos.'); } return true; };
  if (!ehNoite() && !e.viu) { e.alfa -= .02; if (e.alfa <= 0) { e.morto = 1; e.sumiu = 1; } return; } if (e.est === 'vaga') { e.vagar(.32); if (J.t % 240 === (e.cx | 0) % 240 && d < 260) Som.fx('rosna', .4); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; }
  if (P.tochaT > 0 && d < 60 && e.est === 'luta' && !e.quedas) { e.anda(e.aP + PI * .8, e.vel * .8); return; }
  switch (e.est) {
    case 'luta': if (e.cd <= 0 && d < 44) { e.muda('p_unha'); return; } if (e.cd <= 0 && d < 130 && d > 70 && chance(.02)) { e.muda('p_corre'); return; } segue(e, d, e.vel, 28); return;
    case 'p_unha': e.ang = e.aP; e.an = 'a'; e.q = 0; e.aviso = 1; if (e.t > 24) { e.aviso = 0; e.muda('unha'); Som.fx('corte', .8); } return;
    case 'unha': e.an = 'a'; e.q = Math.min(4, 1 + (e.t / 5 | 0)); if (e.t < 7) mover(e, Math.cos(e.ang) * 2.6, Math.sin(e.ang) * 2.3); if (e.t === 6) { if (e.bater(38, 1.9)) { P.fol = Math.max(0, P.fol - 34); texto(P.x, P.y - 60, 'Secou seu fôlego', '#c8c090'); } } if (e.t > 30) { e.cd = irnd(40, 70); e.muda('luta'); } return;
    case 'p_corre': e.ang = e.aP; e.an = 'a'; e.q = 0; e.treme = 1; e.aviso = 1; if (e.t === 2) Som.fx('urro', .5); if (e.t > 26) { e.treme = e.aviso = 0; e.bt = 0; e.muda('corre'); } return;
    case 'corre': e.anda(e.ang, 3.1, 0); e.af += .2; if (!e.bt && d < 20) { e.bt = 1; P.recebe(e.dano * 1.1, e, { empurra: 5 }); } if (e.t > 34) { e.cd = 50; e.muda('luta'); } return;
    default: e.muda('luta');
  }
};

/* ------------------------ Cumacanga: cabeça de fogo que atravessa ------------------------ */
IA.cumacanga = (e, d) => {
  if (!e.aoAt) { e.aoAt = 1; const at = e.atordoar.bind(e); e.atordoar = n => { at(Math.max(n, 130)); e.z = 0; Som.fx('golpe'); poeira(e.x, e.y, 10, 1.4); texto(e.x, e.y - 40, 'Caiu!', '#ffe08a', 2); }; }
  const vz = 6 + Math.sin(J.t * .07 + e.cx) * 3; luz(e.x, e.y - 34 - vz, 150, '#ff8a30', 1); if (J.t % 3 === 0) part(e.x + rnd(-6, 6), e.y, { z: 40 + vz, vz: rnd(.4, 1), vx: -Math.cos(e.ang) * .6, g: -.01, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), v: 26, brilha: 1 });
  if (!ehNoite() && !e.viu) { e.alfa -= .02; if (e.alfa <= 0) { e.morto = 1; e.sumiu = 1; } return; } const q = () => { e.an = 'anda'; e.q = Math.floor(J.t / 6) % 6; }; e.z = lerp(e.z || 0, vz, .1);
  if (e.est === 'vaga') { e.vagar(.8); q(); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; }
  switch (e.est) {
    case 'luta': if (d < 90) e.anda(e.aP + PI, e.vel, 0); else if (d > 150) e.anda(e.aP, e.vel, 0); else e.anda(e.aP + e.lado * 1.55, e.vel, 0); e.ang = e.aP; q(); if (e.cd <= 0 && d < 190) { e.voos = e.hp < e.max * .5 ? 3 : 2; e.muda('p_voo'); } return;
    case 'p_voo': e.ang = e.aP; q(); e.aviso = e.treme = 1; if (e.t === 2) Som.fx('silvo', 1.2); if (e.t > (e.voo2 ? 20 : 34)) { e.aviso = e.treme = 0; e.bt = 0; e.muda('voo'); Som.fx('fogo'); } return;
    case 'voo': { q(); const x = e.x + Math.cos(e.ang) * 6.6, y = e.y + Math.sin(e.ang) * 5.9; e.x = clamp(x, 30, MAPA.W - 30); e.y = clamp(y, 50, MAPA.H - 20); e.z = 4; if (e.t % 5 === 0) { const X = e.x, Y = e.y; area(X, Y, 11, 46, () => { if (dist(P.x, P.y, X, Y) < 13) P.recebe(e.dano * .4, e, { x: X, y: Y, semAparar: 1, empurra: 1 }); }, '#ff7a20'); } if (!e.bt && d < 19) { e.bt = 1; P.recebe(e.dano, e, { empurra: 3 }); if (e.tonto > 0) return; } if (e.t > 34) { e.voos--; if (e.voos > 0) { e.voo2 = 1; e.muda('p_voo'); } else { e.voo2 = 0; e.cd = irnd(70, 110); e.lado *= -1; e.muda('luta'); } } return; }
    default: e.muda('luta');
  }
};

/* ------------------------ Capelobo: só a barriga sente ------------------------ */
IA.capelobo = (e, d) => {
  if (e.est === 'vaga') { e.vagar(.4); if (d < 260 && J.t % 300 === (e.cx | 0) % 300) Som.fx('urro', .35); return; } if (d > 520 || P.est === 'morta') { e.viu = 0; e.hp = e.max; e.muda('vaga'); if (J.chefe === e) J.chefe = null; return; }
  if (d < 340) J.chefe = e; e.firme = 1; e.viu = 400; const f2 = e.hp < e.max * .5; if (!S.flags.dicaCapelobo) { S.flags.dicaCapelobo = 1; UI.dica('O pelo do Capelobo é duro. Espere ele abrir os braços e bata na barriga.'); } if (f2 && !e.furioso) { e.furioso = 1; e.vel *= 1.25; e.muda('p_pisa'); Som.fx('urro', 1.2); return; }
  const pausa = (a, b) => { e.cd = irnd(a, b); e.muda('luta'); };
  switch (e.est) {
    case 'luta': if (e.cd <= 0) { const r = Math.random(); if (d > 90 && d < 190 && r < .6) e.muda('p_lingua'); else if (d < 80) e.muda(r < .5 ? 'abre' : r < .8 ? 'p_pisa' : 'p_lingua'); else if (d < 130 && r < .5) e.muda('abre'); else { segue(e, d, e.vel, 44); return; } return; } segue(e, d, e.vel, 48); if (e.an === 'para') e.q = Math.floor(J.t / 18) % 3; if (e.an === 'anda' && e.q % 4 === 0 && e.uq !== e.q) Som.fx('tremor', .16); e.uq = e.q; return;
    case 'p_lingua': if (e.t < 24) e.ang = e.aP; e.an = 'lingua'; e.q = 0; e.aviso = 1; if (e.t > (f2 ? 26 : 34)) { e.aviso = 0; e.bt = 0; e.muda('lingua'); Som.fx('esquiva', 1.3); } return;
    case 'lingua': { e.an = 'lingua'; e.q = e.t < 16 ? 1 : 2; const L = 168; if (e.t === 1) J.fx.push({ t: 0, d: 18, cima(g, q, X, Y) { const k = Math.sin(Math.min(1, q.t / 16) * PI), x = e.x - X + Math.cos(e.ang) * 46, y = e.y - Y - 38 + Math.sin(e.ang) * 28; g.strokeStyle = '#a02038'; g.lineWidth = 4.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); const n = 8; for (let i = 1; i <= n; i++) { const r = L * k * i / n; g.lineTo(x + Math.cos(e.ang) * r - Math.sin(e.ang) * Math.sin(i * 1.4 + q.t) * 3, y + Math.sin(e.ang) * r * .9 + i * 2.6); } g.stroke(); g.strokeStyle = '#ff8494'; g.lineWidth = 1.8; g.stroke(); g.lineCap = 'butt'; } }); if (!e.bt && e.t > 4 && e.t < 13) { const a = Math.abs(difAng(e.aP, e.ang)); if (d < L + 24 && Math.sin(Math.min(a, 1.5)) * d < 15 && a < 1) { e.bt = 1; if (P.recebe(e.dano * .8, e, { empurra: 0 }) && P.est !== 'morta') { P.kx = Math.cos(e.aP + PI) * 13; P.ky = Math.sin(e.aP + PI) * 11; texto(P.x, P.y - 56, 'Puxado!', '#ff9aa8'); e.puxou = 1; } } } if (e.t > 30) { if (e.puxou) { e.puxou = 0; e.muda('abre'); } else pausa(f2 ? 24 : 40, f2 ? 50 : 80); } return; }
    // abre os braços para o abraço: é a hora de bater
    case 'abre': e.ang = e.aP; e.an = 'abre'; e.q = e.t < 9 ? 0 : 1 + (e.t / 9 | 0) % 2; if (e.t === 1) { e.hpA = e.hp; Som.fx('rosna', 1.2); } if (e.hpA - e.hp > e.max * .085) { Som.fx('urro', .7); texto(e.x, e.y - 74, 'Perdeu o ar!', '#ffe08a', 2); tremer(4); e.atordoar(110); return; } e.aviso = e.t > (f2 ? 40 : 52); if (e.t > (f2 ? 54 : 68)) { e.aviso = 0; e.bt = 0; e.muda('fecha'); Som.fx('pesado', 1.4); } return;
    case 'fecha': e.an = 'fecha'; e.q = e.t < 9 ? 0 : 1; if (e.t < 13) mover(e, Math.cos(e.ang) * 5.2, Math.sin(e.ang) * 4.6); if (!e.bt && e.t < 14 && d < 34) { e.bt = 1; if (P.recebe(e.dano * 1.6, e, { empurra: 8, semAparar: 1 })) tremer(7); } if (e.t > 42) pausa(f2 ? 24 : 40, f2 ? 50 : 76); return;
    case 'p_pisa': e.an = 'pisa'; e.q = e.t < 16 ? 0 : 1; e.aviso = 1; if (e.t > (f2 ? 30 : 40)) { e.aviso = 0; e.muda('pisa'); } return;
    case 'pisa': e.an = 'pisa'; e.q = 2; if (e.t === 3) { Som.fx('tremor', 1.2); tremer(7); poeira(e.x, e.y, 24, 3); onda(e.x, e.y, 96); if (d < 78) P.recebe(e.dano * 1.1, e, { empurra: 8, semAparar: 1 }); const n = f2 ? 5 : 3; for (let i = 0; i < n; i++) for (let j = 1; j < 5; j++) { const a = e.aP + (i - (n - 1) / 2) * .5, x = e.x + Math.cos(a) * (50 + j * 28), y = e.y + Math.sin(a) * (44 + j * 24); area(x, y, 15, 10 + j * 7, () => { poeira(x, y, 6, 1.6); Som.fx('pedra', .5); if (dist(P.x, P.y, x, y) < 17) P.recebe(e.dano * .7, e, { x, y, semAparar: 1, empurra: 3 }); }, '#c8a070'); } } if (e.t > 38) pausa(30, 60); return;
    default: e.muda('luta');
  }
};
BICHOS.capelobo.aoFerir = (e, a) => { if (e.B.defesa(e) < 1 && a.direto === undefined && !(e.duroT > J.t)) { e.duroT = J.t + 70; texto(e.x, e.y - 80, 'Pelo duro', '#c8c0b8'); Som.fx('guarda', .5); } };
BICHOS.capelobo.caiu = e => { J.chefe = null; S.moedas += 60; UI.titulo('Capelobo', 'Caiu de costas, com a barriga para cima'); };

/* ------------------------ Amuletos dos favores ------------------------ */
Object.assign(ROUPAS, {
  a_brasa: { nome: 'Brasa da Cumacanga', slot: 'amuleto', d: 'Um em cada cinco golpes põe fogo no inimigo.' },
  a_lingua: { nome: 'Língua do Capelobo', slot: 'amuleto', d: '4% do dano que você causa volta como vida.' },
  a_sucuri: { nome: 'Couro de sucuri', slot: 'amuleto', def: 6, d: 'Ninguém te agarra, laça ou prende em armadilha.' },
  a_seco: { nome: 'Osso do Corpo-seco', slot: 'amuleto', d: 'Uma vez por dia, em vez de cair, você volta com um terço da vida.' }
});
function amuletoFere(e, d) { if (usaAm('a_brasa') && chance(.2)) { e.queimaT = 200; e.queimaD = danoArma() * .13 * J.C.inst; if (e.tipo === 'corposeco') e.fogoT = J.t; } if (usaAm('a_lingua') && P.hp < P.max) { P.hp = Math.min(P.max, P.hp + d * .04); UI.sujo = 1; } }
{ const m = Jogador.prototype.morrer; Jogador.prototype.morrer = function () { if (usaAm('a_seco') && S.ossoDia !== S.dia) { S.ossoDia = S.dia; this.hp = Math.round(this.max / 3); this.inv = 130; Som.fx('raiz'); Som.fx('nivel'); onda(this.x, this.y, 80, '#e8e0c0'); texto(this.x, this.y - 60, 'O osso segurou você', '#f0e8c8', 2); UI.sujo = 1; return; } return m.call(this); }; }

/* ------------------------ Bichos mais fortes depois da história ------------------------ */
/* com a febre curada, os bichos comuns acompanham o seu nível, e um em cada cinco pontos vira morada de um bicho ancião */
const ANCIAO = { queixada: ['Queixada anciã', '#a03020'], cobra: ['Surucucu velha', '#e08a20'], aranha: ['Mãe das caranguejeiras', '#7a3aa8'], toco: ['Tocosseco antigo', '#3a8a5a'], jacare: ['Jacaré de papo-amarelo', '#d8c020'], macaco: ['Chefe do bando', '#d8d0c0'] };
function forcaDoNivel(e) { if (S.etapa < 9 && !e.bando) return; const n = S.nivel - (e.bando ? 5 : 6); if (n <= 0 || e.B.mestre && e.tipo !== 'capelobo') return; e.hp = e.max = Math.round(e.max * (1 + n * .075)); e.dano *= 1 + n * .035; }
function reforcar(e, i) {
  if (e.tipo === 'cacador') bando(e); if (['cacador', 'sucuri', 'corposeco', 'cumacanga', 'capelobo', 'correicao'].includes(e.tipo) || S.etapa >= 9 && !e.B.foge) forcaDoNivel(e);
  if (S.etapa < 9 || !ANCIAO[e.tipo] || e.pacifico && !S.flags.amigoMata || (i * 7 + S.dia * 3) % 5) return; e.elite = 1; e.pacifico = 0; e.esc = 1.26; e.tinta = ANCIAO[e.tipo][1]; e.hp = e.max = Math.round(e.max * 2.7); e.dano *= 1.35; e.r *= 1.15; e.alt *= 1.26; e.peso *= 2; e.nomeE = ANCIAO[e.tipo][0]; e.espT = J.t + 200;
}
const Elite = {
  tick(e, d) {
    if (J.t % 9 === 0) part(e.x + rnd(-e.r, e.r), e.y, { z: rnd(0, e.alt * .7), vz: rnd(.2, .6), g: 0, cor: e.tinta, r: 2, v: 30, brilha: 1 }); if (e.viu && d < 260 && !e.disse) { e.disse = 1; texto(e.x, e.y - e.alt - 18, e.nomeE, '#ffd070', 2); Som.fx('urro', .5); }
    if (e.est === 'especial') { this[e.tipo](e, d); return true; } if (e.viu && e.est === 'luta' && !e.agua && d < 190 && J.t > e.espT && P.est !== 'morta') { e.muda('especial'); e.aviso = 1; return true; } return false;
  },
  fim(e) { e.aviso = e.treme = 0; e.espT = J.t + irnd(260, 380); e.cd = 40; e.muda('luta'); },
  pose(e, a, q) { e.an = e.folha()[e.tipo][a] ? a : 'para'; e.q = q; },
  // bate as patas no chão: a onda empurra
  queixada(e, d) { this.pose(e, 'bote', 0); e.ang = e.aP; e.treme = 1; if (e.t % 8 === 0) poeira(e.x, e.y, 4, 1.5); if (e.t === 36) { Som.fx('tremor'); Som.fx('ronco'); tremer(5); onda(e.x, e.y, 104); poeira(e.x, e.y, 22, 3); if (d < 82) P.recebe(e.dano, e, { empurra: 9, semAparar: 1 }); } if (e.t > 50) this.fim(e); },
  // cospe veneno em três poças
  cobra(e, d) { this.pose(e, 'bote', 0); e.ang = e.aP; if (e.t === 26) { Som.fx('silvo', 1.3); for (let i = 0; i < 3; i++) { const x = P.x + (i ? rnd(-46, 46) : 0), y = P.y + (i ? rnd(-36, 36) : 0); area(x, y, 21, 34 + i * 9, () => { faiscas(x, y, 3, 12, ['#8ad050', '#c8f080'], 2); Som.fx('agua', .5); if (dist(P.x, P.y, x, y) < 24) P.recebe(e.dano * .7, e, { x, y, semAparar: 1, veneno: 1, empurra: 1 }); }, '#7ac040'); } } if (e.t > 48) this.fim(e); },
  // chama os filhotes
  aranha(e, d) { this.pose(e, 'bote', 0); e.treme = 1; if (e.t === 30) { Som.fx('folha'); for (let i = 0; i < 3; i++) { const a = rnd(TAU), b = new Bicho('aranha', e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 20, { viu: 600, est: 'luta', cd: 30 }); b.esc = .6; b.hp = b.max = Math.round(b.max * .3); b.dano *= .5; b.semXP = b.semCorpo = 1; desentalar(b, 5); J.bichos.push(b); poeira(b.x, b.y, 6); } } if (e.t > 44) { e.espT = J.t + 700; e.aviso = e.treme = 0; e.muda('luta'); e.cd = 40; } },
  // raízes em volta
  toco(e, d) { this.pose(e, 'bate', e.t < 20 ? 0 : 3); if (e.t === 22) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = i % 2 ? 34 : 58; raizes(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * .85, e.dano * .75, e, 30 + (i % 3) * 10); } if (e.t > 66) this.fim(e); },
  // gira o rabo duas vezes
  jacare(e, d) { this.pose(e, 'rabo', Math.min(2, (e.t % 26) / 9 | 0)); e.ang += .24; if (e.t === 24 || e.t === 48) { Som.fx('pesado'); onda(e.x, e.y, 78); poeira(e.x, e.y, 12, 2.4); if (d < 68) P.recebe(e.dano, e, { empurra: 8 }); } if (e.t > 60) this.fim(e); },
  // chuva de coco
  macaco(e, d) { this.pose(e, 'bote', 1); e.ang = e.aP; if (e.t % 10 === 5 && e.t < 56) pedraCai(P.x + P.vx * 20 + rnd(-24, 24), P.y + P.vy * 20 + rnd(-18, 18), e, 30); if (e.t > 62) this.fim(e); },
  caiu(e) { const m = 14 + S.nivel * 2; S.moedas += m; Som.fx('moeda'); UI.aviso(`${e.nomeE}: ${m} moedas`, '#ffd070'); for (const [i, a, b] of e.B.saque || []) ganhar(i, b, 1); if (chance(.35)) ganhar(escolha(['ferro', 'presa', 'mel', 'lume']), 2); }
};
