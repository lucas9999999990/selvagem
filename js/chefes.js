'use strict';
/* ============================================================
   CHEFES: o Saci e o Mapinguari da oficina nova. as folhas (chefes_dados.js), o desenho de cada movimento,
   o vento preto do Saci, a luta do Mapinguari com a boca da barriga e o desafio na grota
   ============================================================ */
for (const n in CHEFES) { emMedida(CHEFES[n]); ARTE.bichos[n] = CHEFES[n]; }
Object.assign(FOLHA_DE, { saci: 'b_c_saci', mapa: 'b_c_mapa', mapaV: 'b_c_mapaV' });
/* o Mapinguari é grande: vem em três folhas, com um ponto e meio de desenho por ponto do mapa */
const MP_K = DEN / 1.5, MP_FL = { para: 'b_c_mapa', anda: 'b_c_mapa', garra: 'b_c_mapa', soco: 'b_c_mapa2', urro: 'b_c_mapa2', fome: 'b_c_mapa2', corre: 'b_c_mapa3', tonto: 'b_c_mapa3', rende: 'b_c_mapa3', morto: 'b_c_mapa3' };
ARTE.ui.p_saci = [0, 0, 72, 72, 0, 0]; ARTE.ui.p_mapa = [73, 0, 72, 72, 0, 0]; ARTE.ui.p_saci.fl = ARTE.ui.p_mapa.fl = 'chefesc';
const quadroC = (l, q) => l[((Math.floor(q) % l.length) + l.length) % l.length];

