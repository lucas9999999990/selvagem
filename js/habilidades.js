'use strict';
/* ============================================================
   HABILIDADES: soma dos efeitos da árvore e os dez poderes
   hb('efeito') devolve o total aprendido daquele efeito
   ============================================================ */
const PONTOS_NIVEL = 4, hb = k => Hab.v[k] || 0;
const CORTE = { facao: 1, espada: 1, dupla: 1, foice: 1 }, PESO = { machado: 1, borduna: 1, lanca: 1, chicote: 1 }, FEIRA = { ovo: 1, leite: 1, queijo: 1, la: 1, laranja: 1, pequi: 1, rapadura: 1, docedeleite: 1 };
const ganhaMoeda = n => { n = Math.round(n * (1 + hb('moeda'))); S.moedas += n; UI.sujo = 1; return n; };
/* arma para os poderes de corpo a corpo: quem está com arco na mão usa a melhor lâmina que tem */
const armaDeMao = () => { const i = armaAtual(); if (!deLonge(ARMAS[i])) return i; let m = 'facao1', d = 0; for (const k in S.armas) if (!deLonge(ARMAS[k]) && danoArma(k) > d) { d = danoArma(k); m = k; } return m; };
const armaDeArco = () => ['arco2', 'arco1'].find(i => S.armas[i]) || 'arco1';

