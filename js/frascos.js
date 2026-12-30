'use strict';
/* ============================================================
   PLANTAS E FRASCOS: herbário, garrafadas, arremesso, dardos,
   lâminas e os bichos novos da Amazônia
   ============================================================ */
/* tipo: cura ou veneno. uso: o que a tradição conta. serve: para que serve no jogo */
const HERB = {
  andiroba: { nome: 'Andiroba', sci: 'Carapa guianensis', tipo: 'cura', uso: 'Da semente sai um óleo amargo, usado em massagem e para afastar mosquito.', serve: 'Garrafada de andiroba', onde: 'Solta pela mata, mais na lagoa' },
  copaiba: { nome: 'Copaíba', sci: 'Copaifera', tipo: 'cura', uso: 'O óleo dourado escorre do tronco furado. Na tradição, cuida de ferida e inflamação.', serve: 'Bálsamo de copaíba', onde: 'Seringal, cachoeira, grota e Mata Virada' },
  unha: { nome: 'Unha-de-gato', sci: 'Uncaria tomentosa', tipo: 'cura', uso: 'Cipó que sobe nas árvores com ganchos iguais a garras.', serve: 'Garrafada forte', onde: 'Clareira da Mãe, toca, campina e Mata Virada' },
  guarana: { nome: 'Guaraná', sci: 'Paullinia cupana', tipo: 'cura', uso: 'O fruto parece um olho. A semente tem mais cafeína que o café.', serve: 'Tônico de guaraná', onde: 'Seringal Velho e derrubada' },
  jambu: { nome: 'Jambu', sci: 'Acmella oleracea', tipo: 'cura', uso: 'Folha do tacacá. Deixa a boca dormente e formigando.', serve: 'Tintura de jambu', onde: 'Perto do acampamento, da praia e do seringal' },
  sangue: { nome: 'Sangue-de-dragão', sci: 'Croton lechleri', tipo: 'cura', uso: 'Árvore de seiva vermelha, passada em corte para fechar.', serve: 'Seiva rubra', onde: 'Perto da água' },
  curare: { nome: 'Curare', sci: 'Strychnos toxifera', tipo: 'veneno', uso: 'Cipó dos dardos de caça. A presa para de se mexer.', serve: 'Frasco e dardo de curare', onde: 'Mata Virada, ipês e ruínas' },
  timbo: { nome: 'Timbó', sci: 'Deguelia utilis', tipo: 'veneno', uso: 'Raiz batida na água para atordoar peixe.', serve: 'Frasco e dardo de timbó', onde: 'Igarapé, brejo e cachoeira' },
  comigo: { nome: 'Comigo-ninguém-pode', sci: 'Dieffenbachia seguine', tipo: 'veneno', uso: 'Bonita e perigosa: a seiva trava a boca. Muita gente planta na porta contra mau-olhado.', serve: 'Frasco pegajoso', onde: 'Sombra da mata, em todo canto' },
  aninga: { nome: 'Aninga', sci: 'Montrichardia linifera', tipo: 'veneno', uso: 'Cresce com o pé na água. A seiva queima a pele.', serve: 'Frasco corrosivo', onde: 'Igapó, brejo e lagoa' },
  acacu: { nome: 'Açacu', sci: 'Hura crepitans', tipo: 'veneno', uso: 'Tronco de espinhos e leite que cega. O fruto seco explode sozinho.', serve: 'Frasco de açacu', onde: 'Capela, tapera e campina' },
  trombeta: { nome: 'Toé', sci: 'Brugmansia suaveolens', tipo: 'veneno', uso: 'A trombeteira, plantada há muito tempo na Amazônia ocidental. Faz ver o que não existe.', serve: 'Frasco de toé', onde: 'Tapera, campina, capela e grota' }
};
for (const k in HERB) { const h = HERB[k]; ITENS[k] = { nome: h.nome, tipo: 'planta', v: h.tipo === 'cura' ? 6 : 7, d: `${h.uso} Usada em: ${h.serve}.` }; }
Object.assign(ITENS, {
  cuia: { nome: 'Cabaça', tipo: 'material', v: 3, d: 'Fruto da cuieira. Seca e furada, vira frasco.' },
  pedraraio: { nome: 'Pedra-de-raio', tipo: 'material', v: 25, d: 'Dizem que cai do céu com o trovão. Leva uma arma até o nível 5.' },
  p_andiroba: { nome: 'Garrafada de andiroba', tipo: 'comida', v: 20, d: 'Cura 75 de vida na hora.', cura: 75, som: 'cura' },
  p_copaiba: { nome: 'Bálsamo de copaíba', tipo: 'comida', v: 22, d: 'Cura 150 aos poucos e tira o veneno.', regen: 150, antidoto: 1, som: 'cura' },
  p_unha: { nome: 'Garrafada forte', tipo: 'comida', v: 38, d: 'Unha-de-gato e mel. Cura 170 de vida na hora.', cura: 170, som: 'cura' },
  p_guarana: { nome: 'Tônico de guaraná', tipo: 'comida', v: 26, d: 'Por 45 segundos você gasta 70% menos fôlego e corre mais.', folego: 100, efeito: ['guarana', 45], som: 'cura' },
  p_jambu: { nome: 'Tintura de jambu', tipo: 'comida', v: 24, d: 'Adormece a dor: você leva 35% menos dano por 1 minuto.', efeito: ['jambu', 60], som: 'cura' },
  p_sangue: { nome: 'Seiva rubra', tipo: 'comida', v: 30, d: 'Cura 40. Por 40 segundos, cada golpe seu devolve um pouco de vida.', cura: 40, efeito: ['sangue', 40], som: 'cura' },
  f_timbo: { nome: 'Frasco de timbó', tipo: 'frasco', v: 18, d: 'Solta uma nuvem roxa que envenena quem estiver dentro por 5 segundos.' },
  f_curare: { nome: 'Frasco de curare', tipo: 'frasco', v: 22, d: 'Paralisa os inimigos em volta por 3 segundos. Chefes, por pouco tempo.' },
  f_aninga: { nome: 'Frasco corrosivo', tipo: 'frasco', v: 20, d: 'Queima e amolece a defesa: o alvo leva 40% mais dano por 8 segundos.' },
  f_acacu: { nome: 'Frasco de açacu', tipo: 'frasco', v: 24, d: 'Explode no impacto e joga todos para longe.' },
  f_comigo: { nome: 'Frasco pegajoso', tipo: 'frasco', v: 18, d: 'Deixa uma poça de seiva. Quem pisa anda na metade da velocidade.' },
  f_trombeta: { nome: 'Frasco de toé', tipo: 'frasco', v: 26, d: 'Confunde: por 7 segundos os bichos atacam uns aos outros.' },
  dardo: { nome: 'Dardo', tipo: 'municao', v: 1, d: 'Munição da zarabatana.' },
  dardoC: { nome: 'Dardo de curare', tipo: 'municao', v: 4, d: 'Metade das vezes paralisa. A zarabatana usa primeiro, se tiver.' },
  dardoT: { nome: 'Dardo de timbó', tipo: 'municao', v: 4, d: 'Sempre envenena.' }
});
RECEITAS.push(
  { id: 'dardo', onde: 'mao', q: 12, p: { galho: 1, fibra: 2 } },
  { id: 'espada1', onde: 'bancada', q: 1, p: { ferro: 6, madeira: 2, couro: 2 } }, { id: 'espada2', onde: 'bancada', q: 1, p: { ferro: 10, presa: 5, curare: 3, couro: 3 } }, { id: 'zarab1', onde: 'bancada', q: 1, p: { madeira: 3, fibra: 4, couro: 1 } }, { id: 'zarab2', onde: 'bancada', q: 1, p: { madeira: 5, fibra: 8, lume: 3, couro: 2 } },
  { id: 'p_andiroba', onde: 'pilao', q: 1, p: { cuia: 1, andiroba: 2, erva: 1 } }, { id: 'p_copaiba', onde: 'pilao', q: 1, p: { cuia: 1, copaiba: 2, urucum: 1 } }, { id: 'p_unha', onde: 'pilao', q: 1, p: { cuia: 1, unha: 2, mel: 1 } }, { id: 'p_guarana', onde: 'pilao', q: 1, p: { cuia: 1, guarana: 3 } }, { id: 'p_jambu', onde: 'pilao', q: 1, p: { cuia: 1, jambu: 3 } }, { id: 'p_sangue', onde: 'pilao', q: 1, p: { cuia: 1, sangue: 2, pitanga: 2 } },
  { id: 'f_timbo', onde: 'pilao', q: 2, p: { cuia: 2, timbo: 2 } }, { id: 'f_curare', onde: 'pilao', q: 2, p: { cuia: 2, curare: 2 } }, { id: 'f_aninga', onde: 'pilao', q: 2, p: { cuia: 2, aninga: 2 } }, { id: 'f_acacu', onde: 'pilao', q: 2, p: { cuia: 2, acacu: 2, pedra: 2 } }, { id: 'f_comigo', onde: 'pilao', q: 2, p: { cuia: 2, comigo: 2 } }, { id: 'f_trombeta', onde: 'pilao', q: 2, p: { cuia: 2, trombeta: 2, lume: 1 } },
  { id: 'dardoC', onde: 'pilao', q: 8, p: { dardo: 8, curare: 1 } }, { id: 'dardoT', onde: 'pilao', q: 8, p: { dardo: 8, timbo: 1 } }
);
const plantasVistas = () => Object.keys(HERB).filter(k => S.herb[k]).length;
const poderFrasco = () => (16 + S.nivel * 2.4) * J.C.inst * (1 + hb('dFra'));

