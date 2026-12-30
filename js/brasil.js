'use strict';
/* ============================================================
   BRASIL: o mundo tem a forma do país. Norte e Centro-Oeste abertos, as outras três regiões atrás da divisa.
   aqui ficam as regiões, os painéis, os bichos que só enfeitam e o caminho da ponte
   ============================================================ */
const REGIAO = {
  norte: { nome: 'Norte', bioma: 'Amazônia', aberta: 1, c: [-58, .75], fauna: 'Onça, boto, arara, jacaré, sucuri e pirarucu', flora: 'Sumaúma, açaí, vitória-régia, guaraná e andiroba', arte: [['m', 'mae', -68.1, -1.6, 60], ['b', 'onca', -69.6, -7.2, 50], ['m', 'aca1', -62.3, 2.5, 48], ['e', 'guara', -51.6, 2.3, 32], ['m', 'arv4', -52.9, .9, 44], ['m', 'fun2', -62.6, -11.6, 46]] },
  oeste: { nome: 'Centro-Oeste', bioma: 'Cerrado e Pantanal', aberta: 1, c: [-54.2, -12.5], fauna: 'Lobo-guará, tamanduá, ema, sucuarana, capivara e tuiuiú', flora: 'Ipê, buriti, pequi, lobeira e carandá', arte: [['m', 'ipe1', -47.9, -13.6, 42], ['e', 'tuiuiu', -59.2, -15.4, 38], ['b', 'lobo', -48.4, -17.3, 42], ['m', 'bur1', -46.9, -15.6, 42]] },
  nordeste: { nome: 'Nordeste', bioma: 'Caatinga', c: [-41.2, -7.9], fauna: ['jegue', 'carcara', 'tatubola'], flora: ['mand2', 'xiq0', 'palf0', 'coroa', 'umbu', 'carn1'], nomes: 'Jegue, carcará e tatu-bola. Mandacaru, xique-xique, palma, coroa-de-frade, umbuzeiro e carnaúba', arte: [['m', 'mand2', -44, -5.2, 50], ['e', 'jegue', -38.6, -5.7, 46], ['m', 'juaz', -39.6, -11.6, 44], ['m', 'mand0', -36.9, -8.4, 42], ['e', 'carcara', -43.4, -11.7, 32]] },
  sudeste: { nome: 'Sudeste', bioma: 'Mata Atlântica', c: [-45.2, -20.2], fauna: ['mico', 'tucano', 'quati'], flora: ['paub', 'quar', 'juc', 'sama0', 'brome', 'heli'], nomes: 'Mico-leão-dourado, tucano e quati. Pau-brasil, quaresmeira, palmito-juçara, samambaiaçu, bromélia e helicônia', arte: [['m', 'quar', -41.7, -17.6, 42], ['e', 'tucano', -48.9, -21.7, 34], ['e', 'mico', -42.3, -21.6, 28], ['m', 'sama0', -46.6, -23.3, 34]] },
  sul: { nome: 'Sul', bioma: 'Araucárias e Pampa', c: [-52.4, -27.4], fauna: ['gralha', 'graxaim'], flora: ['arau0', 'arau2', 'erva', 'butia', 'pluma0'], nomes: 'Gralha-azul e graxaim. Araucária, erva-mate, butiá e capim-dos-pampas', arte: [['m', 'arau0', -50.5, -25.2, 50], ['m', 'arau1', -53.2, -25.0, 44], ['e', 'gralha', -53.6, -28.5, 32], ['m', 'pluma0', -53.8, -31.6, 30]] }
};
// quem mora do lado, em letra apagada no papel
const VIZINHOS = [['Venezuela', -66.8, 5.2], ['Colômbia', -73, 1.2], ['Peru', -73.4, -12.2], ['Bolívia', -64.4, -17.2], ['Paraguai', -59.1, -23.6], ['Argentina', -61.4, -29.4], ['Uruguai', -56, -32.6], ['Suriname', -56, 3.9], ['Guiana', -58.9, 5.6]];
const PAINEL = {
  ne: [['', 'NORDESTE. Uma tábua pregada por cima diz: estrada fechada.'], ['heroi', 'Do outro lado o chão racha e o mandacaru floresce. Um dia eu passo.']],
  se: [['', 'SUDESTE. Os troncos no meio da estrada ainda soltam seiva.'], ['heroi', 'Mata fechada, morro atrás de morro. Dá para ouvir tucano daqui. Um dia eu passo.']],
  sul: [['', 'SUL. A balsa está amarrada, sem balseiro.'], ['heroi', 'Do outro lado tem pinheiro de braço aberto. Quando a balsa sair, eu vou.']],
  ponte: [['', 'CENTRO-OESTE, do outro lado do rio. Ponte do Araguaia: passe um cavalo de cada vez.']],
  ponte2: [['', 'NORTE, do outro lado do rio. Aqui acaba o capim e começa a mata.']]
};
const Brasil = {
  /* ---------- por onde se passa de uma região para a outra ---------- */
  ponte: { x: 2720, n: 3206, s: 3650 },
  passagem([x, y]) {
    const q = this.ponte, sul = v => v > 3420; if (sul(y) === sul(P.y)) return null; const em = Math.abs(P.x - q.x) < 16 && P.y > q.n - 14 && P.y < q.s + 14;
    return sul(y) ? em ? [q.x, q.s + 40] : [q.x, q.n] : em ? [q.x, q.n - 40] : [q.x, q.s];
  },
  naPonte: (x, y) => Math.abs(x - 2720) < 14 && y > 3206 && y < 3636 || y > 5130 && y < 5158 && x > 1676 && x < 1830 || Math.abs(x - 3290) < 14 && y > 6872 && y < 6970,
  alvos(c) { for (const [x, y, k] of MAPA.placas) { const t = PAINEL[k.replace(/\d$/, k.startsWith('ponte') ? '$&' : '')]; if (t && Math.abs(x - P.x) < 90 && Math.abs(y - P.y) < 90) c(x, y + 10, 58, 'Ler o painel', () => UI.falar(t), null, 8); } },
  regiaoEm(x, y) { const R = MAPA.arte.regioes; for (const k in R) for (const l of R[k]) { let d = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [e, f] = l[j]; if (b > y !== f > y && x < (e - a) * (y - b) / (f - b) + a) d = !d; } if (d) return k; } return null; },
  /* ---------- bichos de enfeite: param, olham em volta, e a ave voa quando alguém chega perto ---------- */
  bichos: null,
  prep() { this.bichos = MAPA.enfeite.map(([n, x, y, z], i) => ({ n, x, y, z: z || 0, z0: z || 0, x0: x, y0: y, i, d: i * 7 % 3 ? 1 : 0, est: 'para', t: i * 37 % 240 })); },
  tick() {
    if (!this.bichos) this.prep(); const lx = Tela.VW / 2 + 260, ly = Tela.VH / 2 + 260;
    for (const e of this.bichos) {
      if (Math.abs(e.x - P.x) > lx || Math.abs(e.y - P.y) > ly) { if (e.est !== 'para') Object.assign(e, { est: 'para', x: e.x0, y: e.y0, z: e.z0 }); continue; } e.t++;
      if (e.est === 'para') { if (e.t % 260 === 0 && chance(.4)) e.d ^= 1; if (REGIOES.enf[e.n].voa && dist(e.x, e.y, P.x, P.y) < 92) { e.est = 'voa'; e.t = 0; const a = Math.atan2(e.y - P.y, e.x - P.x); e.vx = Math.cos(a) * 2.3; e.vy = Math.sin(a) * 1.3 - .5; e.d = e.vx > 0 ? 1 : 0; if (Math.abs(e.vx) < 1) e.vx = e.d ? 1.4 : -1.4; Som.fx('asa', .6); poeira(e.x, e.y, 5, .8); for (const o of this.bichos) if (o !== e && o.est === 'para' && REGIOES.enf[o.n].voa && dist(o.x, o.y, e.x, e.y) < 130) { o.est = 'voa'; o.t = -irnd(4, 22); o.vx = e.vx * rnd(.8, 1.1); o.vy = e.vy + rnd(-.3, .3); o.d = o.vx > 0 ? 1 : 0; } } }
      else { if (e.t < 0) continue; const k = Math.min(1, e.t / 30); e.x += e.vx * k; e.y += e.vy * k; e.z = Math.min(96, e.z + 1.5 * k); if (e.t > 900) Object.assign(e, { est: 'para', x: e.x0, y: e.y0, z: e.z0, t: 0 }); }
    }
  },
  lista(l, X, Y, W, H) { if (this.bichos) for (const e of this.bichos) if (e.x > X - 90 && e.x < X + W + 90 && e.y > Y - 30 && e.y < Y + H + 170) { e.k = e.y + (e.est === 'voa' ? 120 : 0); e.des = this.des; l.push(e); } },
  des(g, x, y) { const A = REGIOES.enf[this.n], v = this.est === 'voa' && this.t >= 0, q = v ? A.voa[this.d][(this.t / 6 | 0) % 4] : A.para[this.d][((J.t + this.i * 31) / 34 | 0) % 4]; sombra(g, x, y, v ? 11 : Math.min(15, q[2] * .26)); des(g, Img.regioes, q, x, y - this.z + (v ? 40 : 0)); }
};
{ const t0 = Cerrado.tick; Cerrado.tick = function () { t0.call(this); Brasil.tick(); }; }
/* quem já jogava recebe a notícia uma vez */
{ const e0 = entrar; entrar = function (s) { e0(s); if (!S.brasil) return; delete S.brasil; if (!S.flags.comecou || S.tempo < 3600) return; setTimeout(() => { if (J.est !== 'jogo' || UI.pausa()) return; UI.falar([['', 'O mundo tomou a forma do Brasil. A Amazônia ficou no Norte, e o Cerrado desceu para o Centro-Oeste, do outro lado do rio grande.'], ...(S.vistos.vale || S.vistos.arraial ? [['', 'Sua fazenda foi junto, do jeito que você deixou.']] : []), ['heroi', 'Tem ponte nova no rio e um pântano depois do arraial. E três estradas fechadas, com painel na divisa.']], () => { UI.dica('Abra o mapa com {mapa} para ver o país inteiro.'); salvar(); }); }, 1400); }; }