/* ------------------------ Saci ------------------------ */
Object.assign(BICHOS.saci, { r: 10, alt: 88, des: (e, g, x, y) => desSaciN(e, g, x, y) });
const VENTO_P = ['#121113', '#3c3a44', '#0a090b', '#716d7a'];
/* o redemoinho preto da imagem: fitas escuras girando, folhas secas e brasas. tras = 1 desenha a metade de trás */
function folhaVentoP() {
  const E = 1.5; return Forno.pega('ventoP', VEN_N * VEN_L * 2 * E, 2 * (VEN_A + 14) * E, g => { g.lineCap = 'round'; for (let n = 0; n < VEN_N; n++) for (const tras of [1, 0]) { const u = n / VEN_N * TAU, eixo = i => Math.sin(u - i * .3) * i * .36, raio = i => 5 + i * 1.32 + Math.sin(u * 2 + i) * .7; g.setTransform(E, 0, 0, E, (n * 2 + 1) * VEN_L * E, (VEN_A + (tras ? 0 : VEN_A + 14)) * E);
    if (tras) { g.globalAlpha = .4; g.fillStyle = '#0c0b0c'; g.beginPath(); g.ellipse(0, 0, 22, 9, 0, 0, TAU); g.fill(); g.globalAlpha = .20; g.fillStyle = '#121014'; g.beginPath(); for (let i = 0; i < 22; i++) g.lineTo(eixo(i) - raio(i), -i * 3.5); for (let i = 21; i >= 0; i--) g.lineTo(eixo(i) + raio(i), -i * 3.5); g.fill(); }
    for (let i = 0; i < 22; i++) for (let j = 0; j < 3; j++) { const a = (u * 3 + i * .74 + j * TAU / 3) % TAU; if ((Math.sin(a + .75) > 0) === !!tras) continue; const r = raio(i); g.globalAlpha = (tras ? .5 : .82) * (1 - i / 44); g.strokeStyle = VENTO_P[(i * 3 + j) % 4]; g.lineWidth = 3.1 - j * .85; g.beginPath(); g.ellipse(eixo(i), -i * 3.5, r, r * .42, 0, a, a + 1.5); g.stroke(); } } });
}
desVento = function (g, x, y, t, k = 1, tras = 0) {
  if (k < .03) return; const f = folhaVentoP(), n = ((Math.floor(t / 2) % VEN_N) + VEN_N) % VEN_N, w = VEN_L * 3, h = (VEN_A + 14) * 1.5, l = g.imageSmoothingEnabled, a0 = g.globalAlpha; g.imageSmoothingEnabled = true; g.globalAlpha = a0; g.drawImage(f, n * w, tras ? 0 : h, w, h, x - VEN_L * k, y - VEN_A * k, w / 1.5 * k, h / 1.5 * k); g.imageSmoothingEnabled = l;
  for (let i = 0; i < 12; i++) { const a = t * .28 + i * 2.1, u = (t * .012 + i * .117) % 1; if ((Math.sin(a) > 0) === !!tras) continue; const r = (8 + u * 26) * k; g.globalAlpha = Math.min(1, (1 - u) * 4) * a0; g.fillStyle = i % 2 ? ['#ff8a30', '#ffc050'][i % 4 >> 1] : ['#87652a', '#5f6a2c', '#6e3f1c'][i % 3]; ponto(g, x + Math.cos(a) * r, y - u * 74 * k + Math.sin(a) * r * .4, (i % 2 ? 1.9 : 3.4) * k + .6); } g.globalAlpha = a0;
};
/* que movimento e que quadro mostrar em cada momento da luta */
function movSaci(e) {
  const t = e.t, J5 = J.t / 5; switch (e.est) {
    case 'chega': return t < 62 ? ['gira', J5] : ['ri', J5];
    case 'gira': case 'trio': case 'p_gira': case 'crias': return ['gira', J5];
    case 'ri': return ['ri', J5];
    case 'p_voa': return ['pe', t < 9 ? 0 : 1];
    case 'voa': return ['pe', t < 5 ? 2 : t < 19 ? 3 : t < 34 ? 4 : 0];
    case 'po': { const u = t < 28 ? t : t - 22; return ['joga', u < 6 ? 0 : u < 11 ? 1 : u < 17 ? 2 : u < 22 ? 3 : u < 28 ? 4 : 5]; }
    case 'rouba': if (t < 26) return ['pe', t < 14 ? 0 : 1]; break;
    case 'tonto': return ['tonto', J.t / 8];
    case 'vencido': return ['senta', J.t / 14];
  }
  return e.an === 'anda' ? ['anda', (e.af * .63 / PI % 1) * 10] : ['para', J.t / 8];
}
const SACI_CAC = d => { const a = d * PI / 4, c = Math.cos(a), s = Math.sin(a); return [(8 * c - 16 * s) * 1.35, (8 * s + 16 * c) * .87]; };   // onde fica a boca do cachimbo, olhando para cada lado
function desSaciN(e, g, x, y) {
  const im = imgDe(e), v = e.vento || 0, [a, q] = movSaci(e), roda = v > .5 && (e.est === 'gira' || e.est === 'trio' || e.est === 'chega'), d = dir8(roda ? J.t * .55 : e.ang), no = { vencido: 1, tonto: 1, voa: 1, p_voa: 1 }[e.est] ? 0 : .3, k = Math.max(v, no * e.alfa);
  const larg = k < .45 ? 1.55 : 1, gira = tr => { if (k <= .05) return; if (larg === 1) return desVento(g, x, y, J.t, k, tr); g.save(); g.translate(x, y); g.scale(larg, 1); desVento(g, 0, 0, J.t, k, tr); g.restore(); }; gira(1); if (!im) return; const s = quadroC(ARTE.bichos.saci[a][d], q), X = meio(x + (e.treme ? rnd(-1, 1) : 0)), Y = meio(y - (e.z || 0)); g.globalAlpha = e.alfa; des(g, im, s, X, Y); if (e.flash > 0) desCor(g, im, s, X, Y, '#fff6e8', .8); else if (e.aviso) desCor(g, im, s, X, Y, '#ffd040', .16 + Math.sin(J.t * .5) * .12); g.globalAlpha = 1; gira(0);
  if (e.est === 'vencido') { const s = ARTE.ui.i_c_gorro, t = Math.min(1, e.t / 26), im = Img[s.fl || 'icones']; if (im) { g.save(); g.translate(x + 40 * t, y + 9 - Math.sin(t * PI) * 60 - (1 - t) * 60); g.rotate(t * 7.2); pintar(g, im, s, -13, -13, 26, 26); g.restore(); } }   // o gorro que voou
  if (e.saco) { const s = ARTE.ui['i_' + (e.saco.i || 'peneira')]; if (e.saco.i && s) pintar(g, Img[s.fl || 'icones'], s, x - 8, y - 108 + Math.sin(J.t * .1) * 2, 16, 16); else { g.fillStyle = '#f0c040'; ponto(g, x, y - 102 + Math.sin(J.t * .1) * 2, 5); } }
}
{ const i0 = IA.saci; IA.saci = function (e, d) {
  i0(e, d); if (e.sumiu) return; const roda = (e.vento || 0) > .5;
  // brasa do cachimbo, olhos acesos e a faísca do estalo dos dedos
  if (!roda && e.est !== 'voa') { const [cx, cy] = SACI_CAC(dir8(e.ang)), sent = e.caido ? 40 : 0; if (J.t % 7 === 0) part(e.x + cx + rnd(-1, 1), e.y + cy, { z: 56 - sent + (e.z || 0), vx: rnd(-.12, .2), vz: rnd(.35, .6), g: -.002, cor: escolha(['#8c8a90', '#a8a6ac', '#6c6a70']), r: 2, v: 44 }); luz(e.x + cx, e.y + cy - 54 + sent, 46, '#ff7a30', .7); if (e.an === 'para' && J.t % 64 < 6) part(e.x + Math.cos(e.ang + 1.9) * 20, e.y, { z: 66, vx: rnd(-.9, .9), vz: rnd(-.2, 1), g: .05, cor: escolha(['#ffb040', '#ffe080']), v: 14, brilha: 1 }); }
  if (Math.sin(e.ang) > -.3) luz(e.x, e.y - 66, 34, '#ffc040', .8);
}; }

