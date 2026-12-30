'use strict';
/* ============================================================
   PESCA: peixes da Amazônia, varas, iscas, cardumes e álbum.
   Para mudar chance, tamanho ou força, mexa nos números daqui.
   ============================================================ */
const RARIDADE = [
  { nome: 'Comum', cor: '#a89a72', peso: 60, xp: 7 }, { nome: 'Incomum', cor: '#6fa63c', peso: 24, xp: 14 }, { nome: 'Raro', cor: '#3f97d0', peso: 8.5, xp: 28 },
  { nome: 'Muito raro', cor: '#a35fd6', peso: 3.2, xp: 55 }, { nome: 'Lendário', cor: '#e0981c', peso: 1.1, xp: 120 }
];
/* zonas da água, na mesma numeração do mapa */
const ZONA = ['', 'Beira do lago', 'Lago fundo', 'Brejo', 'Igarapé', 'Rio grande', 'Igapó', 'Lagoa da Iara', 'Cachoeira'];
/* cm: menor e maior; kg: peso do maior. forca: briga. zonas: onde aparece e quanto. jeito: salta, corre ou pesa */
const PEIXES = [
  { id: 'lambari', nome: 'Lambari', rar: 0, cm: [6, 17], kg: .08, forca: .5, v: 3, zonas: { 1: 1.4, 2: .5, 4: 1.6, 8: .8, 3: .4 }, d: 'Pequeno, prateado e curioso. Também serve de isca viva.' },
  { id: 'jaraqui', nome: 'Jaraqui', rar: 0, cm: [15, 35], kg: .9, forca: .7, v: 4, zonas: { 5: 1.2, 4: .8, 1: .6, 6: .5 }, d: 'Cauda listrada. Dizem que quem come jaraqui não sai mais daqui.' },
  { id: 'tamuata', nome: 'Tamuatá', rar: 0, cm: [10, 24], kg: .3, forca: .55, v: 4, zonas: { 3: 1.8, 6: .7, 1: .3 }, d: 'Couraça de placas. Anda no seco de uma poça para outra.' },
  { id: 'acari', nome: 'Acari-bodó', rar: 0, cm: [18, 45], kg: 1.1, forca: .75, v: 5, zonas: { 8: 1.6, 4: 1, 5: .6 }, d: 'Gruda na pedra com a boca de ventosa.' },
  { id: 'traira', nome: 'Traíra', rar: 0, cm: [18, 60], kg: 3.4, forca: .95, v: 6, zonas: { 3: 1.6, 6: .8, 1: .7, 7: .5 }, d: 'Peixe de brejo, cheio de dente. Espera parada e dá o bote.', jeito: 'salta' },
  { id: 'curimata', nome: 'Curimatã', rar: 0, cm: [20, 50], kg: 3, forca: .85, v: 6, zonas: { 5: 1.2, 2: .9, 1: .4 }, d: 'Come lodo do fundo e viaja em cardume enorme.' },
  { id: 'piranha', nome: 'Piranha-vermelha', rar: 1, cm: [12, 48], kg: 3.6, forca: 1.05, v: 11, zonas: { 6: 1.6, 5: .8, 3: .7, 2: .6, 1: .4 }, d: 'Barriga de brasa e dente de navalha. Cuidado ao tirar do anzol.', jeito: 'salta' },
  { id: 'cardinal', nome: 'Tetra-cardinal', rar: 1, cm: [2, 5], kg: .002, forca: .35, v: 14, zonas: { 4: 1.8, 7: 1.4 }, d: 'Uma faísca azul e vermelha na água escura do igarapé.' },
  { id: 'matrinxa', nome: 'Matrinxã', rar: 1, cm: [25, 62], kg: 4.6, forca: 1.1, v: 12, zonas: { 8: 2, 4: 1, 5: .5 }, d: 'Gosta de fruta que cai na correnteza.', jeito: 'salta' },
  { id: 'tucunare', nome: 'Tucunaré-açu', rar: 1, cm: [30, 99], kg: 12.2, forca: 1.25, v: 13, zonas: { 2: 1.8, 6: .8, 7: .4, 1: .25 }, d: 'Olho falso na cauda para enganar o inimigo. Dá a melhor moqueca.', jeito: 'salta' },
  { id: 'aruana', nome: 'Aruanã', rar: 2, cm: [40, 112], kg: 5.6, forca: 1.2, v: 26, zonas: { 6: 2, 7: .5, 1: .3 }, d: 'O macaco-d’água: salta mais de um metro para pegar besouro no galho.', jeito: 'salta' },
  { id: 'disco', nome: 'Acará-disco', rar: 2, cm: [8, 20], kg: .3, forca: .6, v: 34, zonas: { 7: 2.6, 4: .5 }, d: 'Redondo como um prato pintado. O rei da lagoa.' },
  { id: 'cachorra', nome: 'Peixe-cachorra', rar: 2, cm: [35, 115], kg: 17, forca: 1.4, v: 28, zonas: { 8: 2.4, 5: .8 }, d: 'As presas de baixo atravessam o focinho quando ela fecha a boca.', jeito: 'salta' },
  { id: 'tambaqui', nome: 'Tambaqui', rar: 2, cm: [35, 108], kg: 40, forca: 1.45, v: 30, zonas: { 6: 1.8, 2: .9, 5: .5 }, d: 'Quebra semente de seringueira com os dentes.', jeito: 'pesa' },
  { id: 'surubim', nome: 'Surubim', rar: 2, cm: [45, 130], kg: 20, forca: 1.4, v: 28, noite: 1, zonas: { 5: 2, 2: .4, 6: .4 }, d: 'Bagre rajado que caça no escuro.', jeito: 'corre' },
  { id: 'pirarara', nome: 'Pirarara', rar: 3, cm: [50, 135], kg: 44, forca: 1.6, v: 60, zonas: { 5: 1.8, 6: .7 }, d: 'Cauda cor de arara e uma tosse grossa quando sai da água.', jeito: 'pesa' },
  { id: 'poraque', nome: 'Poraquê', rar: 3, cm: [70, 230], kg: 20, forca: 1.35, v: 58, noite: 1, zonas: { 6: 1.6, 3: 1.2, 4: .4 }, d: 'Dá choque de derrubar cavalo. Não segure com a mão molhada.', jeito: 'corre' },
  { id: 'dourada', nome: 'Dourada', rar: 3, cm: [60, 192], kg: 40, forca: 1.65, v: 62, zonas: { 5: 2 }, d: 'Viaja milhares de quilômetros, do mar até os Andes.', jeito: 'corre' },
  { id: 'jau', nome: 'Jaú', rar: 3, cm: [50, 145], kg: 50, forca: 1.7, v: 64, noite: 1, zonas: { 8: 1.8, 5: 1 }, d: 'Mora no poço mais fundo, debaixo da queda.', jeito: 'pesa' },
  { id: 'pirarucu', nome: 'Pirarucu', rar: 4, cm: [80, 300], kg: 200, forca: 1.8, v: 110, zonas: { 2: 6, 6: 2.4, 7: 1.4 }, d: 'O gigante de escama vermelha. Sobe para respirar.', jeito: 'pesa' },
  { id: 'piraiba', nome: 'Piraíba', rar: 4, cm: [100, 360], kg: 200, forca: 1.95, v: 130, noite: 1, zonas: { 5: 4 }, d: 'O tubarão do rio. Já puxou canoa com pescador dentro.', jeito: 'corre' }
];
const PEIXE = {}; for (const p of PEIXES) { PEIXE[p.id] = p; ITENS[p.id] = { nome: p.nome, tipo: 'peixe', v: p.v, d: p.d }; }
/* os lendários não entram em receita de "peixe qualquer" */
const comum = p => p.rar < 4, ordemPeixe = PEIXES.filter(comum).sort((a, b) => a.v - b.v);
/* varas: só mudam a aparência */
const VARAS = {
  vara1: { nome: 'Vara de bambu', d: 'A que o Tião emprestou e nunca pediu de volta.', como: 'Você já tem.' },
  vara2: { nome: 'Vara de paxiúba', d: 'Madeira escura, anéis de latão e molinete.', como: 'A Jaci vende, na Praia do Boto.', preco: 90 },
  vara3: { nome: 'Vara de penas', d: 'Penas vermelhas, azuis e amarelas perto da mão.', como: 'Pesque 8 espécies.', ok: () => especies() >= 8 },
  vara4: { nome: 'Vara de barro pintado', d: 'Faixas de barro, branco e preto do cabo à ponta.', como: 'Pesque 14 espécies.', ok: () => especies() >= 14 },
  vara5: { nome: 'Vara do Boitatá', d: 'Um fio de fogo sobe enrolado nela. Clareia a água à noite.', como: 'Pesque um peixe lendário.', ok: () => PEIXES.some(p => p.rar === 4 && S.album[p.id]) }
};
const ISCAS = { nenhuma: { nome: 'Sem isca', raro: 1, tempo: 1 }, isca: { nome: 'Isca', raro: 1.9, tempo: .55 }, iscaviva: { nome: 'Isca viva', raro: 3.2, tempo: .7 } };
const especies = () => PEIXES.filter(p => S.album[p.id]).length;
const medida = cm => cm >= 100 ? (cm / 100).toFixed(2).replace('.', ',') + ' m' : (cm < 10 ? cm.toFixed(1).replace('.', ',') : Math.round(cm)) + ' cm';
const pesoTxt = kg => kg >= 10 ? kg.toFixed(1).replace('.', ',') + ' kg' : kg >= 1 ? kg.toFixed(2).replace('.', ',') + ' kg' : kg >= .01 ? Math.round(kg * 1000) + ' g' : (kg * 1000).toFixed(1).replace('.', ',') + ' g';
const zonaEm = (x, y) => { const i = clamp(x >> 5, 0, MAPA.W / 32 - 1), j = clamp(y >> 5, 0, MAPA.H / 32 - 1), z = +MAPA.zonas[j * (MAPA.W / 32) + i]; if (z) return z; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = +MAPA.zonas[(j + b) * (MAPA.W / 32) + i + a]; if (q) return q; } return 1; };