const Hab = {
  v: {}, n: 0, emb: 0, embT: 0,
  tem: id => !!(S && S.hab && S.hab[id]),
  pode(id) { const q = HABIL[id]; return !!q && !this.tem(id) && S.pTal > 0 && (!q.pai || this.tem(q.pai)); },
  soma() { const v = {}; let n = 0; if (S && S.hab) for (const id in S.hab) { const q = HABIL[id]; if (!q) { delete S.hab[id]; continue; } n++; for (const k in q.b) if (k !== 'p') v[k] = (v[k] || 0) + q.b[k]; } this.v = v; this.n = n; },
  // o que falta aprender para chegar até esta habilidade, na ordem
  caminho(id) { const l = []; for (let q = HABIL[id]; q && !this.tem(q.id); q = HABIL[q.pai]) l.unshift(q.id); return l; },
  aprende(id) { if (!this.pode(id)) return false; S.hab[id] = 1; S.pTal--; const q = HABIL[id]; if (q.poder && !S.pod.includes(q.poder)) { const i = S.pod.findIndex(x => !x); if (i >= 0) { S.pod[i] = q.poder; Ef.aquece(); } } this.soma(); return true; },
  // aprende tudo o que der, da base para a ponta
  varios(ids) { let n = 0, ok = 1; while (ok) { ok = 0; for (const id of ids) if (this.aprende(id)) { n++; ok = 1; } } return n; },
  devolve() { S.pTal += Object.keys(S.hab).length; S.hab = {}; S.pod = [null, null, null]; this.soma(); calcular(); },
  tecla(p, i) { const j = S.pod.indexOf(p); if (j === i) { S.pod[i] = null; return; } if (j >= 0) S.pod[j] = S.pod[i]; S.pod[i] = p; Ef.aquece(); },
  /* save de antes da árvore: cada nível vira quatro pontos */
  confere(velho) { if (!S.hab) S.hab = {}; if (!Array.isArray(S.pod)) S.pod = [null, null, null]; if (velho) { S.tal = {}; S.pTal = Math.max(0, (S.nivel - 1) * PONTOS_NIVEL); } for (let i = 0; i < 3; i++) if (S.pod[i] && !(PODER[S.pod[i]] && this.tem(S.pod[i] + 14))) S.pod[i] = null; this.soma(); this.emb = this.embT = 0; },

  /* ---------- números da ficha ---------- */
  ficha(r) { r.max += hb('max'); r.fol += hb('fol'); r.def += hb('def'); r.crit += hb('crit'); r.vel += hb('vel') + (efeito('vento') ? .2 : 0); r.folR += hb('folR'); r.sorte += 0; r.cura *= 1 + hb('cura'); r.inst *= 1 + hb('inst'); },
  arma(A) {
    const c = A.classe, l = deLonge(A); let m = 1 + (l ? hb('dLonge') : hb('perto')); if (CORTE[c]) m += hb('dLam'); else if (PESO[c]) m += hb('dPesA'); else if (c === 'zarab') m += hb('dZar'); else if (c === 'garrucha') m += hb('dGar');
    if (hb('dVida')) m += J.C.max / 2000; if (hb('dNoite') && ehNoite()) m += hb('dNoite'); if (efeito('reflexo')) m += .25; if (this.emb) m += this.emb * .02; if (hb('dChuva') && J.chuva > .3) m += hb('dChuva'); return m;
  },
  vel() { let v = 1; if (hb('velPaz') && !(J.perigo > 0) && !J.chefe && !P.lento) v += hb('velPaz'); if (P.lento) v += hb('velLento'); if (P.monta) v += hb('velCav'); return v; },

  /* ---------- luta ---------- */
  fere(e, d, a, surpresa) {
    let m = 1; const f = e.hp / e.max; if (surpresa) { m += hb('dSurp'); e.surpT = J.t; } if (f >= 1) m += hb('dCheio'); if (f < .25) m += hb('dFraco'); if (e.tonto > 0 || e.paral > J.t || e.presoT > 0) m += hb('dTonto'); if (e.sangraT > 0) m += hb('dSangrando'); if (e.venenoT > 0) m += hb('dEnv'); if (e.queimaT > 0) m += hb('dQueima'); if (e.mestre) m += hb('dChefe'); if (e.B.assombra || e.B.noite) m += hb('dAss'); if (P.hp < P.max * .4) m += hb('dBaixa');
    if (a.tipo === 'golpe' && a.C && a.C.golpes && a.i === a.C.golpes.length - 1) m += hb('dUlt'); if (hb('dDist') && dist(e.x, e.y, P.x, P.y) > 150) m += hb('dDist'); const tiro = a.tipo === 'flecha' || a.tipo === 'dardo'; if (tiro && Math.hypot(P.vx, P.vy) < .3) m += hb('dParado'); if (e.mordT > J.t) m += hb('caoP');
    if (hb('marcaL')) { if (tiro) { if (!(e.miraLT > J.t)) this.diz(e, 'Na mira', '#ffe08a'); e.miraLT = J.t + 360; } else if (e.miraLT > J.t) { e.miraLT = 0; m += .3; Som.fx('critico', .6); faiscas(e.x, e.y, e.alt * .6, 10, ['#ffe08a', '#ffffff'], 2.6, { brilha: 1 }); } }
    return d * m;
  },
  direto(d, a) { if (a.tipo === 'raio') d *= 1 + hb('dRaio'); else if (a.tipo === 'fogo') d *= 1 + hb('dFogo'); else if (a.tipo === 'cao') d *= 1 + hb('caoD'); if (a.arm) d *= 1 + hb('dArm'); return d; },
  // um aviso por vez em cada inimigo, para o texto não virar bagunça
  diz(e, t, cor) { if (e.rotT > J.t) return; e.rotT = J.t + 200; texto(e.x, e.y - e.alt - 14, t, cor); },
  sangra(e, k = .12) { if (!(e.sangraT > 0)) this.diz(e, 'Sangrando', '#ff7a6a'); e.sangraT = Math.max(e.sangraT || 0, 240); e.sangraD = Math.max(e.sangraD || 0, danoArma(armaDeMao()) * k * J.C.inst); },
  queima(e) { e.queimaT = Math.max(e.queimaT || 0, 200); e.queimaD = Math.max(e.queimaD || 0, danoArma() * .1 * J.C.inst); },
  feriu(e, d, a, crit) {
    const A = a.A, perto = A && !deLonge(A) && a.tipo !== 'flecha' && a.tipo !== 'dardo'; if (hb('embalo')) { this.emb = Math.min(8, this.emb + 1); this.embT = 180; }
    if (hb('folUlt') && a.tipo === 'golpe' && a.C && a.C.golpes && a.i === a.C.golpes.length - 1 && !a.folJa) { a.folJa = 1; P.fol = Math.min(P.folMax, P.fol + hb('folUlt')); }
    if (hb('terremoto') && a.tipo === 'pesado' && !a.terJa) { a.terJa = 1; const x = e.x, y = e.y; Som.fx('tremor', .7); tremer(4); poeira(x, y, 14, 2); onda(x, y, 74, '#d8b078'); for (const q of J.bichos.slice()) if (q !== e && !q.morto && !q.agua && dist(q.x, q.y, x, y) < 72 + q.r) ferir(q, 0, { direto: danoArma(a.id) * .35, tipo: 'explosao' }); }
    if (e.morto || e.hp <= 0) return; if (chance(hb('chSang'))) this.sangra(e); if (chance(hb('chVen'))) e.envenenar(); if (chance(hb('chFogo'))) { if (!(e.queimaT > 0)) this.diz(e, 'Queimando', '#ffb060'); this.queima(e); }
    if (perto && chance(hb('chFrac'))) { if (!e.frac) this.diz(e, 'Defesa quebrada', '#e8e4a0'); e.frac = Math.max(e.frac || 1, 1.2); e.fracT = Math.max(e.fracT || 0, 240); } if (perto && !e.mestre && chance(hb('chTonto'))) e.atordoar(45);
    if (hb('chRaio') && !(P.raioHT > J.t) && chance(hb('chRaio'))) { P.raioHT = J.t + 20; this.salta(e, 2, .5); }
  },
  // raio que pula de um inimigo para outro
  salta(e, n, k) { let de = e; const ja = new Set([e]); for (let i = 0; i < n; i++) { let m = null, md = 140; for (const q of J.bichos) if (!q.morto && !q.caido && !ja.has(q) && !oculto(q) && !q.pacifico && q.tipo !== 'gomo') { const l = dist(q.x, q.y, de.x, de.y); if (l < md) { md = l; m = q; } } if (!m) break; ja.add(m); elo(de.x, de.y - de.alt * .5, m.x, m.y - m.alt * .5); de = m; ferir(m, 0, { direto: danoArma() * k, tipo: 'raio' }); } luz(e.x, e.y - 20, 90, '#a8d8ff', .9); Som.fx('trovao', .35); },
  matou(e) {
    const perto = (r, fn) => { for (const q of J.bichos.slice()) if (q !== e && !q.morto && !q.agua && !q.pacifico && dist(q.x, q.y, e.x, e.y) < r + q.r) fn(q); };
    if (hb('sombra') && e.surpT !== undefined && J.t - e.surpT < 30) { P.efeitos.sumico = 180; texto(P.x, P.y - 58, 'Sumiu', '#a8f0c8'); for (const b of J.bichos) if (!b.morto && !b.mestre && b.dP > 60) b.viu = 0; }
    if (hb('hemorragia') && e.sangraT > 0) perto(90, q => this.sangra(q)); if (hb('contagio') && e.venenoT > 0) { onda(e.x, e.y, 90, '#b080e0'); perto(90, q => q.envenenar()); }
    if (hb('explode') && e.queimaT > 0) { const x = e.x, y = e.y; e.queimaT = 0; Som.fx('fogo', 1.2); tremer(3); onda(x, y, 66, '#ffb060'); luz(x, y - 10, 150, '#ff9a48', 1); faiscas(x, y, 10, 22, ['#ffb040', '#ff7a20', '#ffe080'], 3.4, { brilha: 1 }); perto(66, q => { ferir(q, 0, { direto: danoArma() * .6 * J.C.inst, tipo: 'fogo' }); if (!q.morto) this.queima(q); }); }
    if (e.B.foge || e.semXP) return; if (hb('curaKill') && P.hp < P.max) { const n = Math.round(P.max * hb('curaKill')); P.hp = Math.min(P.max, P.hp + n); texto(P.x, P.y - 46, '+' + n, '#b4e87a'); UI.sujo = 1; } if (hb('moedaKill')) ganhaMoeda(hb('moedaKill')); if (hb('ventoKill')) { P.efeitos.vento = 240; calcular(); }
  },
  fecha(f, op) { if (!hb('fechado') || op.semAparar && !f || !chance(hb('fechado'))) return false; texto(P.x, P.y - 48, 'Corpo fechado', '#d8c8ff'); Som.fx('aparar', .6); P.inv = Math.max(P.inv, 14); return true; },
  reduz(d, f, op) { let m = 1 - hb('reduz'); if (op.proj) m -= hb('redProj'); if (P.hp < P.max * .3) m -= hb('redBaixa'); if (P.monta) m -= hb('selaF'); if (hb('caoG') && S.flags.cao === 'comigo') { const c = J.gente.find(g => g.id === 'caramelo'); if (c && dist(c.x, c.y, P.x, P.y) < 150) m -= hb('caoG'); } m = Math.max(.25, m); if (efeito('jatoba')) m *= .3; return d * m; },
  apanhou(d, f, op) {
    this.emb = 0; if (!f || !(f.hp > 0) || f.morto || op.proj || op.x !== undefined) return; if (efeito('jatoba')) ferir(f, 0, { direto: d * 1.2 + 4, tipo: 'espinho' }); else if (hb('espinho')) ferir(f, 0, { direto: d * hb('espinho') + 1, tipo: 'espinho' });
    if (hb('choque') && !f.morto && !(P.choqT > J.t)) { P.choqT = J.t + 90; elo(P.x, P.y - 24, f.x, f.y - f.alt * .5); ferir(f, 0, { direto: danoArma() * .3, tipo: 'raio' }); if (!f.morto && !f.mestre) f.atordoar(28); }
  },
  segunda() { if (!hb('segunda') || S.naoD === S.dia) return false; S.naoD = S.dia; P.hp = Math.ceil(P.max * .3); P.inv = 100; P.est === 'dor' || P.muda('dor'); Som.fx('nivel', .8); Som.fx('cura'); tremer(6); parar(6); onda(P.x, P.y, 90, '#ffe08a'); luz(P.x, P.y - 20, 180, '#ffe08a', 1); texto(P.x, P.y - 58, 'Hoje não!', '#ffe08a', 2); for (let i = 0; i < 26; i++) part(P.x + rnd(-12, 12), P.y, { z: rnd(0, 34), vz: rnd(.5, 1.6), g: 0, cor: escolha(['#ffe08a', '#fff4cc']), v: 46, brilha: 1 }); for (const e of J.bichos) if (!e.morto && !e.mestre && e.dP < 110) { const a = Math.atan2(e.y - P.y, e.x - P.x); e.kx += Math.cos(a) * 6; e.ky += Math.sin(a) * 5; } UI.sujo = 1; return true; },
  aparou() { if (!hb('ondaAp')) return; onda(P.x, P.y, 84, '#ffe08a'); Som.fx('tremor', .5); for (const e of J.bichos) if (!e.morto && !e.agua && dist(e.x, e.y, P.x, P.y) < 84 + e.r) { const a = Math.atan2(e.y - P.y, e.x - P.x), k = 5 / (e.peso || 1); e.kx += Math.cos(a) * k; e.ky += Math.sin(a) * k; if (!e.mestre) e.atordoar(50); } },
  esquivou() { if (!hb('reflexo')) return; P.efeitos.reflexo = 180; texto(P.x, P.y - 62, 'Reflexo', '#ffe08a'); },
  /* quem está no poder não é interrompido */
  firme() { return P.est === 'carrega' && hb('firme') || P.est === 'rodopio' || P.est === 'bate'; },

  tick() {
    Ef.tick(); if (this.embT > 0 && --this.embT === 0) this.emb = 0; if (hb('segFol') && P.fol < 3 && !(P.segT > J.t) && P.est !== 'morta') { P.segT = J.t + 1800; P.fol = Math.max(P.fol, P.folMax * .5); texto(P.x, P.y - 56, 'Segundo fôlego', '#b8e8f8'); onda(P.x, P.y, 40, '#b8e8f8'); Som.fx('cura', .6); }
    if (hb('regP') && J.t % 90 === 0 && !(J.perigo > 0) && !J.chefe && P.hp < P.max && P.est !== 'morta') { P.hp = Math.min(P.max, P.hp + 1); UI.sujo = 1; }
    if (efeito('sumico') && J.t % 5 === 0) part(P.x + rnd(-9, 9), P.y, { z: rnd(2, 38), vz: .3, g: 0, cor: '#a8f0c8', v: 22, brilha: 1 });
    if (P.est === 'livre' && !Pesca.on && !P.monta) for (let i = 1; i <= 3; i++) if (I.ap['pod' + i]) { usarPoder(i); break; }
  }
};