/* ------------------------ Mapinguari ------------------------ */
Object.assign(BICHOS.mapa, { r: 27, des: (e, g, x, y) => desMapa(e, g, x, y), defesa: e => e.est === 'fome' ? 1.6 : 1 });
function movMapa(e) {
  const t = e.t; if (e.caido) return ['rende', J.t / 15]; if (e.tonto > 0) return ['tonto', J.t / 11]; switch (e.est) {
    case 'p_garra': return ['garra', t < 11 ? 0 : 1];
    case 'garra': return ['garra', t < 3 ? 2 : t < 7 ? 3 : t < 17 ? 4 : t < 27 ? 5 : 6];
    case 'p_soco': return ['soco', t < 12 ? 0 : t < 22 ? 1 : 2];
    case 'soco': return ['soco', t < 4 ? 3 : t < 30 ? 4 : 5];
    case 'p_urro': return ['soco', 0];
    case 'urro': return ['urro', J.t / 4];
    case 'p_fome': return ['fome', J.t / 8 % 2];
    case 'fome': return ['fome', J.t / 5 % 4];
    case 'morde': return ['fome', t < 5 ? 4 : 5];
    case 'p_corre': return ['corre', J.t / 9 % 2];
    case 'corre': return ['corre', e.af];
  }
  return e.an === 'anda' ? ['anda', e.af] : ['para', J.t / 13];
}
function desMapa(e, g, x, y) {
  const [a, q] = movMapa(e), im = folha(MP_FL[a]) || folha(MP_FL.para); if (!im) return; const s = quadroC(ARTE.bichos.mapa[folha(MP_FL[a]) ? a : 'para'][dir8(e.ang)], q), X = meio(x + (e.treme ? rnd(-1, 1) : 0)), Y = meio(y - (e.z || 0)), k = MP_K;
  g.globalAlpha = e.alfa; pintar(g, im, s, X - s[4] * k, Y - s[5] * k, s[2] * k, s[3] * k); if (e.flash > 0) desCor(g, im, s, X, Y, '#fff0d8', .5 * Math.min(1, e.flash / 5), k); else if (e.est === 'fome') desCor(g, im, s, X, Y, '#ff5a50', .08 + Math.sin(J.t * .3) * .06, k); else if (e.aviso) desCor(g, im, s, X, Y, '#ff8a4a', .22 + Math.sin(J.t * .5) * .14, k); g.globalAlpha = 1;
}
/* o corpo e o amigo verde também usam o desenho novo */
{ const c0 = Corpo.prototype.des; Corpo.prototype.des = function (g, x, y) { const e = this.e; if (e.tipo !== 'mapa') return c0.call(this, g, x, y); const im = folha(MP_FL.morto), s = ARTE.bichos.mapa.morto[dir8(e.ang)][0], r = 5400 - this.t; if (!im) return; g.globalAlpha = Math.min(1, r / 60); pintar(g, im, s, meio(x) - s[4] * MP_K, meio(y) - s[5] * MP_K, s[2] * MP_K, s[3] * MP_K); g.globalAlpha = 1; };
  const m0 = Morador.prototype.des; Morador.prototype.des = function (g, x, y) { if (!this.verde) return m0.call(this, g, x, y); const s = quadroC(ARTE.bichos.mapaV.para[dir8(this.ang)], J.t / 20), im = folha(FOLHA_DE.mapaV); if (im) pintar(g, im, s, meio(x) - s[4] * MP_K, meio(y) - s[5] * MP_K, s[2] * MP_K, s[3] * MP_K); if (this.marca) desMarca(g, meio(x), meio(y) - 114 + Math.sin(J.t * .09) * 2, this.marca); }; }