/* ------------------------ Cardumes: sombras que nadam perto de você ------------------------ */
const Cardumes = {
  l: [],
  tick() {
    if (J.t % 60 === 0) { this.l = this.l.filter(c => dist(c.x, c.y, P.x, P.y) < 620); if (this.l.length < 4) for (let i = 0; i < 26; i++) { const x = P.x + rnd(-1, 1) * 330, y = P.y + rnd(-1, 1) * 260, d = dist(x, y, P.x, P.y); if (d < 50 || this.l.some(c => dist(c.x, c.y, x, y) < 130)) continue; let ok = M.agua(x, y); for (let a = 0; a < 8 && ok; a++) ok = M.agua(x + Math.cos(a * PI / 4) * 24, y + Math.sin(a * PI / 4) * 18); if (!ok || [1700, 3500, 3330].some(p => Math.abs(x - p) < 40) && false) continue; this.nascer(x, y); break; } }
    this.l = this.l.filter(c => { c.t++; if (c.t % 5 === 0 && c.grande && chance(.3)) part(c.x + rnd(-8, 8), c.y + rnd(-5, 5), { vz: .1, g: 0, cor: '#cfe8ec', v: 18, r: 1 }); if (c.t % 150 === c.fase) onda(c.x + rnd(-10, 10), c.y + rnd(-6, 6), c.grande ? 14 : 8, '#8ab4b8'); return c.t < c.v && c.n > 0; });
  },
  nascer(x, y) { const grande = chance(ehNoite() ? .24 : .15), k = grande ? 1 : irnd(4, 7); this.l.push({ x, y, t: 0, v: irnd(2200, 5200), n: grande ? 1 : irnd(2, 4), grande, fase: irnd(0, 149), p: Array.from({ length: k }, () => ({ a: rnd(TAU), r: grande ? 12 : rnd(6, 20), v: rnd(.012, .024) * (chance(.5) ? 1 : -1) * (grande ? .6 : 1), t: grande ? 13 : rnd(4, 6.5) })) }); },
  perto(x, y) { return this.l.find(c => dist(c.x, c.y, x, y) < 46); },
  des(g, X, Y, W, H) { g.fillStyle = ehNoite() ? '#000204' : '#02070c'; for (const c of this.l) { if (c.x < X - 40 || c.x > X + W + 40 || c.y < Y - 40 || c.y > Y + H + 40) continue; g.globalAlpha = .56 * Math.min(1, c.t / 60, (c.v - c.t) / 60); for (const f of c.p) { const a = f.a + J.t * f.v, x = c.x - X + Math.cos(a) * f.r, y = c.y - Y + Math.sin(a) * f.r * .62, d = a + (f.v > 0 ? PI / 2 : -PI / 2), dx = Math.cos(d), dy = Math.sin(d) * .7, m = Math.sin(J.t * .2 + f.a * 9) * .3; g.beginPath(); g.ellipse(x, y, f.t, f.t * .36, Math.atan2(dy, dx), 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - dx * f.t * .8, y - dy * f.t * .8); g.lineTo(x - (dx - dy * (.5 + m)) * f.t * 1.5, y - (dy + dx * (.5 + m)) * f.t * 1.5); g.lineTo(x - (dx + dy * (.5 - m)) * f.t * 1.5, y - (dy - dx * (.5 - m)) * f.t * 1.5); g.fill(); } } g.globalAlpha = 1; }
};