/* ============================================================ OS DEZ PODERES */
const PODER = {
  la: { cd: 14, fn() { P.rod = { id: armaDeMao(), ac: new Set() }; P.muda('rodopio'); Som.fx('pesado', 1.2); const A = ARMAS[P.rod.id]; P.rod.R = Math.max(46, A.alc) + 14; P.rod.fx = Ef.rodopio(P.rod.R, COR_ARMA[P.rod.id] || (nivelDe(P.rod.id) >= 5 ? '#ffe08a' : '#ffe6c0')); } },
  pe: { cd: 12, fn() {
    const a = P.ang = P.mira(), e = maisPerto(190, null, 1), d = e ? clamp(dist(e.x, e.y, P.x, P.y) - 14, 20, 150) : 80, q = pouso(a, d, 0) || [P.x, P.y], id = armaDeMao();
    P.saltar(q[0], q[1], 26, 46, () => { Som.fx('tremor', 1.5); Som.fx('pedra', 1.3); Som.fx('pesado', 1.4); tremer(9); parar(5); Ef.impacto(P.x, P.y, 128); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, P.x, P.y) < 122 + e.r) { ferir(e, 2.1, { A: ARMAS[id], id, tipo: 'golpe', emp: 6 }); if (!e.morto) e.atordoar(e.mestre ? 30 : 115); } }); Ef.salto(q[0], q[1], 122); Som.fx('esquiva', 1.3);
  } },
  po: { cd: 16, fn() { const e = maisPerto(340, null, 1.4) || maisPerto(340), a = P.ang = e ? Math.atan2(e.y - P.y, e.x - P.x) : P.mira(); J.proj.push(new ChuvaFlecha(e ? e.x : P.x + Math.cos(a) * 130, e ? e.y : P.y + Math.sin(a) * 110, e)); P.muda('grita'); Som.fx('arcoPuxa'); Som.fx('flecha', 1.3); } },
  ca: { cd: 12, fn() { const a = P.ang = P.mira(); for (const [d, g] of [[46, 0], [40, 1.15], [40, -1.15]]) { const x = P.x + Math.cos(a + g) * d, y = P.y + Math.sin(a + g) * d * .85; if (!M.solido(x, y)) J.proj.push(new LacoCaca(x, y)); } P.muda('colhe'); P.aoColher = null; Som.fx('folha', 1.2); Ef.poeira(P.x, P.y, 5, 12); Ef.folhas(P.x, P.y, 6, 14); } },
  co: { cd: 24, fn() { P.efeitos.jatoba = 360; P.muda('grita'); Som.fx('madeira', 1.5); Som.fx('raiz'); tremer(3); Ef.jatoba(); UI.sujo = 1; } },
  ve: { cd: 8, fn() { const a = P.ang = P.mira(); P.investir({ d: 168, v: 14, mult: 1.35, raio: 24, emp: 1, atravessa: 1, cor: ['#e8f8ff', '#8cd0e8', '#ffffff'], passo: t => Ef.rasgoTick(a, t), bate: e => { Hab.sangra(e, .08); Ef.corte(e.x, e.y, e.alt * .5, 86, '#a8ecff', a + rnd(-.5, .5)); Ef.faiscas(e.x, e.y, e.alt * .5, 7, '#d8f8ff', 1, a, .7); } }); Ef.rasgo(a); Som.fx('esquiva', 1.6); Som.fx('corte', 1.3); } },
  en: { cd: 18, fn() { const l = J.bichos.filter(e => !e.morto && !e.caido && !e.agua && !oculto(e) && !e.pacifico && !(e.B.foge && !e.viu) && e.tipo !== 'gomo' && dist(e.x, e.y, P.x, P.y) < 330).sort((a, b) => dist(a.x, a.y, P.x, P.y) - dist(b.x, b.y, P.x, P.y)).slice(0, 6); if (!l.length) { UI.aviso('Nenhum inimigo por perto para o raio cair.'); return false; } P.muda('grita'); Som.fx('urro', .5); Ef.invoca(); for (const e of l) Ef.nuvem(e.x, e.y); l.forEach((e, i) => J.fx.push({ t: 0, d: 18 + i * 8, fim: () => { if (e.morto) return; Ef.raio(e.x, e.y); raioCai(e.x, e.y, 34, q => { ferir(q, 0, { direto: danoArma() * 1.3 * J.C.inst, tipo: 'raio' }); if (!q.morto && !q.mestre) q.atordoar(40); }, .8); } })); } },
  ra: { cd: 26, fn() { J.proj.push(new RodaErvas(P.x, P.y)); P.muda('grita'); Som.fx('folha', 1.6); Som.fx('cura'); } },
  ro: { cd: 20, fn() { J.proj.push(new EnxameBom()); P.muda('grita'); Som.fx('folha', 1.3); Ef.chega(P.x, P.y - 10, '#ffd050'); } },
  am: { cd: 36, fn() { for (let i = 0; i < 3; i++) J.proj.push(new CaoLuz(i)); P.muda('grita'); Som.fx('assobio', 1.2); Som.fx('latido', 1.2); Ef.anel(P.x, P.y, 80, '#ffd8a8', 24); } }
};
for (const p in PODER) { const q = HABIL[p + 14]; PODER[p].nome = q.nome; PODER[p].ic = q.ic; PODER[p].cor = RAMOS[p].cor; }
function usarPoder(i) { const p = S.pod[i - 1]; if (!p || !Hab.tem(p + 14)) { if (!Hab.n) return; UI.aviso('Escolha um poder para esta tecla na aba Habilidades.'); Som.fx('nao', .5); return; } const k = 'pod_' + p; if (P.cds[k] > 0) { UI.piscaPod(i); Som.fx('nao', .5); return; } if (P.naAgua && p !== 'en' && p !== 'ro' && p !== 'co') { UI.aviso('Não dá para usar isso dentro da água.'); return; } if (PODER[p].fn() !== false) { P.cds[k] = PODER[p].cd * 60; J.perigo = Math.max(J.perigo, 60); UI.sujo = 1; } }
Jogador.prototype.e_rodopio = function () {
  const q = this.rod, A = ARMAS[q.id], alc = q.R; this.ang += .46; const a0 = this.ang; this.andar(1.7); this.ang = a0; if (this.t % 12 === 1) { q.ac = new Set(); Som.fx('corte', 1.1); } this.acertar({ A, id: q.id, mult: .62, ac: q.ac, ang: this.ang, tipo: 'golpe', emp: 1.2, C: null }, alc, TAU); Ef.rodopioTick(alc);
  if (this.t > 120 || this.t > 30 && this.consome('esquiva')) { q.fx.sai = q.fx.t; q.fx.d = q.fx.t + 13; Ef.anel(this.x, this.y, alc * 1.2, '#ffe6c0', 18, 'circle_02'); this.muda('livre'); this.rod = null; }
};
/* oito placas de casca rodam em volta do corpo: as de trás passam por baixo do herói, as da frente por cima */
Ef.jatoba = function () {
  const N = 8, pl = (g, q, X, Y, frente) => { const t = q.t, e = sai3(Math.min(1, t / 18)), R = lerp(110, 25, e), f = Math.min(1, t / 6); for (let i = 0; i < N; i++) { const a = t * .048 + i / N * TAU + (1 - e) * 2, s = Math.sin(a); if (s > 0 !== frente) continue; const fr = ((Math.round(8 + (a - PI / 2) / TAU * 16) % 16) + 16) % 16, z = 7 + (i & 1 ? 9 : 0) + Math.sin(t * .07 + i) * 2 + (1 - e) * 26; this.peca(g, 'lasca' + fr, P.x - X + Math.cos(a) * R, P.y - Y + s * R * .5 - z, f, (1 - e) * 2, i & 1 ? .74 : .9); } };
  const x = this.fx(362, {
    chao: (g, q, X, Y) => { const f = Math.min(1, q.t / 14, (362 - q.t) / 20); this.soma(g, () => { this.d(g, 'grafismo', '#e0a050', P.x - X, P.y - Y, 112, .8 * f, q.t * .012, .66); this.d(g, 'circle_01', '#ffcf80', P.x - X, P.y - Y, 126 + Math.sin(q.t * .1) * 6, .5 * f, 0, .66); }); pl(g, q, X, Y, false); },
    cima: (g, q, X, Y) => pl(g, q, X, Y, true), brilho: this.pouco() ? null : (g, q, X, Y) => { const f = Math.min(1, q.t / 14, (362 - q.t) / 20); this.d(g, 'light_02', '#ffb050', P.x - X, P.y - Y - 20, 104, (.2 + Math.sin(q.t * .1) * .07) * f); if (q.t < 16) this.d(g, 'effect_3', '#ffd890', P.x - X, P.y - Y - 18, 150 + q.t * 4, 1 - q.t / 16, .4); }
  }); x.fim = () => { for (let i = 0; i < N; i++) { const a = i / N * TAU; this.p('lasca' + irnd(0, 15), P.x + Math.cos(a) * 24, P.y + Math.sin(a) * 12, { pc: 1, z: 16, vx: Math.cos(a) * rnd(1, 2.4), vy: Math.sin(a) * rnd(.7, 1.6), vz: rnd(1, 2.6), g: .16, w0: rnd(.5, .8), vr: rnd(-.2, .2), v: irnd(44, 64), quica: 1, some: 5 }); } this.poeira(P.x, P.y, 8, 16); Som.fx('madeira'); };
  this.poeira(P.x, P.y, 10, 18, '#a88860'); this.folhas(P.x, P.y, 8, 20); this.pedras(P.x, P.y, 5, .6); this.anel(P.x, P.y, 70, '#ffc070', 20);
};
class ChuvaFlecha {
  constructor(x, y, e) {
    Object.assign(this, { x, y, e, t: 0, l: [], id: armaDeArco(), k: -1e9 }); Ef.anel(x, y, 96, '#ffe08a', 22);
    const cai = (g, X, Y, luz) => { for (const q of this.l) if (q.t < 13) { const z = (13 - q.t) * 23, a = q.x - X + z * .17, b = q.y - Y - z; if (!luz) Ef.peca(g, 'flecha0', a, b, 1, 0, .95); else { Ef.d(g, 'trace_05', '#ffd890', a + 14, b - 74, 17, .85, .17, 0, 150); Ef.d(g, 'star_05', '#ffffff', a, b - 2, 20, .8, q.t); } } }; Ef.fx(206, { cima: (g, q, X, Y) => cai(g, X, Y, 0), brilho: (g, q, X, Y) => cai(g, X, Y, 1) });
  }
  tick() {
    this.t++; if (this.e && !this.e.morto) { this.x = lerp(this.x, this.e.x, .05); this.y = lerp(this.y, this.e.y, .05); }
    if (this.t > 10 && this.t < 132 && this.t % 3 === 0) { const a = rnd(TAU), r = Math.sqrt(rnd()) * 84; this.l.push({ x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r * .72, t: 0 }); } if (this.t % 12 === 0 && this.t < 130) Som.fx('flecha', .5);
    this.l = this.l.filter(f => { if (++f.t === 13) { if (chance(.4)) Som.fx('crava', .4); Ef.fx(9, { brilho: (g, q, X, Y) => { const k = q.t / 9; Ef.d(g, 'scorch_01', '#ffd890', f.x - X, f.y - Y - 2, 26 + 30 * k, 1 - k, f.x, .7); Ef.d(g, 'circle_02', '#fff0c8', f.x - X, f.y - Y, 14 + 44 * k, (1 - k) * .8, 0, .66); } }); Ef.p('smoke_01', f.x, f.y, { cor: '#b89a72', vz: .3, w0: 12, w1: 34, a: .5, v: 24, r: rnd(TAU) }); if (chance(.4)) Imp.marca(f.x, f.y, 'racha', 6); if (chance(.3)) Ef.faiscas(f.x, f.y, 3, 3, '#ffe0a0', .7); for (const e of J.bichos.slice()) if (!e.morto && !oculto(e) && dist(e.x, e.y, f.x, f.y) < 17 + e.r) ferir(e, .42, { A: ARMAS[this.id], id: this.id, tipo: 'flecha', emp: .5 }); } return f.t < 84; }); return this.t < 214;
  }
  des(g, x, y) { const f = Math.min(1, this.t / 12, Math.max(0, (156 - this.t) / 20)); if (f > 0) Ef.soma(g, () => { Ef.d(g, 'grafismo', '#f0b840', x, y, 212 * (.8 + .2 * f), .55 * f, this.t * .008, .7); Ef.d(g, 'circle_01', '#ffe08a', x, y, 226 + Math.sin(this.t * .16) * 8, .55 * f, 0, .7); }); for (const q of this.l) if (q.t >= 13) Ef.peca(g, 'flecha1', x + q.x - this.x, y + q.y - this.y + (q.t < 17 ? (q.t & 1) - .5 : 0), Math.min(1, (84 - q.t) / 18), q.t < 22 ? Math.sin(q.t * 1.9) * .06 * (22 - q.t) / 9 : 0, .95); g.globalAlpha = 1; }
}
class LacoCaca {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, k: -1e9 }); }
  tick() { this.t++; if (this.t > 24) for (const e of J.bichos) if (!e.morto && !e.agua && !e.B.voa && !e.pacifico && dist(e.x, e.y, this.x, this.y) < 15 + e.r) { Som.fx('raiz'); Som.fx('madeira', .8); ferir(e, .9, { A: ARMAS[armaDeMao()], id: armaDeMao(), tipo: 'golpe', emp: 0 }); if (!e.morto) { e.prender(210); Hab.sangra(e, .14); e.frac = Math.max(e.frac || 1, 1.25); e.fracT = Math.max(e.fracT || 0, 300); texto(e.x, e.y - e.alt - 14, 'No laço', '#a8f0a0'); Ef.prende(e); } return false; } return this.t < 2700; }
  des(g, x, y) { const f = Math.min(1, this.t / 14, (2700 - this.t) / 60), e = 1.35 - .35 * Math.min(1, this.t / 14); Ef.soma(g, () => Ef.d(g, 'circle_04', '#7ce068', x, y, 60 + Math.sin(J.t * .07) * 5, f * (.55 + Math.sin(J.t * .07) * .2), 0, .66)); Ef.peca(g, 'laco', x, y - (1 - Math.min(1, this.t / 14)) * 16, f, 0, e); g.globalAlpha = 1; }
}
class RodaErvas {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, r: 88, k: -1e9 }); Ef.folhas(x, y, 14, 30, 1.2); Ef.anel(x, y, 100, '#b8ff80', 24); Ef.fx(420, { brilho: (g, q, X, Y) => { if (Ef.pouco()) return; const f = this.f(), k = (q.t % 30) / 30; Ef.d(g, 'grafismo', '#7cd048', x - X, y - Y, 124, (.30 + Math.sin(q.t * .07) * .12) * f, -q.t * .006, .7); Ef.d(g, 'circle_02', '#c8ff90', x - X, y - Y, 30 + 170 * k, (1 - k) * .7 * f, 0, .7); Ef.d(g, 'light_02', '#80d050', x - X, y - Y - 6, 210, .22 * f, 0, .75); } }); }
  f() { return Math.min(1, this.t / 20, (420 - this.t) / 40); }
  tick() {
    this.t++; luz(this.x, this.y, 150, '#a8f080', .7); if (this.t % 30 === 0 && P.est !== 'morta' && dist(P.x, P.y, this.x, this.y) < this.r) { const n = Math.max(1, Math.round(P.max * .028 * J.C.cura)); if (P.hp < P.max) { P.hp = Math.min(P.max, P.hp + n); texto(P.x + rnd(-6, 6), P.y - 46, '+' + n, '#b4e87a'); UI.sujo = 1; } P.venenoT = Math.min(P.venenoT, 30); for (let i = 0; i < 5; i++) Ef.p('star_02', P.x + rnd(-12, 12), P.y + rnd(-4, 4), { cor: '#d0ff98', m: 'luz', z: rnd(0, 24), vz: rnd(.5, 1.2), w0: rnd(12, 22), w1: 4, v: irnd(24, 40), r: rnd(TAU), vr: .06 }); } if (this.t % 12 === 0) for (const e of J.bichos) if (!e.morto && !e.agua && dist(e.x, e.y, this.x, this.y) < this.r + e.r) e.lentoT = Math.max(e.lentoT || 0, 26);
    if (this.t < 390) { const a = rnd(TAU), q = this.r * rnd(.72, .98), X = this.x + Math.cos(a) * q, Y = this.y + Math.sin(a) * q * .7; if (this.t % 5 === 0) Ef.p('trace_05', X, Y, { cor: escolha(['#c8ff90', '#f0ffb8', '#98e868']), m: 'luz', z: 26, vz: .5, w0: rnd(9, 16), w1: 4, h: 5, v: irnd(26, 44), a: .75, nasce: 6 }); if (this.t % 7 === 0) Ef.p('folha' + irnd(0, 7), X, Y, { pc: 1, z: 2, vx: -Math.sin(a) * .7, vy: Math.cos(a) * .5, vz: rnd(.25, .7), w0: rnd(.3, .6), r: rnd(TAU), vr: rnd(-.05, .05), v: irnd(60, 100), ondula: a + 1, nasce: 8 }); if (this.t % 6 === 0) { const b = rnd(TAU), z = Math.sqrt(rnd()) * this.r; Ef.p('star_02', this.x + Math.cos(b) * z, this.y + Math.sin(b) * z * .7, { cor: escolha(['#fff8c0', '#d0ff98']), m: 'luz', z: 2, vz: rnd(.15, .5), w0: rnd(6, 13), w1: 2, v: irnd(40, 70), nasce: 10, ondula: b }); } } return this.t < 420;
  }
  des(g, x, y) { const f = this.f(), e = suave(Math.min(1, this.t / 22)), R = this.r * 2 * e; Ef.d(g, 'light_02', '#4a7a2c', x, y, R * 1.25, .55 * f, 0, .7); g.globalAlpha = .4 * f; Ef.chao(g, 'roda', x + 1.5, y + 3, R * 1.13, .01); Ef.soma(g, () => Ef.d(g, 'grafismo', '#a8e070', x, y, R * .72, .5 * f, -this.t * .006, .7)); Ef.chao(g, 'roda', x, y, R * 1.13, f, this.t * .0035 + (1 - e) * 2.4, .7); g.globalAlpha = 1; }
}
class EnxameBom {
  constructor() { Object.assign(this, { x: P.x, y: P.y, t: 0, alvo: null, b: Array.from({ length: 22 }, () => ({ x: P.x + rnd(-8, 8), y: P.y + rnd(-6, 6), a: rnd(TAU), r: rnd(12, 42), v: rnd(.05, .11) * (chance(.5) ? 1 : -1), z: rnd(16, 46), e: rnd(.5, .72), f: irnd(0, 3), dx: 1 })) }); Ef.fx(480, { brilho: (g, q, X, Y) => { if (Ef.pouco()) return; const f = this.f(); Ef.d(g, 'light_02', '#ffc040', this.x - X, this.y - Y - 26, 130, .3 * f); Ef.d(g, 'twirl_01', '#ffd860', this.x - X, this.y - Y - 24, 104, .28 * f, q.t * .16, .6); } }); }
  f() { return Math.min(1, this.t / 12, (480 - this.t) / 40); }
  tick() {
    this.t++; if (this.t % 14 === 0) { let m = null, md = 210; for (const e of J.bichos) if (!e.morto && !e.caido && !e.agua && !oculto(e) && !e.pacifico && !(e.B.foge && !e.viu)) { const d = dist(e.x, e.y, P.x, P.y); if (d < md) { md = d; m = e; } } this.alvo = m; } const q = this.alvo && !this.alvo.morto ? this.alvo : P; this.x = lerp(this.x, q.x, .12); this.y = lerp(this.y, q.y, .12); this.k = this.y + 14;
    for (const b of this.b) { b.a += b.v; const x = b.x; b.x = lerp(b.x, this.x + Math.cos(b.a) * b.r, .2); b.y = lerp(b.y, this.y + Math.sin(b.a) * b.r * .6, .2); if (Math.abs(b.x - x) > .35) b.dx = b.x > x ? 1 : -1; b.rx = x; if (this.t % 9 === b.f && chance(.3)) Ef.p('star_02', b.x, b.y, { cor: '#ffe070', m: 'luz', z: b.z, w0: 8, w1: 2, v: 20 }); } if (this.t % 90 === 1) Som.fx('silvo', .4);
    if (this.alvo && this.t % 20 === 0) for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !e.pacifico && dist(e.x, e.y, this.x, this.y) < 34 + e.r) { ferir(e, 0, { direto: danoArma() * .24 * J.C.inst, tipo: 'abelha' }); Ef.clarao(e.x + rnd(-8, 8), e.y, e.alt * rnd(.3, .7), 34, '#ffd860', 8, 'star_07'); if (!e.morto && chance(.25)) e.envenenar(); if (!e.morto) e.notar(1); } return this.t < 480;
  }
  des(g, x, y) { const f = this.f(); g.fillStyle = '#000'; for (const b of this.b) { g.globalAlpha = .2 * f; g.beginPath(); g.ellipse(x + b.x - this.x, y + b.y - this.y, 4, 1.8, 0, 0, TAU); g.fill(); } for (const b of this.b) Ef.peca(g, 'abelha' + ((J.t >> 1) + b.f & 3), x + b.x - this.x, y + b.y - this.y - b.z + Math.sin(J.t * .3 + b.f) * 1.2, f, Math.sin(b.a) * .3 * b.dx, b.e, b.dx > 0); g.globalAlpha = 1; }
}
/* cão de luz da matilha */
class CaoLuz {
  constructor(i) { const a = i / 3 * TAU + .4; Object.assign(this, { i, x: P.x + Math.cos(a) * 30, y: P.y + Math.sin(a) * 22, t: 0, r: 6, ang: a, an: 'anda', q: 0, af: 0, cd: 10 + i * 9, h: [], cor: ['#5cc8ff', '#ffb850', '#8cf080'][i], claro: ['#d0f4ff', '#fff0c0', '#e0ffd0'][i] }); desentalar(this, 5); Ef.chega(this.x, this.y, this.cor); Ef.fx(720, { chao: (g, q, X, Y) => { const f = this.f(); Ef.soma(g, () => Ef.d(g, 'light_02', this.cor, this.x - X, this.y - Y, 70, .34 * f, 0, .6)); if (this.an === 'anda') this.h.forEach((o, j) => { if (j % 3 === 0) this.vulto(g, o, X, Y, .26 * f * (j + 1) / this.h.length, this.cor); }); }, brilho: (g, q, X, Y) => { if (Ef.pouco()) return; const f = this.f(); this.vulto(g, this, X, Y, .16 * f, this.cor); Ef.d(g, 'light_02', this.cor, this.x - X, this.y - Y - 12, 70, .13 * f); } }); }
  f() { return Math.min(1, this.t / 14, (720 - this.t) / 40); }
  vulto(g, o, X, Y, a, cor) { const im = folha('b_caramelo'); if (!im || a < .01) return; const A = ARTE.bichos.caramelo[o.an], l = A[dir8(o.ang)], s = l[o.q % l.length] || l[0]; desCor(g, im, s, meio(o.x - X), meio(o.y - Y), cor, a); g.globalAlpha = 1; }
  tick() {
    this.t++; if (this.cd > 0) this.cd--; let m = null, md = 260; for (const e of J.bichos) if (!e.morto && !e.caido && !e.agua && !oculto(e) && !e.pacifico && !(e.B.foge && !e.viu)) { const d = dist(e.x, e.y, this.x, this.y); if (d < md && dist(e.x, e.y, P.x, P.y) < 320) { md = d; m = e; } } const a0 = P.ang + PI + (this.i - 1) * .8, g0 = this.i / 3 * TAU + this.t * .004, tx = m ? m.x + Math.cos(g0) * (m.r + 17) : P.x + Math.cos(a0) * 40, ty = m ? m.y + Math.sin(g0) * (m.r + 12) : P.y + Math.sin(a0) * 30, d = dist(tx, ty, this.x, this.y); if (dist(this.x, this.y, P.x, P.y) > 460) { this.x = P.x; this.y = P.y; }
    this.h.push({ x: this.x, y: this.y, an: this.an, q: this.q, ang: this.ang }); if (this.h.length > 9) this.h.shift();
    if (d > 9) { const v = m ? Math.min(3.8, d * .2 + .8) : Math.min(3.2, d * .08 + .6); this.ang = Math.atan2(ty - this.y, tx - this.x); mover(this, Math.cos(this.ang) * v, Math.sin(this.ang) * v * .9, 5); this.an = 'anda'; this.af += .42; this.q = Math.floor(this.af) % 8; if (this.t % 9 === 0) Ef.p('pata', this.x, this.y, { cor: this.cor, m: 'chao', w0: 13, r: this.ang + PI / 2, ch: .7, v: 54, a: .8 }); } else { this.an = m ? 'bote' : 'para'; this.q = m ? (this.cd > 26 ? 2 : 0) : 0; if (m) { this.ang = Math.atan2(m.y - this.y, m.x - this.x); if (this.cd <= 0) { this.cd = 40; if (chance(.4)) Som.fx('latido', .6); Luva.dentes(m.x, m.y - m.alt * .4, this.claro, .5); Ef.corte(m.x, m.y, m.alt * .45, 50, this.cor); Ef.faiscas(m.x, m.y, m.alt * .45, 5, this.claro, .9, this.ang, .8); ferir(m, 0, { direto: danoArma() * .5, tipo: 'cao' }); if (!m.morto && hb('caoS') && chance(hb('caoS'))) Hab.sangra(m, .08); } } }
    if (J.t % 5 === 0) Ef.p('star_02', this.x + rnd(-9, 9), this.y, { cor: this.claro, m: 'luz', z: rnd(4, 20), vz: rnd(.2, .7), w0: rnd(6, 12), w1: 2, v: irnd(18, 30), r: rnd(TAU) }); luz(this.x, this.y - 8, 76, this.cor, .7); this.k = this.y; if (this.t >= 720) { for (let i = 0; i < 9; i++) Ef.p('star_02', this.x + rnd(-14, 14), this.y + rnd(-4, 4), { cor: this.cor, m: 'luz', z: rnd(2, 22), vz: rnd(.6, 1.8), w0: rnd(12, 24), w1: 3, v: irnd(26, 48) }); return false; } return true;
  }
  des(g, x, y) { const A = ARTE.bichos.caramelo[this.an], im = folha('b_caramelo'); if (!im) return; const l = A[dir8(this.ang)], s = l[this.q % l.length] || l[0], f = this.f(); for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) desCor(g, im, s, meio(x) + a, meio(y) + b, this.claro, .55 * f); g.globalAlpha = .95 * f; des(g, im, s, meio(x), meio(y)); desCor(g, im, s, meio(x), meio(y), this.cor, .46 * f); g.globalAlpha = 1; }
}