function desMarca(g, x, Y, m) { g.fillStyle = 'rgba(18,16,12,.88)'; g.beginPath(); g.roundRect(x - 5.5, Y - 8, 11, 15, 3); g.moveTo(x - 2.5, Y + 6.5); g.lineTo(x, Y + 10); g.lineTo(x + 2.5, Y + 6.5); g.fill(); g.font = '15px Bahiana, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = m === '!' ? '#ffd24a' : '#b8d88a'; g.fillText(m, x, Y); g.textBaseline = 'alphabetic'; }
const baba = (e, n = 1) => { for (let i = 0; i < n; i++) part(e.x + Math.cos(e.ang) * 20 + rnd(-10, 10), e.y + Math.sin(e.ang) * 13, { z: rnd(28, 44), vx: rnd(-.2, .2), vz: 0, g: .1, cor: escolha(['#c8d8d4', '#e4f0ec']), r: 1.4, v: 30 }); };
IA.mapa = function (e, d) {
  if (e.est === 'vaga') { e.an = 'para'; if (P.est === 'morta') return; e.ang = e.aP; if (d < 230) { e.notar(); J.chefe = e; Historia.chefeAcordou(e); } return; }
  J.chefe = e; e.firme = 1; e.viu = 400; const f2 = e.hp < e.max * .55, fim = (a, b) => { e.aviso = e.treme = 0; e.cd = irnd(a, b); e.muda('luta'); }; if (f2 && !e.furioso && ['luta', 'p_garra', 'p_soco', 'p_corre'].includes(e.est)) { e.furioso = 1; e.aviso = 0; e.muda('p_urro'); UI.fala(e, 'GRRRAAAUR!'); return; }
  if (J.t % 26 === 0) baba(e);
  switch (e.est) {
    case 'luta': { e.an = 'para'; if (e.cd <= 0) { e.muda(sorteia(e, d > 150 ? [['p_corre', .46], ['p_fome', .24], ['p_urro', .18], ['p_soco', .12]] : [['p_garra', .36], ['p_soco', .3], ['p_fome', f2 ? .26 : .18], ['p_urro', f2 ? .18 : .1], ['p_corre', d > 100 ? .16 : 0]])); return; } segue(e, d, e.vel * (f2 ? 1.35 : 1), 64); const q = Math.floor(e.af) % 8; if (e.an === 'anda' && q % 4 === 0 && e.uq !== q) { Som.fx('tremor', .22); tremer(1.4); poeira(e.x, e.y, 3, 1); } e.uq = q; return; }
    // garra: puxa o braço para trás e rasga tudo que estiver na frente. com pouca vida, dá duas
    case 'p_garra': if (e.t < 16) e.ang = e.aP; e.aviso = 1; if (e.t > (f2 ? 25 : 33)) { e.aviso = 0; e.muda('garra'); Som.fx('pesado', 1.4); } return;
    case 'garra': if (e.t < 8) mover(e, Math.cos(e.ang) * 3, Math.sin(e.ang) * 2.7); if (e.t === 5) { e.bater(86, 2.2, 1, { empurra: 7 }); garrasM(e); } if (e.t > (f2 ? 27 : 38)) { if (f2 && !e.dup && d < 112) { e.dup = 1; e.muda('p_garra'); e.t = 11; return; } e.dup = 0; fim(26, 56); } return;
    // pancada no chão com os dois punhos: racha a terra e solta pedra do alto
    case 'p_soco': if (e.t < 15) { e.ang = e.aP; if (e.t === 14) { e.sx = e.x + Math.cos(e.ang) * 46; e.sy = e.y + Math.sin(e.ang) * 34; area(e.sx, e.sy, 74, f2 ? 32 : 40, () => { }, '#c8803a'); } } e.aviso = 1; if (e.t > (f2 ? 41 : 49)) { e.aviso = 0; e.muda('soco'); } return;
    case 'soco': if (e.t === 4) { const x = e.sx, y = e.sy; Som.fx('tremor', 1.4); tremer(9); parar(5); poeira(x, y, 30, 3.2); onda(x, y, 96); racha(x, y); if (dist(P.x, P.y, x, y) < 74) P.recebe(e.dano * 1.35, e, { x, y, empurra: 8 }); const n = f2 ? 7 : 4; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.5), r = rnd(80, 150); pedraCai(P.x + Math.cos(a) * r * .5 + rnd(-30, 30), P.y + Math.sin(a) * r * .5 + rnd(-24, 24), e, 30 + i * 7); } } if (e.t > 48) fim(30, 60); return;
    case 'p_urro': e.ang = e.aP; e.treme = 1; if (e.t > 26) { e.treme = 0; e.muda('urro'); Som.fx('urro'); } return;
    case 'urro': if (e.t < 42) { tremer(4); if (e.t % 8 === 0) onda(e.x, e.y - 8, 150, '#d0a080'); if (e.t % 3 === 0) baba(e, 2); if (d < 135 && e.t % 6 === 0) { P.kx += Math.cos(e.aP) * 1.5; P.ky += Math.sin(e.aP) * 1.3; } } if (e.t === 12) for (let i = 0; i < (f2 ? 8 : 5); i++) pedraCai(P.x + rnd(-90, 90), P.y + rnd(-70, 70), e, 26 + i * 10); if (e.t > 60) fim(18, 24); return;
    // a boca da barriga: abre, puxa você e morde. ali dói mais, e pancada bastante faz ele engasgar
    case 'p_fome': e.ang = e.aP; e.aviso = 1; if (e.t === 1) { Som.fx('rosna', 1.2); e.gole = 0; if (!S.flags.dicaFome) { S.flags.dicaFome = 1; UI.dica('A boca da barriga vai puxar você. Corra para longe, ou bata nela: ali dói mais e ele pode engasgar.'); } } if (e.t > (f2 ? 30 : 38)) { e.aviso = 0; e.muda('fome'); Som.fx('urro', .8); } return;
    case 'fome': {
      e.ang += clamp(difAng(e.aP, e.ang), -.035, .035); const L = 270, bx = e.x + Math.cos(e.ang) * 24, by = e.y + Math.sin(e.ang) * 16; if (e.t % 22 === 0) { Som.fx('esquiva', .8); tremer(1.5); }
      if (d < L && P.est !== 'esquiva' && P.est !== 'morta') { const v = (f2 ? 1.5 : 1.25) * (.45 + .55 * (1 - d / L)); mover(P, -Math.cos(e.aP) * v, -Math.sin(e.aP) * v * .9); }
      for (let i = 0; i < 2; i++) { const a = e.ang + rnd(-.9, .9), r = rnd(90, 210), x = bx + Math.cos(a) * r, y = by + Math.sin(a) * r * .8, n = 24; part(x, y, { z: rnd(2, 40), vx: (bx - x) / n, vy: (by - y) / n, vz: rnd(.2, .7), g: 0, at: 1, cor: escolha(['#87923a', '#a87c3d', '#d8c49a', '#677a2b']), r: escolha([1.4, 2.4]), v: n }); }
      if (e.t > 40 && d < 52 && Math.abs(difAng(e.aP, e.ang)) < 1.1 && P.inv <= 0) { e.muda('morde'); e.bt = 0; return; }
      if (e.t > (f2 ? 130 : 112)) { UI.fala(e, 'Grrf...'); e.muda('luta'); e.cd = 20; e.atordoar(80); } return;
    }
    case 'morde': if (e.t === 5 && !e.bt) { e.bt = 1; Som.fx('pesado', 1.2); tremer(6); parar(5); baba(e, 10); if (d < 74 && P.recebe(e.dano * 1.7, e, { empurra: 10 })) { const c = Math.round(e.max * .025); e.hp = Math.min(e.max, e.hp + c); texto(e.x, e.y - e.alt, `+${c}`, '#ff9a8a'); } } if (e.t > 40) fim(36, 60); return;
    // investida de quatro: se bater na pedra, fica tonto
    case 'p_corre': e.ang = e.aP; e.aviso = 1; e.treme = 1; if (e.t % 9 === 0) poeira(e.x - Math.cos(e.ang) * 20, e.y - Math.sin(e.ang) * 14, 6); if (e.t > 40) { e.aviso = e.treme = 0; e.bt = 0; e.af = 0; e.muda('corre'); Som.fx('urro', .6); } return;
    case 'corre': { e.ang += clamp(difAng(e.aP, e.ang), -.008, .008); const b = mover(e, Math.cos(e.ang) * 4.6, Math.sin(e.ang) * 4.1); e.af += .3; if (e.t % 7 === 0) { Som.fx('tremor', .35); tremer(2.5); poeira(e.x, e.y, 6, 1.6); } if (!e.bt && d < e.r + 11) { e.bt = 1; P.recebe(e.dano * 1.3, e, { empurra: 9 }); } if (b && e.t > 8) { Som.fx('tremor', 1.4); tremer(9); poeira(e.x, e.y, 24, 3); e.cd = 30; e.atordoar(130); UI.aviso('Ele bateu na pedra! Aproveite.'); return; } if (e.t > 64) fim(30, 60); return; }
    default: fim(20, 40);
  }
};
/* pancada bastante na boca aberta: engasga */
BICHOS.mapa.aoFerir = (e, a, m) => { if (e.est !== 'fome' || a.direto !== undefined) return; e.gole = (e.gole || 0) + (m > 1.4 ? 2 : 1); if (e.gole < 5) return; e.gole = 0; setTimeout(() => { if (e.morto || e.caido || e.est !== 'fome') return; e.cd = 30; e.atordoar(120); baba(e, 14); UI.aviso('Ele engasgou! Aproveite.'); }, 0); };
function garrasM(e) { const a0 = e.ang; J.fx.push({ t: 0, d: 12, x: e.x, y: e.y - 30, cima(g, q, X, Y) { const k = q.t / q.d; g.globalAlpha = (1 - k) * .85; g.strokeStyle = '#ffe8c0'; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.lineWidth = 3.6 * (1 - k); g.beginPath(); g.ellipse(q.x - X, q.y - Y, 56 + i * 10, 40 + i * 8, 0, a0 + 1 - k * .3, a0 + 1 - k * 2.4, true); g.stroke(); } g.globalAlpha = 1; } }); }
/* a terra rachada fica um pouco no chão */
function racha(x, y) {
  const R = []; for (let i = 0; i < 7; i++) { let a = i / 7 * TAU + rnd(.6), X = 0, Y = 0; const l = [[0, 0]]; for (let j = 0; j < 5; j++) { a += rnd(-.55, .55); const p = rnd(8, 15); X += Math.cos(a) * p; Y += Math.sin(a) * p * .66; l.push([X, Y]); } R.push(l); }
  J.fx.push({ t: 0, d: 260, x, y, chao(g, q, CX, CY) { g.globalAlpha = Math.min(1, (q.d - q.t) / 80) * .8; g.strokeStyle = '#1a120c'; g.lineCap = 'round'; for (const l of R) for (let j = 1; j < l.length; j++) { g.lineWidth = 3.4 - j * .55; g.beginPath(); g.moveTo(x - CX + l[j - 1][0], y - CY + l[j - 1][1]); g.lineTo(x - CX + l[j][0], y - CY + l[j][1]); g.stroke(); } g.globalAlpha = 1; } });
}