/* ------------------------ Frascos ------------------------ */
const FRASCOS = {
  f_timbo: { cor: ['#a870e8', '#7038b0', '#e0c0ff'], cai(x, y) { J.proj.push(new Nevoa(x, y, 58 * J.C.area, 300, this.cor, e => { e.envenenar(); ferir(e, 0, { direto: poderFrasco() * .22, tipo: 'veneno' }); }, 28)); } },
  f_curare: { cor: ['#48d0a0', '#1c8a68', '#b8ffe0'], cai(x, y) { emVolta(x, y, 54 * J.C.area, e => { ferir(e, 0, { direto: poderFrasco() * .4, tipo: 'veneno' }); paralisar(e, 180); }); } },
  f_aninga: { cor: ['#e8f048', '#b0b818', '#ffffc0'], cai(x, y) { emVolta(x, y, 54 * J.C.area, e => { e.frac = 1.4; e.fracT = 480; texto(e.x, e.y - e.alt - 8, 'Corroído', '#f0f070'); ferir(e, 0, { direto: poderFrasco() * 1.1, tipo: 'acido' }); }); } },
  f_acacu: { cor: ['#ff8a28', '#d0480c', '#ffe090'], cai(x, y) { Som.fx('tremor'); Som.fx('fogo'); tremer(6); parar(3); onda(x, y, 70 * J.C.area, '#ffb060'); faiscas(x, y, 8, 34, this.cor, 4, { brilha: 1 }); poeira(x, y, 16, 2.4); emVolta(x, y, 64 * J.C.area, e => { const a = Math.atan2(e.y - y, e.x - x); e.kx += Math.cos(a) * 7 / (e.peso || 1); e.ky += Math.sin(a) * 6 / (e.peso || 1); ferir(e, 0, { direto: poderFrasco() * 2.5, tipo: 'explosao' }); if (!e.morto && !e.mestre) e.atordoar(36); }); } },
  f_comigo: { cor: ['#74c848', '#3a8a24', '#c8f8a0'], cai(x, y) { J.proj.push(new Nevoa(x, y, 66 * J.C.area, 480, this.cor, e => { e.lentoT = 60; }, 10, 1)); } },
  f_trombeta: { cor: ['#f090c0', '#c04a88', '#ffe0f0'], cai(x, y) { emVolta(x, y, 60 * J.C.area, e => { if (e.mestre) e.atordoar(60); else { e.confT = 420; e.notar(1); } texto(e.x, e.y - e.alt - 8, 'Confuso', '#ffb0d8'); }); } }
};
const frascoAtual = () => S.frasco && qtd(S.frasco) ? S.frasco : Object.keys(FRASCOS).find(f => qtd(f)) || null;
function paralisar(e, n) { if (e.morto || e.caido) return; if (e.mestre) n *= .35; e.atordoar(n); e.paral = J.t + n; texto(e.x, e.y - e.alt - 8, 'Paralisado', '#7af0c8'); faiscas(e.x, e.y, e.alt * .5, 12, ['#48d0a0', '#b8ffe0'], 1.6, { g: 0, brilha: 1 }); }
function trocarFrasco() { const l = Object.keys(FRASCOS).filter(f => qtd(f)); if (!l.length) { UI.aviso('Nenhum frasco na bolsa.'); return; } S.frasco = l[(l.indexOf(frascoAtual()) + 1) % l.length]; Som.fx('abre'); texto(P.x, P.y - 50, ITENS[S.frasco].nome, '#f0e4c0'); UI.sujo = 1; }
function emVolta(x, y, r, fn) { for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, x, y) < r + e.r) { e.notar(1); fn(e); } }
/* de onde o frasco sai e onde cai: no mouse, no inimigo mais perto ou à frente */
function miraFrasco() {
  if (I.miraRato > 0 && !I.usaToque) { const [x, y] = doMundo(I.mx, I.my), a = Math.atan2(y - P.y, x - P.x), d = clamp(dist(x, y, P.x, P.y), 34, 210); return [P.x + Math.cos(a) * d, P.y + Math.sin(a) * d]; }
  let m = null, md = 1e9; for (const e of J.bichos) { if (e.morto || oculto(e) || e.B.foge && !e.viu) continue; const d = dist(e.x, e.y, P.x, P.y); if (d > 210) continue; const q = d + Math.abs(difAng(Math.atan2(e.y - P.y, e.x - P.x), P.ang)) * 60; if (q < md) { md = q; m = e; } } return m ? [m.x, m.y] : [P.x + Math.cos(P.ang) * 110, P.y + Math.sin(P.ang) * 96];
}
Jogador.prototype.jogar = function () { if (this.frT > J.t) return; const f = frascoAtual(); if (!f) { UI.aviso(S.obras.pilao ? 'Sem frasco. Faça no pilão do acampamento.' : 'Você não tem frasco. Construa o pilão no acampamento.'); Som.fx('nao'); this.frT = J.t + 40; return; } const [x, y] = miraFrasco(); this.ang = Math.atan2(y - this.y, x - this.x); this.fr = { f, x, y }; this.muda('joga'); };
Jogador.prototype.e_joga = function () { this.andar(.5); this.ang = Math.atan2(this.fr.y - this.y, this.fr.x - this.x); if (this.t === 9) { const q = this.fr; if (qtd(q.f)) { if (!chance(hb('fraS'))) tirar(q.f, 1); Som.fx('esquiva'); J.proj.push(new Frasco(this.x + Math.cos(this.ang) * 10, this.y, q.x, q.y, q.f)); this.frT = J.t + 34; } } if (this.t > 20) this.muda('livre'); };
class Frasco {
  constructor(x, y, tx, ty, f) { Object.assign(this, { x, y, x0: x, y0: y, tx, ty, f, t: 0, n: Math.round(clamp(dist(x, y, tx, ty) / 5.4, 12, 40)), z: 24 }); }
  tick() { const k = ++this.t / this.n; this.x = lerp(this.x0, this.tx, k); this.y = lerp(this.y0, this.ty, k); this.z = 24 * (1 - k) + Math.sin(k * PI) * 44; const C = FRASCOS[this.f]; if (J.t % 2 === 0) part(this.x, this.y, { z: this.z, g: .02, cor: C.cor[0], v: 16, r: 1 }); if (k < 1) return true; Som.fx('pedra'); Som.fx('agua', .8); faiscas(this.tx, this.ty, 4, 18, [...C.cor, '#94682e'], 2.6); onda(this.tx, this.ty, 40, C.cor[0]); C.cai(this.tx, this.ty); return false; }
  des(g, x, y) { const s = ARTE.ui['i_' + this.f]; g.save(); g.translate(Math.round(x), Math.round(y - this.z)); g.rotate(this.t * .34); pintar(g, Img.icones, s, -11, -11, 22, 22); g.restore(); }
}
/* nuvem ou poça que age em quem está dentro */
class Nevoa {
  constructor(x, y, r, v, cor, fn, cada, poca) { Object.assign(this, { x, y, r, v, cor, fn, cada, poca, t: 0, b: Array.from({ length: 18 }, (_, i) => [rnd(TAU), Math.sqrt((i + .5) / 18) * r * .82, rnd(.34, .52) * r, rnd(.004, .012) * (chance(.5) ? 1 : -1)]) }); this.k = poca ? -1e9 : y; }
  tick() { this.t++; if (this.t % this.cada === 0) for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, this.x, this.y) < this.r + e.r * .5) this.fn(e); if (!this.poca && this.t % 5 === 0) { const a = rnd(TAU), q = Math.sqrt(rnd()) * this.r; part(this.x + Math.cos(a) * q, this.y + Math.sin(a) * q * .66, { z: rnd(0, 10), vz: rnd(.1, .4), g: 0, cor: escolha(this.cor), v: 40, r: 2, some: 1 }); } return this.t < this.v; }
  des(g, x, y) { const f = Math.min(1, this.t / 18, (this.v - this.t) / 50); if (this.poca) { g.globalAlpha = .5 * f; g.fillStyle = this.cor[1]; g.beginPath(); g.ellipse(x, y, this.r, this.r * .62, 0, 0, TAU); g.fill(); g.globalAlpha = .4 * f; g.fillStyle = this.cor[0]; for (const [a, q, r] of this.b) { g.beginPath(); g.ellipse(x + Math.cos(a) * q, y + Math.sin(a) * q * .62, r * .5, r * .28, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; return; } for (const [a, q, r, v] of this.b) { const A = a + this.t * v, h = halo(this.cor[0]); const px = x + Math.cos(A) * q, py = y + Math.sin(A) * q * .62 - 9 + Math.sin(this.t * .03 + a) * 2; g.globalAlpha = .3 * f; g.fillStyle = this.cor[1]; g.beginPath(); g.ellipse(px, py, r * .62, r * .42, 0, 0, TAU); g.fill(); g.globalAlpha = .42 * f; g.drawImage(h, px - r, py - r * .8, r * 2, r * 1.5); } g.globalAlpha = 1; }
}

/* ------------------------ Zarabatana e lâmina de luz ------------------------ */
const dardoAtual = () => ['dardoC', 'dardoT', 'dardo'].find(d => qtd(d)) || null;
class Dardo {
  constructor(x, y, a, id, tipo, mult = 1) { Object.assign(this, { x, y, a, id, tipo, mult, t: 0, v: 7.4, n: Math.round(ARMAS[id].alc * ((usa('e', 'harpia') ? 1.25 : 1) + hb('alcance')) / 7.4) }); }
  tick() { this.t++; for (let i = 0; i < 2; i++) { this.x += Math.cos(this.a) * this.v / 2; this.y += Math.sin(this.a) * this.v / 2; for (const e of J.bichos) if (!e.morto && !oculto(e) && dist(e.x, e.y, this.x, this.y) < e.r + 5) { ferir(e, this.mult, { A: ARMAS[this.id], id: this.id, tipo: 'dardo', emp: .4, silencio: 1 }); if (!e.morto) { if (this.veneno) venenoForte(e); else if (this.tipo === 'dardoT') e.envenenar(); if (this.tipo === 'dardoC' && chance(.5)) paralisar(e, 110); } return false; } if (M.solido(this.x, this.y) && !M.agua(this.x, this.y)) { Som.fx('crava', .5); return false; } } return this.t < this.n; }
  des(g, x, y) { sombraTiro(g, x, y, this.a, 6); desTiro(g, TIROS[this.tipo] ? this.tipo : 'dardo', x, y - 26 + this.t * .25, this.a); }
}
function soprar(n, abre, mult) { const id = armaAtual(), t = dardoAtual(); if (!t) return false; const x = P.x + Math.cos(P.ang) * 16, y = P.y + Math.sin(P.ang) * 13; Som.fx('flecha', .5); for (let i = 0; i < n; i++) J.proj.push(new Dardo(x, y, P.ang + (n > 1 ? (i / (n - 1) - .5) * abre : 0), id, t, mult)); faiscas(x, y, 28, 4, ['#f0ead0'], 1); return t; }
Jogador.prototype.e_sopra = function () { this.andar(.55); this.ang = this.mira(); if (this.t === 5) { const t = soprar(1, 0, 1); if (t) tirar(t, 1); } const n = Math.round((S.armas[armaAtual()].n >= 3 ? 11 : 14) / Arm.ritmo()); if (this.t > 7 && this.consome('esquiva') && this.esquivar()) return; if (this.t >= n && this.consome('ataque')) { this.atacar(0); return; } if (this.t > n + 2) this.muda(I.seg.ataque ? 'carrega' : 'livre'); };
/* corte que voa: golpe mestre da espada */
class Lamina {
  constructor(x, y, a, id, mult) { Object.assign(this, { x, y, a, id, mult, t: 0, ac: new Set() }); }
  tick() { this.t++; this.x += Math.cos(this.a) * 6; this.y += Math.sin(this.a) * 5.4; luz(this.x, this.y - 16, 70, '#c8ecff', .9); if (this.t % 2 === 0) part(this.x + rnd(-10, 10), this.y + rnd(-8, 8), { z: 16, g: 0, cor: escolha(['#c8ecff', '#ffffff']), v: 16, brilha: 1 }); for (const e of J.bichos) if (!e.morto && !this.ac.has(e) && !oculto(e) && dist(e.x, e.y, this.x, this.y) < e.r + 22) { this.ac.add(e); ferir(e, this.mult, { A: ARMAS[this.id], id: this.id, tipo: 'golpe', emp: 2 }); } return this.t < 32 && !(M.solido(this.x, this.y) && !M.agua(this.x, this.y)); }
  des(g, x, y) { const k = 1 - this.t / 32; g.globalAlpha = .85 * k + .1; g.fillStyle = '#e8f8ff'; g.save(); g.translate(x, y - 16); g.rotate(this.a); g.beginPath(); g.ellipse(0, 0, 9, 25, 0, -PI / 2, PI / 2); g.ellipse(-5, 0, 7, 22, 0, PI / 2, -PI / 2, true); g.fill(); g.restore(); g.globalAlpha = 1; }
}

/* ------------------------ Bichos novos ------------------------ */
/* o jacaré espera debaixo da água, perto da margem */
function porNaAgua(e) { let m = null, md = 1e9; for (let i = 0; i < 24; i++) for (let d = 18; d < 110; d += 8) { const a = i / 24 * TAU, x = e.x + Math.cos(a) * d, y = e.y + Math.sin(a) * d; if (d >= md || !M.agua(x, y)) continue; let ok = true; for (let k = 0; k < 6 && ok; k++) ok = M.agua(x + Math.cos(k) * 15, y + Math.sin(k) * 11); if (ok) { md = d; m = [x, y]; } } e.lx = e.x; e.ly = e.y; if (m) { [e.wx, e.wy] = m; e.x = m[0]; e.y = m[1]; e.agua = 1; e.alfa = .28; } }
function desEnxame(e, g, x, y) { const n = 20, conf = e.confT > 0, par = e.tonto > 0; g.globalAlpha = .16; g.fillStyle = '#000'; g.beginPath(); g.ellipse(x, y, 13, 5, 0, 0, TAU); g.fill(); g.globalAlpha = 1; for (let i = 0; i < n; i++) { const a = (par ? 0 : J.t * (.08 + i % 5 * .02)) + i * 2.4 + e.cx, r = 7 + (i * 7 % 14), X = x + Math.cos(a) * r, Y = y - (par ? 5 : 24) + Math.sin(a * 1.31) * r * (par ? .2 : .75), v = Math.cos(a) > 0 ? 1 : -1; if (!par) { g.globalAlpha = .62; g.fillStyle = '#eef6f6'; g.beginPath(); g.ellipse(X - .6 * v, Y - 1.7, 2.1, 1 + (J.t + i & 1) * .7, -.5 * v, 0, TAU); g.fill(); g.globalAlpha = 1; } g.fillStyle = '#17110a'; g.beginPath(); g.ellipse(X, Y, 3.3, 1.9, 0, 0, TAU); g.fill(); g.fillStyle = conf ? '#f0a0c8' : i % 3 ? '#f0b428' : '#e0801c'; g.beginPath(); g.ellipse(X, Y, 2.7, 1.35, 0, 0, TAU); g.fill(); g.fillStyle = '#2a1a08'; g.fillRect(X - 1.1 * v - .35, Y - 1.2, .7, 2.4); g.fillRect(X + .2 * v - .35, Y - 1.3, .7, 2.6); g.fillStyle = '#7a2c12'; g.beginPath(); g.arc(X + 2.6 * v, Y, 1.05, 0, TAU); g.fill(); } if (e.flash > 0) { g.globalAlpha = .5; g.drawImage(halo('#ffffff'), x - 22, y - 46, 44, 44); g.globalAlpha = 1; } }
Object.assign(IA, {
  anta(e, d) { fugir(e, d, 230); },
  jacare(e, d) {
    if (e.agua) {
      if (e.est === 'vaga') { e.an = 'nada'; e.q = (J.t / 34 + e.cx | 0) % 2; e.alfa = lerp(e.alfa, d < 190 ? .5 : .28, .03); if (d < 300) e.ang += clamp(difAng(e.aP, e.ang), -.02, .02); if (J.t % 80 === (e.cx | 0) % 80) onda(e.x, e.y, 16, '#8ab4b8'); return; }
      if (e.est === 'luta') { let ok = null; const a = Math.atan2(P.y - e.y, P.x - e.x); if (P.naAgua && d < 150 && e.cd <= 0) ok = [P.x - Math.cos(a) * 14, P.y - Math.sin(a) * 11]; for (let q = 14; q < 150; q += 6) { const x = e.x + Math.cos(a) * q, y = e.y + Math.sin(a) * q; if (M.livre(x, y, 11, e)) { ok = [x, y]; break; } } if (!ok || d > 170) { e.viu = 0; e.muda('vaga'); return; } e.alvoT = ok; e.muda('p_emerge'); Som.fx('agua'); return; }
      if (e.est === 'p_emerge') { e.ang = e.aP; e.an = 'nada'; e.q = 1; e.alfa = lerp(e.alfa, .95, .12); e.aviso = 1; e.treme = 1; if (e.t % 6 === 0) onda(e.x, e.y, 22, '#d8f0f0'); if (e.t > 30) { e.aviso = e.treme = 0; e.ox = e.x; e.oy = e.y; e.bt = 0; e.alfa = 1; e.muda('emerge'); Som.fx('agua', 1.4); Som.fx('rosna'); faiscas(e.x, e.y, 6, 22, ['#d8f0f0', '#8ab0b4'], 3.4); } return; }
      if (e.est === 'emerge') { const k = Math.min(1, e.t / 18); e.an = 'bote'; e.q = 1; e.x = lerp(e.ox, e.alvoT[0], k); e.y = lerp(e.oy, e.alvoT[1], k); e.z = Math.sin(k * PI) * 13; if (!e.bt && d < 34) { e.bt = 1; P.recebe(e.dano * 1.15, e, { empurra: 6 }); } if (e.t >= 18) { e.z = 0; if (M.agua(e.x, e.y)) { onda(e.x, e.y, 34, '#d8f0f0'); Som.fx('agua'); e.alfa = .5; e.cd = 90; e.muda('luta'); return; } e.agua = 0; e.cd = 46; poeira(e.x, e.y, 14, 2); tremer(3); desentalar(e, e.r); e.muda('luta'); } } return;
    }
    e.firme = 1; if (e.lx === undefined) { e.lx = e.x; e.ly = e.y; } if (e.est === 'vaga') e.muda('volta'); if (!e.viu && e.est === 'luta' || dist(e.x, e.y, e.lx, e.ly) > 300 && e.est === 'luta') { e.viu = 0; e.muda('volta'); }
    if (e.est === 'volta') { e.anda(Math.atan2(e.ly - e.y, e.lx - e.x), e.vel); if (dist(e.x, e.y, e.lx, e.ly) < 20 || e.t > 500) { if (e.wx) { onda(e.wx, e.wy, 30, '#d8f0f0'); Som.fx('agua', .6); e.x = e.wx; e.y = e.wy; e.agua = 1; } e.viu = 0; e.hp = e.max; e.muda('vaga'); } return; }
    const da = Math.abs(difAng(e.aP, e.ang)); // vira devagar: dá para atacar pelo lado
    if (e.est === 'luta') { if (e.cd <= 0) { if (d < 78 && da < .6) { e.muda('p_bote'); return; } if (d < 54 && da > 1.0) { e.muda('p_rabo'); return; } } e.ang += clamp(difAng(e.aP, e.ang), -.034, .034); if (d > 50) e.anda(e.ang, e.vel * (d > 120 ? 1.5 : 1)); else { e.an = da > .4 ? 'anda' : 'para'; if (e.an === 'anda') { e.af += .1; e.q = Math.floor(e.af) % 8; } else e.q = 0; } return; }
    if (e.est === 'p_bote') { e.ang += clamp(difAng(e.aP, e.ang), -.03, .03); e.an = 'bote'; e.q = 0; e.aviso = 1; if (e.t === 3) Som.fx('rosna', .8); if (e.t > 27) { e.aviso = 0; e.bt = 0; e.muda('bote'); Som.fx('pesado'); } return; }
    if (e.est === 'bote') { e.an = 'bote'; e.q = e.t < 13 ? 1 : 2; if (e.t < 13) mover(e, Math.cos(e.ang) * 5.2, Math.sin(e.ang) * 4.7); if (!e.bt && e.t > 1 && e.t < 15 && d < 40 && da < .8) { e.bt = 1; P.recebe(e.dano * 1.2, e, { empurra: 5 }); } if (e.t === 13) { Som.fx('madeira'); tremer(2); } if (e.t > 44) { e.cd = irnd(46, 90); e.muda('luta'); } return; }
    if (e.est === 'p_rabo') { e.an = 'rabo'; e.q = 0; e.aviso = 1; if (e.t > 22) { e.aviso = 0; e.bt = 0; e.muda('rabo'); Som.fx('pesado', 1.3); onda(e.x, e.y, 62); poeira(e.x, e.y, 12, 2); } return; }
    if (e.est === 'rabo') { e.an = 'rabo'; e.q = e.t < 6 ? 1 : e.t < 14 ? 2 : 0; if (!e.bt && e.t < 11 && d < 60 && da > .6) { e.bt = 1; P.recebe(e.dano, e, { empurra: 8 }); } if (e.t > 34) { e.cd = irnd(40, 80); e.muda('luta'); } }
  },
  aranha(e, d) {
    if (e.est === 'vaga') { if ((J.t / 90 + e.cx | 0) % 3) { e.an = 'para'; e.q = 0; } else e.vagar(.8); return; } if (!e.viu || e.longe()) { e.viu = 0; e.muda('vaga'); return; } if (P.tochaT > 0 && d < 66 && e.est === 'luta') { e.anda(e.aP + PI, e.vel); return; }
    if (e.est === 'luta') { if (e.cd <= 0) { if (d < 104) { e.muda('p_pulo'); return; } if (d < 200) { e.muda('p_teia'); return; } } if ((J.t + (e.cx | 0)) % 70 < 38) { if (d > 60) e.anda(e.aP + e.lado * .5, e.vel); else e.anda(e.aP + PI + e.lado * .9, e.vel * .9, 0); } else { e.an = 'para'; e.q = 0; e.ang = e.aP; } return; }
    if (e.est === 'p_pulo') { e.ang = e.aP; e.an = 'bote'; e.q = 0; e.aviso = 1; if (e.t === 2) Som.fx('silvo'); if (e.t > 23) { e.aviso = 0; e.bt = 0; e.muda('pulo'); } return; }
    if (e.est === 'pulo') { e.an = 'bote'; e.q = 1; e.z = Math.sin(Math.min(1, e.t / 16) * PI) * 20; if (e.t < 16) mover(e, Math.cos(e.ang) * 5.4, Math.sin(e.ang) * 4.9); if (!e.bt && e.t > 6 && d < 20) { e.bt = 1; P.recebe(e.dano, e, { veneno: 1, empurra: 2.5 }); } if (e.t === 16) { e.z = 0; poeira(e.x, e.y, 5); } if (e.t > 34) { e.cd = irnd(60, 110); e.lado *= -1; e.muda('luta'); } return; }
    if (e.est === 'p_teia') { e.ang = e.aP; e.an = 'bote'; e.q = 0; e.aviso = 1; if (e.t > 24) { e.aviso = 0; Som.fx('flecha', .7); J.proj.push(new BolaFogo(e.x + Math.cos(e.ang) * 10, e.y + Math.sin(e.ang) * 8, e.ang, e.dano * .45, e, { v: 3.4, cor: ['#e8e8dc', '#b8b8ac', '#ffffff'], efeito: 'lento', z: 10 })); e.cd = irnd(80, 140); e.muda('luta'); } }
  },
  macaco(e, d) {
    if (e.est === 'vaga') { e.vagar(.9); if (e.an === 'come') e.an = 'para'; return; } if (!e.viu || d > 330) { e.viu = 0; e.muda('vaga'); return; }
    if (e.est === 'luta') { if (d < 86) e.anda(e.aP + PI + e.lado * .5, e.vel * 1.1); else if (d > 190) e.anda(e.aP, e.vel); else if ((J.t + (e.cx | 0)) % 130 < 70) e.anda(e.aP + e.lado * 1.5, e.vel * .8); else { e.an = 'para'; e.q = Math.floor(J.t / 12) % 3; e.ang = e.aP; } if (e.cd <= 0 && d < 220 && d > 60) e.muda('p_joga'); return; }
    if (e.est === 'p_joga') { e.ang = e.aP; e.an = 'bote'; e.q = 0; e.aviso = 1; if (e.t === 2) Som.fx('latido', .5); if (e.t > 20) { e.aviso = 0; const x1 = P.x + P.vx * 22 + rnd(-8, 8), y1 = P.y + P.vy * 22 + rnd(-6, 6), x0 = e.x, y0 = e.y; Som.fx('esquiva', .7); J.fx.push({ t: 0, d: 34, cima(g, q, X, Y) { const k = q.t / 34, x = lerp(x0, x1, k) - X, y = lerp(y0, y1, k) - Y - Math.sin(k * PI) * 58 - 12 * (1 - k); g.fillStyle = '#1a100a'; g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.fill(); g.fillStyle = '#8e5a2c'; g.beginPath(); g.arc(x - .6, y - .8, 3.2, 0, TAU); g.fill(); g.fillStyle = '#d8a868'; g.fillRect(x - 2, y - 2.4, 1.6, 1.6); } }); area(x1, y1, 15, 34, () => { Som.fx('madeira', .8); faiscas(x1, y1, 4, 9, ['#8e5a2c', '#d8a868', '#5a3418'], 2.2); if (dist(P.x, P.y, x1, y1) < 19) P.recebe(e.dano, e, { x: x1, y: y1, empurra: 2 }); }, '#d89040'); e.cd = irnd(70, 120); e.muda('luta'); } }
  },
  marimbondo(e, d) {
    e.z = 0; if (e.est === 'vaga') { const a = J.t * .012 + e.cx; e.x = lerp(e.x, e.cx + Math.cos(a) * 26, .04); e.y = lerp(e.y, e.cy + Math.sin(a * 1.3) * 18, .04); e.fome = 0; return; }
    e.fome = (e.fome || 0) + 1; if (!e.viu || e.fome > 900 || dist(e.x, e.y, e.cx, e.cy) > 460) { e.viu = 0; if (dist(e.x, e.y, e.cx, e.cy) < 30) { e.muda('vaga'); return; } const a = Math.atan2(e.cy - e.y, e.cx - e.x); e.x += Math.cos(a) * 1.4; e.y += Math.sin(a) * 1.3; return; }
    const foge = P.tochaT > 0 && d < 84, a = e.aP + (foge ? PI : Math.sin(J.t * .11 + e.cx) * .8), v = e.vel * (e.presoT > 0 ? 0 : e.lentoT > 0 ? .5 : 1) * (d < 14 && !foge ? .2 : 1); e.x += Math.cos(a) * v; e.y += Math.sin(a) * v * .92; if (J.t % 40 === 0 && d < 200) Som.fx('silvo', .25); if (e.cd <= 0 && d < 18 && !foge) { e.cd = 62; P.recebe(e.dano, e, { semAparar: 1, empurra: .6 }); }
  }
});
/* o macaco não morre: larga o que tem e some no mato */
function fugiuMacaco(e) { e.morto = 1; e.sumiu = 1; Som.fx('folha'); for (let i = 0; i < 16; i++) part(e.x + rnd(-10, 10), e.y, { z: rnd(0, 24), vx: rnd(-1.4, 1.4), vz: rnd(0, 1.4), g: .03, cor: escolha(FOLHAS_COR), r: 2, v: 40 }); texto(e.x, e.y - e.alt, 'Fugiu!', '#f0d890'); ganharXP(e.B.xp * (e.forte ? 1.4 : 1)); Historia.matou(e); for (const [i, p] of [['pitanga', .8], ['guarana', .5], ['andiroba', .4], ['cuia', .4]]) if (chance(p)) J.caido.push(new Solto(i, e.x + rnd(-14, 14), e.y + rnd(-8, 8), irnd(1, 2))); return true; }

/* ------------------------ Página do caderno ------------------------ */
const ervasProntas = () => !!(S.obras.pilao && plantasVistas() >= 4 && S.flags.fezGarrafada);
function paginaPlantas() {
  const n = plantasVistas(), bloco = t => Object.entries(HERB).filter(([, h]) => h.tipo === t).map(([k, h]) => { const v = S.herb[k]; return `<div class="erva ${v ? '' : 'nada'}"><div class="q">${ic(k, 2)}</div><div><b>${v ? esc(h.nome) : '???'}</b>${v ? `<em>${esc(h.sci)}</em>` : ''}<small>${v ? esc(h.uso) : 'Ainda não encontrada.'}</small><small>${v ? `Serve para: ${esc(h.serve)}. Na bolsa: ${qtd(k)}.` : ''}</small><small>Onde: ${esc(h.onde)}</small></div></div>`; }).join('');
  return `<h3 class="s">Medicinais <small>${n} de ${Object.keys(HERB).length} plantas no herbário. Viram garrafadas de cura no pilão.</small></h3><div class="ervas">${bloco('cura')}</div><h3 class="s">Venenosas <small>Viram frascos de arremesso e dardos.</small></h3><div class="ervas">${bloco('veneno')}</div><p class="nota">Nomes e usos vêm da tradição popular e só valem para o jogo. Na vida real, não use planta nenhuma sem orientação de um profissional de saúde.</p>`;
}