/* ------------------------ A pescaria ------------------------ */
const Pesca = {
  on: 0, est: '', t: 0, alc: 66,
  agua() { for (const d of [26, 36, 46]) { const x = P.x + Math.cos(P.ang) * d, y = P.y + Math.sin(P.ang) * d * .9; if (M.agua(x, y)) return true; } return false; },
  pontoDe(d) { const a = P.ang; while (d > 20 && !M.agua(P.x + Math.cos(a) * d, P.y + Math.sin(a) * d * .9)) d -= 4; return d <= 20 ? null : [P.x + Math.cos(a) * d, P.y + Math.sin(a) * d * .9]; },
  iscaAtual() { const q = S.isca || 'isca'; return q !== 'nenhuma' && qtd(q) ? q : S.isca === 'nenhuma' ? 'nenhuma' : qtd('isca') ? 'isca' : 'nenhuma'; },
  comecar() { if (!this.pontoDe(66)) return; this.alc = 66; this.on = 1; P.vx = P.vy = 0; P.muda('pesca'); const seg = I.tecla.usar || I.toque.ataque || I.ctrl.usar || I.rato.ataque; I.novos.clear(); this.ir(seg ? 'mira' : 'lanca'); if (!seg) this.lancar(); },
  lancar() { const q = this.pontoDe(this.alc); if (!q) return this.parar(); [this.bx, this.by] = q; this.zona = zonaEm(this.bx, this.by); this.isca = this.iscaAtual(); this.card = null; this.ir('lanca'); Som.fx('corte', .5); },
  ir(e) { this.est = e; this.t = 0; }, parar(msg) { this.on = 0; if (msg) UI.aviso(msg); if (P.est === 'pesca') P.muda('livre'); },
  /* chance de cada espécie aqui e agora */
  tabela(z = this.zona, isca = this.isca, card = this.card) { const n = ehNoite(), k = ISCAS[isca].raro * (usaAm('a_anzol') ? 1.5 : 1) * (1 + hb('peixeR')) * (card ? card.grande ? 3.4 : 1.6 : 1); return PEIXES.map(p => [p, RARIDADE[p.rar].peso * (p.zonas[z] || 0) * (p.rar >= 2 ? k : p.rar === 1 ? 1 + (k - 1) * .5 : card && card.grande ? .4 : 1) * (p.noite ? (n ? 1.7 : .35) : 1)]); },
  sortear() { const q = this.tabela(); let r = rnd(q.reduce((a, b) => a + b[1], 0)); for (const [p, w] of q) if ((r -= w) <= 0) return p; return PEIXES[0]; },
  tamanho(p) { let t = Math.pow(rnd(), this.card ? 1.35 : 1.8); if (this.isca === 'iscaviva') t = Math.max(t, Math.pow(rnd(), 1.8)); const cm = lerp(p.cm[0], p.cm[1], t); return { t, cm, kg: p.kg * Math.pow(cm / p.cm[1], 3.04) * rnd(.92, 1.06) }; },
  tick() {
    this.t++; const ap = I.ap.usar || I.ap.ataque, seg = I.seg.usar || I.seg.ataque; if (I.ap.esquiva || I.ap.aparar || I.ap.pausa) return this.parar();
    if (this.est === 'mira') { this.alc = Math.min(132, 50 + this.t * 1.5); const m = I.mover(); if (m[0] || m[1]) { const a = Math.atan2(m[1], m[0]); P.ang += clamp(difAng(a, P.ang), -.05, .05); } if (!seg) { if (this.t < 10) this.alc = 66; this.lancar(); } return; }
    if (this.est !== 'lanca' && this.est !== 'briga') { const m = I.mover(); if (m[0] || m[1]) return this.parar(); }
    if (this.est === 'lanca') { if (this.t === 24) { Som.fx('boia'); onda(this.bx, this.by, 12, '#a8c8cc'); this.card = Cardumes.perto(this.bx, this.by); this.ir('espera'); this.quando = irnd(90, 260) * ISCAS[this.isca].tempo * (this.card ? .5 : 1); if (this.card) { UI.aviso(this.card.grande ? 'Tem sombra grande rondando a boia.' : 'Bem no meio do cardume.', '#a8dce0'); } } return; }
    if (this.est === 'espera') { if (this.t % 70 === 0) onda(this.bx, this.by, 9, '#7a9a9c'); if (ap && this.t > 12) return this.parar(); if (this.t > this.quando) { this.ir('morde'); Som.fx('fisgou'); onda(this.bx, this.by, 20, '#d8f0f0'); } return; }
    if (this.est === 'morde') {
      if (ap) { this.px = this.sortear(); this.med = this.tamanho(this.px); if (this.isca !== 'nenhuma' && !chance(hb('iscaS'))) tirar(this.isca, 1); if (this.card) this.card.n--; const f = this.f = this.px.forca * (.8 + .4 * this.med.t); this.dist = this.d0 = Math.min(112, 54 + f * 25); this.lim = this.d0 + 46; this.tensao = 26; this.arr = 0; this.prox = irnd(46, 84); this.ir('briga'); Som.fx('agua'); return; }
      if (this.t > 54) { if (this.isca !== 'nenhuma' && chance(.5)) tirar(this.isca, 1); this.parar('O peixe largou. Aperte assim que a boia afundar.'); } return;
    }
    if (this.est === 'briga') {
      const f = this.f, J_ = { salta: [26, 54, .62], corre: [60, 104, 1.25], pesa: [84, 134, 1.6] }[this.px.jeito] || [60, 120, 1];
      if (this.arr > 0) { this.arr--; if (this.t % 7 === 0) { Som.fx('agua', .4); onda(this.bx + rnd(-6, 6), this.by + rnd(-4, 4), 14, '#b8d8dc'); } if (this.px.jeito === 'salta' && this.t % 11 === 0) faiscas(this.bx, this.by, 4, 5, ['#d8f0f0', '#8ab0b4'], 1.8); } else if (--this.prox <= 0) { this.arr = Math.round(irnd(32, 50) * (.72 + f * .3) * J_[2]); this.prox = irnd(J_[0], J_[1]); }
      const lu = usa('l', 'ariranha'); if (seg) { this.tensao += (this.arr > 0 ? 1.1 + f * .8 : .28 + f * .09) * (lu ? .68 : 1) * (1 - hb('linha')); this.dist -= (this.arr > 0 ? .06 : .54) * (lu ? 1.35 : 1); if (this.t % 9 === 0) Som.fx('linha'); } else { this.tensao -= 1.6; this.dist += this.arr > 0 ? .10 + f * .06 : .04; } this.tensao = Math.max(0, this.tensao); this.bx += rnd(-1, 1) * (this.arr > 0 ? 1.4 : .3);
      if (this.tensao >= 100) { Som.fx('nao'); return this.parar('A linha arrebentou. Solte quando ele arrancar.'); } if (this.dist > this.lim) return this.parar('Ele fugiu. Puxe quando a linha acalmar.');
      if (this.dist <= 0) this.pegou();
    }
  },
  pegou() {
    const p = this.px, m = this.med, R = RARIDADE[p.rar], a = S.album[p.id], novo = !a, rec = !novo && m.cm > (a.cm || 0), gig = m.t > .86; S.album[p.id] = { n: (a ? a.n : 0) + 1, cm: Math.max(m.cm, a ? a.cm || 0 : 0), kg: Math.max(m.kg, a ? a.kg || 0 : 0) };
    ganhar(p.id, 1); ganharXP(R.xp * (.8 + .5 * m.t) + (novo ? 12 + p.rar * 8 : 0)); if (gig) { S.moedas += p.v * 2; } Som.fx(novo || p.rar > 1 ? 'item' : 'pega'); faiscas(this.bx, this.by, 4, 16 + p.rar * 5, ['#d8f0f0', '#8ab0b4'], 2.6);
    const s = ARTE.ui['i_' + p.id], x0 = this.bx, y0 = this.by, x1 = P.x, y1 = P.y; J.fx.push({ t: 0, d: 34, cima: (g, x, X, Y) => { const k = x.t / 34, px = lerp(x0, x1, k), py = lerp(y0, y1, k) - Math.sin(k * PI) * 54 - k * 26; g.save(); g.translate(Math.round(px - X), Math.round(py - Y)); g.rotate(Math.sin(x.t * .5) * .35 + .4); pintar(g, Img.icones, s, -s[2] / 2, -s[3] / 2); g.restore(); } });
    UI.peixe(p, m, { novo, rec, gig, n: especies() }); this.parar(); if (p.id === 'poraque') { P.hp = Math.max(1, P.hp - 9); P.flash = 10; tremer(4); Som.fx('aparar'); faiscas(P.x, P.y, 20, 20, ['#ffffa0', '#a8f0ff', '#ffffff'], 3, { brilha: 1 }); UI.aviso('O poraquê deu choque!'); } if (p.id === 'piranha' && chance(.3)) { P.hp = Math.max(1, P.hp - 4); P.flash = 8; UI.aviso('A piranha mordeu seu dedo!'); }
    if (p.id === 'pirarucu' && !S.miss.peixe && S.etapa >= 4) S.miss.peixe = 'ativa'; this.premios(); Historia.marcas(); UI.sujo = 1; salvar();
  },
  premios() { for (const v in VARAS) if (VARAS[v].ok && !S.varas.includes(v) && VARAS[v].ok()) { S.varas.push(v); UI.achado(v, VARAS[v].nome, 'Vara nova. Troque no caderno, em Pesca.'); } },
  pose() { if (this.est === 'mira') return ['c', 0]; if (this.est === 'lanca') return ['c', quadroH(9, this.t / 26)]; return ['pesca', this.est === 'briga' && (I.seg.usar || I.seg.ataque) || this.est === 'morde' ? 1 : 0]; },
  linha(g, x, y) {
    if (S.vara === 'vara5' && J.t % 4 === 0) part(P.x + x - (P.x - camQ(cam.x)), P.y, { z: P.y - camQ(cam.y) - y, vz: .35, g: -.004, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), v: 24, brilha: 1 });
    if (this.est === 'mira') { const q = this.pontoDe(this.alc); if (q) { const a = q[0] - camQ(cam.x), b = q[1] - camQ(cam.y), bom = Cardumes.perto(q[0], q[1]); g.strokeStyle = bom ? '#ffe08a' : 'rgba(232,240,230,.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(a, b, 9 + Math.sin(J.t * .2), 5.6, 0, 0, TAU); g.stroke(); g.setLineDash([2, 5]); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + a) / 2, Math.min(y, b) - 18, a, b); g.stroke(); g.setLineDash([]); } return; }
    if (this.est === 'lanca' && this.t < 14) return; const af = this.est === 'morde' || this.est === 'briga' ? 3 : Math.sin(J.t * .07), k = this.est === 'briga' ? clamp(this.dist / this.d0, .15, 1.2) : 1, bx = P.x + (this.bx - P.x) * k - camQ(cam.x), by = P.y + (this.by - P.y) * k - camQ(cam.y) + af; g.strokeStyle = 'rgba(232,226,200,.75)'; g.lineWidth = .8; g.beginPath(); g.moveTo(x, y); const fr = this.est === 'briga' && this.tensao > 40 ? 2 : 16; g.quadraticCurveTo((x + bx) / 2, (y + by) / 2 + fr, bx, by); g.stroke();
    if (this.est !== 'briga') { g.fillStyle = '#e8e0c8'; g.fillRect(bx - 1, by - 1, 3, 2); g.fillStyle = '#c23a28'; g.fillRect(bx - 1, by - 3, 3, 2); } else { const t = 5 + this.med.t * 5 + this.px.rar * 1.6; g.globalAlpha = .5; g.fillStyle = '#02070c'; g.beginPath(); g.ellipse(bx + Math.sin(J.t * .13) * 4, by + 2, t, t * .4, Math.sin(J.t * .09) * .5, 0, TAU); g.fill(); g.globalAlpha = 1; }
  },
  hud(f, kz, k = kz) {
    if (!this.on) return; const X = (P.x - cam.x) * kz, Y = (P.y - cam.y - 54) * kz - 8 * k; f.textAlign = 'center'; f.lineJoin = 'round'; const t = (s, y, c, z) => { f.font = `${z * k}px Bahiana, sans-serif`; f.lineWidth = 3 * k; f.strokeStyle = '#12100c'; f.strokeText(s, X, y); f.fillStyle = c; f.fillText(s, X, y); };
    if (this.est === 'mira') { t(Cardumes.perto(...(this.pontoDe(this.alc) || [0, 0])) ? 'Solte no cardume!' : 'Solte para lançar', Y, '#e8f0e0', 15); return; } if (this.est === 'espera') { if (this.t < 90) t(ZONA[this.zona], Y, '#b8dce0', 15); return; } if (this.est === 'morde') { t('Fisgue!', Y, '#ffd84a', 22); return; }
    if (this.est === 'briga') { const w = 92 * k, x = X - w / 2, y = Y; f.fillStyle = '#12100c'; f.fillRect(x - 2 * k, y - 2 * k, w + 4 * k, 12 * k); f.fillStyle = '#3a3226'; f.fillRect(x, y, w, 4 * k); f.fillStyle = this.tensao > 75 ? '#e0482c' : this.tensao > 50 ? '#e0a030' : '#7ab04a'; f.fillRect(x, y, w * this.tensao / 100, 4 * k); f.fillStyle = '#22343a'; f.fillRect(x, y + 5 * k, w, 3 * k); f.fillStyle = '#8ad0d8'; f.fillRect(x, y + 5 * k, w * clamp(1 - this.dist / this.lim, 0, 1), 3 * k); t(this.arr > 0 ? 'Solte!' : 'Puxe!', y - 8 * k, this.arr > 0 ? '#ff8a60' : '#c8f090', 18); }
  },
  /* página do caderno */
  pagina() {
    const n = especies(), fig = (p, z) => { const s = ARTE.peixes[p.id], W = Img.peixes.width / DEN; return `<i class="px ${S.album[p.id] ? '' : 'nada'}" style="width:${s[2] * z}px;height:${s[3] * z}px;background-size:${W * z}px auto;background-position:${-s[0] * z}px ${-s[1] * z}px"></i>`; };
    const at = this.iscaAtual(); return `<h3 class="s">Varas <small>Só mudam a aparência.</small></h3><div class="varas">${Object.entries(VARAS).map(([v, q]) => { const t = S.varas.includes(v), on = S.vara === v; return `<button class="vara ${on ? 'on' : ''}" data-f="vara" data-v="${v}" data-k="v${v}" ${t ? '' : 'disabled'}>${ic(v, 1.75)}<b>${q.nome}</b><small>${t ? (on ? 'Em uso' : 'Usar') : q.como}</small></button>`; }).join('')}</div>
    <h3 class="s">Isca <small>A isca melhor atrai peixe raro.</small></h3><div class="lin3">${Object.entries(ISCAS).map(([i, q]) => `<button class="bt ${at === i ? '' : 'claro'}" data-f="iscaSel" data-v="${i}" data-k="i${i}" ${i === 'nenhuma' || qtd(i) ? '' : 'disabled'}>${q.nome}${i === 'nenhuma' ? '' : ' (' + qtd(i) + ')'}</button>`).join('')}</div>
    <h3 class="s">Álbum <small>${n} de ${PEIXES.length} espécies</small></h3><div class="album">${PEIXES.map(p => { const a = S.album[p.id], R = RARIDADE[p.rar], z = Object.entries(p.zonas).sort((a, b) => b[1] - a[1]).slice(0, 2).map(e => ZONA[e[0]]).join(' e '); return `<div class="peixe" style="--r:${R.cor}"><div class="q">${fig(p, 1)}</div><b>${a ? esc(p.nome) : '???'}</b><em>${R.nome}</em><small>${a ? (a.cm ? `Maior: ${medida(a.cm)}, ${pesoTxt(a.kg)}` : 'Sem medida ainda') : `De ${medida(p.cm[0])} a ${medida(p.cm[1])}`}</small><small>${z}${p.noite ? ', à noite' : ''}</small></div>`; }).join('')}</div>`;
  }
};