/* ------------------------ Desafio na grota: depois da história, uma vez por dia ------------------------ */
MISSOES.grota = { nome: 'Barriga que ronca', nota: () => S.flags.mapaV ? 'O Mapinguari mediu força com você e gostou. Volte à grota quando quiser outra.' : S.fim === 'soltou' ? 'O Mapinguari acordou com fome e quer medir força com você. Vá até a grota.' : 'Outro Mapinguari fez da grota a casa dele. Vá até lá.', passos: () => [['Ir à grota', !!S.flags.mapaI], [S.fim === 'soltou' ? 'Medir força com o Mapinguari' : 'Vencer o outro Mapinguari', !!S.flags.mapaV]], alvo: () => M.L.grota };
const Grota = {
  pode: () => S.etapa >= 9 && !!S.fim && S.flags.mapaDia !== S.dia && !(S.dia - S.flags.fimDia < 2),   // logo depois do fim da história ele descansa dois dias
  folhas: ['b_c_mapa', 'b_c_mapa2', 'b_c_mapa3'],
  luta() {
    // só começa com os desenhos dele abertos. na internet lenta, espera um instante
    if (!this.folhas.every(n => folha(n))) { if (this.esp) return; this.esp = 1; UI.aviso('O chão treme...'); Promise.all(this.folhas.map(n => Folhas.abre(n))).then(() => { this.esp = 0; if (J.est === 'jogo' && !J.chefe && P.est !== 'morta' && dist(P.x, P.y, ...M.L.grota) < 400) this.luta(); }, () => { this.esp = 0; }); return; }
    const [x, y] = M.L.grota, n = S.flags.mapaV || 0, soltou = S.fim === 'soltou'; S.flags.mapaI = 1; if (P.monta) Faz.desce(); J.bichos = J.bichos.filter(b => b.tipo !== 'mapa'); const e = new Bicho('mapa', x, y - 60, { viu: 9999, est: 'p_urro', cd: 60, firme: 1, desafio: 1, semCorpo: soltou ? 1 : 0 }); e.hp = e.max = Math.round((900 + S.nivel * S.nivel * 17) * (1 + Math.min(4, n) * .12)); e.dano = 10 + S.nivel * .8; e.ang = e.aP; desentalar(e, e.r); J.bichos.push(e); J.chefe = e; J.duelo = soltou ? 2 : 0; /* com o amigo é treino: quem cai não perde moeda */ J.gente = J.gente.filter(g => !g.verde); M.blocos = M.blocos.filter(b => !(b.dono && b.dono.verde)); UI.titulo('Mapinguari', soltou ? 'Quer medir força com você' : 'O novo dono da grota');
    e.aoCair = () => { if (e.caido) return true; e.hp = 1; e.caido = 1; e.aviso = e.treme = e.tonto = 0; e.muda('luta'); desentalar(e, e.r); parar(14); tremer(7); poeira(e.x, e.y, 30, 3); Som.fx('urro', .5); this.venceu(e); return true; }; return e;
  },
  acaba(e, volta) { J.duelo = 0; e.morto = 1; e.caido = 0; e.sumiu = 1; J.bichos = J.bichos.filter(b => b !== e); if (J.chefe === e) J.chefe = null; Historia.povoar(); if (volta) UI.aviso(volta, '#ffb060'); UI.sujo = 1; },
  venceu(e) {
    J.foco = e; setTimeout(() => {
      J.foco = null; if (J.est !== 'jogo' || !J.bichos.includes(e)) return; const n = S.flags.mapaV = (S.flags.mapaV || 0) + 1, f = S.flags, moe = n === 1 ? 400 : 150, pelo = n === 1 ? 3 : 1; f.mapaDia = S.dia; S.mortos.mapa = (S.mortos.mapa || 0) + 1; S.miss.grota = 'feita'; J.duelo = 0; ganharXP(BICHOS.mapa.xp * (n === 1 ? 1.5 : .8));
      const paga = () => { S.moedas += moe; ganhar('pelemapa', pelo); if (n === 1) { S.pTal++; } UI.aviso(`${moe} moedas${n === 1 ? ' e 1 ponto de habilidade' : ''}`, '#f0d890'); };
      if (S.fim === 'soltou') UI.falar([['', n === 1 ? 'O Mapinguari senta no chão e a grota inteira balança. As duas bocas respiram juntas.' : 'Ele senta devagar, com a mão na barriga. Dessa vez parece até contente.'], ['', n === 1 ? 'Ele arranca um punhado do próprio pelo, cheio de musgo, e deixa na sua frente. A barriga para de roncar.' : 'Mais um tufo de pelo, posto com cuidado na sua frente.']], () => { paga(); this.acaba(e); salvar(); });
      else { e.morto = 1; e.caido = 0; J.caido.push(new Corpo(e)); J.bichos = J.bichos.filter(b => b !== e); J.chefe = null; UI.falar([['', 'As duas bocas soltam o mesmo suspiro. A grota fica vazia outra vez.']], () => { paga(); Historia.povoar(); UI.sujo = 1; salvar(); }); }
    }, 1300);
  },
  tick() {
    const e = J.chefe && J.chefe.desafio ? J.chefe : null, [x, y] = M.L.grota; if (e) { if (e.caido) return; const l = dist(P.x, P.y, x, y); e.foraT = l > 460 ? (e.foraT || 0) + 1 : 0; if (P.est === 'morta') { e.mortaT = (e.mortaT || 0) + 1; if (e.mortaT > 60) this.acaba(e); } else if (e.foraT === 60) UI.aviso('Volte, ou ele desiste.', '#ffb060'); else if (e.foraT > 280 || l > 820) this.acaba(e, 'O Mapinguari cansou de esperar e voltou a dormir.'); return; }
    if (J.duelo === 2 && P.est !== 'morta') J.duelo = 0; if (J.t % 30 !== 17 || UI.aberto() || J.briga || J.chefe || J.perigo || P.est === 'morta' || Faz.obra || !this.pode()) return;
    if (!S.miss.grota && P.est !== 'pesca' && !P.monta) { S.miss.grota = 'ativa'; UI.titulo('Barriga que ronca', 'Vem um ronco lá da grota'); Som.fx('urro', .35); UI.sujo = 1; Historia.marcas(); }
    if (S.fim === 'matou' && dist(P.x, P.y, x, y) < 190 && folha(MP_FL.para)) this.luta();
  }
};
{ const t0 = Cerrado.tick; Cerrado.tick = function () { t0.call(this); Grota.tick(); };
  const e0 = Historia.epilogo; Historia.epilogo = function () { S.flags.fimDia = S.dia; e0.call(this); };
  const c0 = Historia.c_mapa; Historia.c_mapa = function (m) {
    if (S.etapa < 9 || S.fim !== 'soltou' || S.dia - S.flags.fimDia < 2) return c0.call(this, m); S.flags.mapaI = 1; const F = [['', S.flags.mapaV ? 'O olho dele acende quando vê você.' : 'O Mapinguari respira fundo. Musgo novo cresce no pelo dele. O olho vai de você para o meio da grota.'], ['mapa', S.flags.mapaV ? 'Rrronc! Grrauf!' : 'Rrrrronc...']];
    if (S.flags.mapaDia === S.dia) return UI.falar([['', 'Ele boceja com as duas bocas e se ajeita no musgo. Hoje já foi o bastante. Volte amanhã.']]);
    UI.falar(F, null, [{ t: 'Medir força com ele.', d: 'Luta de verdade, mas ninguém morre no fim', fn: () => this.lutaGrota() }, { t: 'Deixar ele quieto.' }]);
  }; Historia.lutaGrota = () => Grota.luta();
  const m0 = Aldeias.marcas; Aldeias.marcas = function () { m0.call(this); for (const g of J.gente) if (g.verde && S.miss.grota === 'ativa') g.marca = '!'; };
  const x0 = Folhas.extra; Folhas.extra = () => { const o = x0(), [x, y] = M.L.grota; if (Math.abs(P.x - x) < 760 && Math.abs(P.y - y) < 760) { if (J.bichos.some(b => b.tipo === 'mapa') || Grota.pode() || J.caido.some(c => c.e && c.e.tipo === 'mapa')) o.push(...Grota.folhas); if (S.fim === 'soltou') o.push('b_c_mapaV'); } return o; }; }
