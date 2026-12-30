'use strict';
/* ============================================================
   ARMADURAS DOS BICHOS: arte, nomes e skills de Lucas Ferreira.
   Quatro peças por armadura. Cada peça tem a sua skill,
   e três do mesmo bicho já ligam o bônus do conjunto.
   As skills das luvas moram em luvas.js.
   ============================================================ */
emMedida(ARM.ui); emMedida(MONTA); emMedida(ARM.mato); Object.assign(ARTE.ui, ARM.ui); Object.assign(ARTE.mato, ARM.mato); for (const n in ARM.ui) if (n.startsWith('i_xl_')) ARM.ui[n].fl = 'icones4';
const BICHO = {
  onca: { nome: 'Onça-Pintada', tipo: 'Furtividade e crítico', cor: '#e8b04a', lugar: 'ipes', pos: [604, 452],
    e: ['Olhar da Emboscada', 9, 'Enxerga no escuro da mata, revela inimigo camuflado e dá 12% de crítico.', { crit: .12 }],
    c: ['Fúria do Predador', 17, 'Com menos de 30% de vida, o emblema ruge: enfraquece a defesa de quem está perto e você bate 25% mais forte por 8 segundos.'],
    b: ['Garras Silenciosas', 6, 'Passos sem som. {hab3}: investida curta que faz sangrar.'],
    l: ['Patas da Noite', 6, 'O golpe carregado vira três garras: acerta todos na sua frente e faz sangrar. Em quem já sangra, é sempre crítico.'],
    s: ['Emboscada', 'O primeiro golpe pelas costas, ou em quem não te viu, causa o dobro de dano.'],
    t: { e: ['Vença 12 queixadas', () => S.mortos.queixada, 12], b: ['Ofereça 8 carnes e 4 couros', { carne: 8, couro: 4 }], c: ['Vença a onça-sombra, à noite', () => S.flags.oncaMorta, 1], l: ['Acerte 12 golpes de surpresa', () => S.luv.surpresa, 12] } },
  sucuri: { nome: 'Sucuri', tipo: 'Veneno e controle', cor: '#a8a850', lugar: 'brejo', pos: [1343, 2203],
    e: ['Presas de Âmbar', 9, 'Sente o calor das criaturas atrás da vegetação. Um em cada quatro golpes envenena.'],
    c: ['Abraço Constritor', 19, 'Quem te acerta de perto fica preso pelas escamas: ataca mais devagar e recebe 35% do dano de volta.'],
    b: ['Passo Rastejante', 6, 'Anda na água rasa e na lama sem perder velocidade. Nada te prende nem te deixa lento.'],
    l: ['Bote Esmagador', 7, '{hab4}: agarra um inimigo comum e aperta por 2 segundos. Ele não se mexe. Dói o dobro se estiver envenenado.'],
    s: ['Sangue frio', 'Parte do dano que o seu veneno causa volta como vida.'],
    t: { e: ['Vença 12 cobras', () => S.mortos.cobra, 12], b: ['Ofereça 5 timbós e 6 fibras', { timbo: 5, fibra: 6 }], c: ['Vença 6 jacarés', () => S.mortos.jacare, 6], l: ['Vença 10 inimigos envenenados', () => S.luv.veneno, 10] } },
  arara: { nome: 'Arara-Vermelha', tipo: 'Mobilidade e fogo', cor: '#f05a40', lugar: 'seringal', pos: [3704, 1400],
    e: ['Grito Escarlate', 8, '{hab1}: grito em cone que corta ataques carregados e atordoa.'],
    c: ['Asas Flamejantes', 15, 'Segure {esquiva} depois da esquiva para planar, soltando penas em brasa pelo caminho.'],
    b: ['Garras de Vento', 5, 'Corre 12% mais. Aperte {esquiva} no meio da esquiva para um segundo impulso, em qualquer direção.', { vel: .12 }],
    l: ['Punhos de Brasa', 5, 'A cada 4 acertos seguidos, o próximo golpe solta um leque de penas em brasa para onde você mira.'],
    s: ['Rasante', 'Atacar logo depois de planar ou do segundo impulso explode em fogo.'],
    t: { e: ['Ofereça 8 pitangas e 4 guaranás', { pitanga: 8, guarana: 4 }], b: ['Conheça 12 lugares da mata', () => lugaresVistos(), 12], c: ['Vença 8 fogos-fátuos, à noite', () => S.mortos.fogo, 8], l: ['Vença 10 inimigos pegando fogo', () => S.luv.fogo, 10] } },
  jacare: { nome: 'Jacaré-Açu', tipo: 'Tanque pesado', cor: '#8a9a8c', lugar: 'lagoa', pos: [4094, 2120],
    e: ['Mandíbula de Ferro', 12, 'Nada te atordoa. {hab1}: investida que quebra a defesa do inimigo por 6 segundos.'],
    c: ['Couraça de Osteodermas', 26, 'Golpe físico dói 30% menos, e quem bate de perto se fura nas placas.', { vel: -.04 }],
    b: ['Âncora do Igarapé', 8, 'Ninguém te empurra. Anda na água rasa, 35% mais rápido que em terra.'],
    l: ['Giro da Morte', 10, '{hab4}: abocanha quem está na frente e rola com ele, derrubando quem está em volta. Chefe não rola, mas leva um golpe muito forte.'],
    s: ['Espera do açu', 'Parado na água, no brejo ou no igapó, você recupera vida rápido e ganha um escudo.'],
    t: { e: ['Vença 4 jacarés', () => S.mortos.jacare, 4], b: ['Ofereça 6 peixes', { $peixe: 6 }], c: ['Ofereça 10 presas e 6 couros', { presa: 10, couro: 6 }], l: ['Ofereça 12 presas, 8 couros e 4 ferros', { presa: 12, couro: 8, ferro: 4 }] } },
  harpia: { nome: 'Harpia', tipo: 'Precisão e distância', cor: '#c8ccd0', lugar: 'cachoeira', pos: [3875, 633],
    e: ['Olho da Copa', 8, 'Você enxerga mais longe. Arco, lança e zarabatana ganham 25% de alcance e 20% de dano.'],
    c: ['Vento das Alturas', 15, '{hab2}: bate as asas, empurra os inimigos e devolve projéteis.'],
    b: ['Mergulho Predatório', 5, '{hab3}: salta sobre um inimigo. O impacto é sempre crítico.'],
    l: ['Garra Certeira', 6, 'Acerto de longe marca o inimigo por 6 segundos. O próximo golpe nele dói 40% mais, e a flecha volta para a bolsa.'],
    s: ['Rapina', 'Abater um inimigo recarrega as skills de movimento e acelera seus ataques por 5 segundos.'],
    t: { e: ['Ofereça 20 flechas e 3 lumes', { flecha: 20, lume: 3 }], b: ['Espante 8 macacos-prego', () => S.mortos.macaco, 8], c: ['Conheça 16 lugares da mata', () => lugaresVistos(), 16], l: ['Acerte 20 golpes de longe', () => S.luv.longe, 20] } },
  boto: { nome: 'Boto-Cor-de-Rosa', tipo: 'Magia e ilusão', cor: '#f0a8b4', lugar: 'praia', pos: [1640, 3012],
    e: ['Encanto das Águas', 8, '{hab1}: enfeitiça um inimigo comum, que passa a atacar os outros.'],
    c: ['Manto da Pororoca', 16, 'Fogo e projétil doem 40% menos e viram fôlego. Na água, andar devagar ({lento}) faz mergulhar e sumir.'],
    b: ['Deslize Fluvial', 5, 'Anda sobre qualquer água. A esquiva vira um teleporte de névoa.'],
    l: ['Mãos de Bolha', 6, 'Aparar na hora certa prende quem atacou numa bolha por 3 segundos. Estourar a bolha com um golpe devolve fôlego.'],
    s: ['Reflexo', 'Esquivar no instante do golpe deixa um clone que atrai os inimigos e explode em água.'],
    t: { e: ['Pesque 6 espécies de peixe', () => especies(), 6], b: ['Ofereça 1 moqueca e 1 tintura de jambu', { moqueca: 1, p_jambu: 1 }], c: ['Pesque 12 espécies de peixe', () => especies(), 12], l: ['Apare 12 golpes na hora certa', () => S.luv.apara, 12] } },
  tatu: { nome: 'Tatu-Canastra', tipo: 'Defesa e exploração', cor: '#d8b078', lugar: 'campina', pos: [3909, 2981],
    e: ['Domo Blindado', 14, 'Projétil e tudo o que cai de cima doem metade.'],
    c: ['Carapaça Impenetrável', 28, 'Segurando a defesa, quase nada passa pela frente, sem gastar fôlego.', { vel: -.05 }],
    b: ['Garras Escavadoras', 9, '{hab3}: cava o chão. Acha item enterrado, abre túneis de terra fofa e faz o chão tremer.'],
    l: ['Punhos de Canastra', 10, 'O golpe carregado racha o chão em linha reta e derruba quem está nela. Pedra, ferro e madeira rendem o dobro.'],
    s: ['Bola de canastra', '{hab2}: rola blindado, atropela inimigos e quebra pedra e árvore seca.'],
    t: { e: ['Ofereça 15 pedras e 8 ferros', { pedra: 15, ferro: 8 }], b: ['Abra 8 urnas de barro', () => Object.keys(S.urnas).length, 8], c: ['Vença 8 tocossecos', () => S.mortos.toco, 8], l: ['Quebre 15 pedras, ferros ou árvores secas', () => S.luv.quebra, 15] } },
  pirarucu: { nome: 'Pirarucu', tipo: 'Resistência e água', cor: '#e07860', lugar: 'ilha', pos: [2613, 1437],
    e: ['Fôlego do Gigante', 10, 'Fôlego máximo +40, e tudo gasta 25% menos.', { fol: 40 }],
    c: ['Escamas de Aço Vivo', 23, 'Golpe físico dói 15% menos. Molhado de chuva ou de rio, a defesa sobe 25%.'],
    b: ['Impulso da Correnteza', 7, 'Anda na água rasa. {hab3}: investida de água que atravessa inimigos e deixa o chão encharcado.'],
    l: ['Mão da Enchente', 8, 'Cada golpe molha o inimigo. Molhado, ele anda 30% mais devagar e leva 20% mais dano.'],
    s: ['Pororoca', 'A cada 8 acertos seguidos, uma onda afasta todos em volta.'],
    t: { e: ['Pesque 12 peixes', () => pescados(), 12], b: ['Ofereça 5 peixes e 2 lumes', { $peixe: 5, lume: 2 }], c: ['Pesque um pirarucu', () => S.album.pirarucu ? 1 : 0, 1], l: ['Vença 10 inimigos na chuva ou com você molhado', () => S.luv.agua, 10] } },
  ariranha: { nome: 'Ariranha', tipo: 'Agilidade e matilha', cor: '#b8885c', lugar: 'igarape', pos: [2039, 2627],
    e: ['Instinto da Matilha', 8, 'Companheiros do seu lado batem 70% mais forte e correm mais.'],
    c: ['Pele Impermeável', 16, 'Veneno dura um terço do tempo, e o fôlego volta 35% mais rápido.', { folego: .35 }],
    b: ['Passo de Caça', 6, 'A esquiva corta qualquer ataque seu no meio. O último golpe da sequência dói 30% mais.'],
    l: ['Mãos de Pescador', 6, 'O golpe carregado manda o Caramelo morder o mesmo alvo na hora. Sem ele por perto, morde o espírito da ariranha. Na pesca, a linha aguenta mais e o peixe cansa mais rápido.'],
    s: ['Frenesi', 'Cada acerto seguido acelera seus ataques. Com 10, você entra em frenesi por 6 segundos.'],
    t: { e: ['Ache o Caramelo', () => S.flags.caoResolvido, 1], b: ['Pesque 20 peixes', () => pescados(), 20], c: ['Vença 8 caranguejeiras', () => S.mortos.aranha, 8], l: ['Ofereça 10 peixes e 3 iscas vivas', { $peixe: 10, iscaviva: 3 }] } },
  sapo: { nome: 'Sapo-Ponta-de-Flecha', tipo: 'Veneno e acrobacia', cor: '#58a8f0', lugar: 'virada', pos: [3510, 352],
    e: ['Glândulas Tóxicas', 8, 'Veneno não pega em você. {hab1}: dispara um dardo de veneno forte.', { imune: 1 }],
    c: ['Pele Peçonhenta', 15, 'Quem encosta ou bate em você sofre veneno forte na hora.'],
    b: ['Salto Anfíbio', 5, 'A esquiva vira um salto longo, que passa por cima de igarapé, pedra e toco.'],
    l: ['Ventosas Venenosas', 5, 'Cada golpe deixa uma dose de veneno, até 5. Na quinta, o veneno estoura e o inimigo para por 1 segundo.'],
    s: ['Névoa azul', 'Ao apanhar, a armadura solta uma nuvem que envenena e enfraquece quem está perto.'],
    t: { e: ['Ache 8 plantas do herbário', () => plantasVistas(), 8], b: ['Ofereça 3 curares e 3 timbós', { curare: 3, timbo: 3 }], c: ['Vença 16 cobras ou caranguejeiras', () => (S.mortos.cobra || 0) + (S.mortos.aranha || 0), 16], l: ['Escape de 15 golpes na esquiva', () => S.luv.esquiva, 15] } },
  tarantula: { nome: 'Tarântula-Gigante', tipo: 'Emboscada e controle', cor: '#e08048', lugar: 'toca', pos: [378, 1078],
    e: ['Olhos da Toca', 10, 'Golpe pelas costas dói 40% menos, e bicho escondido aparece. Contra-atacar depois de aparar pode paralisar.'],
    c: ['Cerdas Urticantes', 18, '{hab2}, ou apanhar de perto: solta uma nuvem que machuca e faz os inimigos errarem 4 de cada 10 golpes.'],
    b: ['Passos de Seda', 6, 'Teia e raiz não te seguram, e raiz dói bem menos. Sente no chão os passos de quem está fora da tela.', { vel: .06 }],
    l: ['Fio da Caranguejeira', 7, '{hab4}: lança um fio de teia. Inimigo leve vem até você. Inimigo pesado, árvore ou pedra puxa você.'],
    s: ['Tocaia', 'Parado 2 segundos perto do mato ou à noite, você some. O próximo ataque lança uma teia que prende e envenena.'],
    t: { e: ['Vença 8 caranguejeiras', () => S.mortos.aranha, 8], b: ['Ofereça 15 fibras e 3 comigo-ninguém-pode', { fibra: 15, comigo: 3 }], c: ['Vença 6 enxames de marimbondo', () => S.mortos.marimbondo, 6], l: ['Vença 10 inimigos presos ou atordoados', () => S.luv.preso, 10] } }
};
const N_ARM = Object.keys(BICHO).length, N_PARTE = 4, N_PECA = N_ARM * N_PARTE;
const PARTE = { e: ['capacete', 'cabeca'], c: ['peitoral', 'corpo'], l: ['luvas', 'maos'], b: ['botas', 'pes'] }, pescados = () => Object.values(S.album).reduce((a, p) => a + (p.n || 0), 0);
for (const n in BICHO) { const q = BICHO[n]; SETS['x_' + n] = { nome: q.nome, d: `${q.s[0]}. ${q.s[1]}` }; for (const k in PARTE) { const [nome, def, d, x] = q[k]; ROUPAS[`x${k}_${n}`] = { nome, slot: PARTE[k][1], def, look: k === 'e' ? 'cabelo' : 'trapos', set: 'x_' + n, arm: n, parte: k, d, ...x }; } }
const usa = (k, n) => J.C['x' + k] === n, conjunto = n => J.C.set === 'x_' + n;
const pecasDe = n => Object.keys(PARTE).filter(k => S.pecas.includes(`x${k}_${n}`));

/* ------------------------ Desenho: cada peça tem a sua folha, e só abre a que você veste ------------------------ */
const ARM_POS = {}; { let i = 0; for (const [a, n] of ARM.an) { ARM_POS[a] = [i, n]; i += n * 8; } }
for (const n in ARM.spr) for (const k in ARM.spr[n]) { const v = ARM.spr[n][k]; for (let i = 0; i < v.length; i++) v[i] /= DEN; }
function camadaArm(n, l, a, d, f) { const im = folha('arm_' + n + '_' + l), p = ARM_POS[a]; if (!im || !p) return null; const i = (p[0] + d * p[1] + Math.min(f, p[1] - 1)) * 6, v = ARM.spr[n][l]; return v ? [im, v.slice(i, i + 6)] : null; }
/* quais folhas a roupa usa. a troca só aparece quando a folha nova já abriu, para o herói não piscar */
const folhaRoupa = (id, pre, nada) => { const q = id && ROUPAS[id]; return q && q.arm ? `arm_${q.arm}_${q.parte}` : pre + (q && q.look ? q.look : nada); };
const folhasDaRoupa = q => [folhaRoupa(q.corpo, 'h_r_', 'trapos'), folhaRoupa(q.cabeca, 'h_c_', 'cabelo'), ...[q.pes, q.maos].filter(i => i && ROUPAS[i] && ROUPAS[i].arm).map(i => `arm_${ROUPAS[i].arm}_${ROUPAS[i].parte}`), ...[q.arma1, q.arma2].filter(Boolean).map(folhaArma)];
const folhaArma = w => 'h_' + w;
let _veste = null; function veste() { const q = S.eq, k = `${q.corpo}|${q.cabeca}|${q.pes}|${q.maos}`; if (!_veste || _veste.k !== k) { const l = folhasDaRoupa({ corpo: q.corpo, cabeca: q.cabeca, pes: q.pes, maos: q.maos }); if (!_veste || l.every(n => Img[n])) _veste = { k, corpo: q.corpo, cabeca: q.cabeca, pes: q.pes, maos: q.maos }; else for (const n of l) folha(n); } return _veste; }
const folhasDoHeroi = () => [...folhasDaRoupa(S.eq), ...(_veste ? folhasDaRoupa(_veste) : []), ...(P.est === 'pesca' || J.alvo && J.alvo.rot === 'Pescar' ? ['h_' + (S.vara || 'vara1')] : []), ...(P.monta || Faz.crias && Faz.crias.some(c => c.a.t === 'cavalo' && !c.fora && dist(c.x, c.y, P.x, P.y) < 460) ? ['h_monta', 'b_cavalos'] : [])];
/* o corpo, as botas, as luvas, a cabeça e a arma, nessa ordem */
function camadas(p) {
  const H = ARTE.heroi, d = p.d, a = p.an, f = p.q, v = veste(), c = v.corpo && ROUPAS[v.corpo], h = v.cabeca && ROUPAS[v.cabeca], b = v.pes && ROUPAS[v.pes], m = v.maos && ROUPAS[v.maos], l = [];
  // a cavalo: cada roupa tem a sua pose sentada, já sem o que o cavalo tapa
  if (a === 'monta') { const im = folha('h_monta'), q = n => MONTA[n] && [im, MONTA[n][d][f]]; return [q(c && c.arm ? 'xc_' + c.arm : 'r_' + (c ? c.look : 'trapos')), b && b.arm && q('xb_' + b.arm), m && m.arm && q('xl_' + m.arm), q(h && h.arm ? 'xe_' + h.arm : 'c_' + (h ? h.look : 'cabelo'))].filter(q => q && q[0] && q[1]); }
  l.push(c && c.arm ? camadaArm(c.arm, 'c', a, d, f) : [folha('h_r_' + (c ? c.look : 'trapos')), H['r_' + (c ? c.look : 'trapos')][a][d][f]]); if (b && b.arm) l.push(camadaArm(b.arm, 'b', a, d, f)); if (m && m.arm) l.push(camadaArm(m.arm, 'l', a, d, f)); l.push(h && h.arm ? camadaArm(h.arm, 'e', a, d, f) : [folha('h_c_' + (h ? h.look : 'cabelo')), H['c_' + (h ? h.look : 'cabelo')][a][d][f]]);
  return l.filter(q => q && q[0] && q[1]);
}

/* ------------------------ Água, lama e chão molhado ------------------------ */
const Rio = {
  // distância até a terra, em quadros de 8, calculada uma vez
  prof(x, y) { if (!this.m) { const w = this.w = MAPA.gw / 2, h = this.h = MAPA.gh / 2, m = this.m = new Uint8Array(w * h).fill(255), f = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!M.agua(i * 8 + 4, j * 8 + 4)) { m[j * w + i] = 0; f.push(j * w + i); } for (let i = 0; i < f.length; i++) { const c = f[i], X = c % w, Y = c / w | 0; if (m[c] > 20) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = X + a, q = Y + b; if (p < 0 || q < 0 || p >= w || q >= h) continue; const n = q * w + p; if (m[n] > m[c] + 1) { m[n] = m[c] + 1; f.push(n); } } } } return this.m[(y / 8 | 0) * this.w + (x / 8 | 0)] || 0; },
  passa(x, y) { const n = J.C.nada; if (!n || x < 24 || y < 44 || x > 4692 || y > 7150 || y > 3700 && x < 1570) return false; if (M.agua(x, y)) return n === 2 || this.prof(x, y) <= 3; return M.agua(x + 7, y) || M.agua(x - 7, y) || M.agua(x, y + 7) || M.agua(x, y - 7); },
  // a grota só abre pela história: nenhum salto pode pular as raízes
  fechada(x, y) { if (S.flags.grota) return false; if (!this.g) { const w = MAPA.gw / 2, h = MAPA.gh / 2, v = this.g = new Uint8Array(w * h), [gx, gy] = M.L.grota, q = [(gy >> 3) * w + (gx >> 3)], po = MAPA.portao; v[q[0]] = 1; for (let i = 0; i < q.length; i++) { const X = q[i] % w, Y = q[i] / w | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = X + a, r = Y + b, px = p * 8 + 4, py = r * 8 + 4, n = r * w + p; if (p < 0 || r < 0 || p >= w || r >= h || v[n] || Math.abs(px - po.x) < 18 && py > po.y0 - 6 && py < po.y1 + 6 || M.solido(px, py)) continue; v[n] = 1; q.push(n); } } } const w = MAPA.gw / 2; for (const [a, b] of [[0, 0], [10, 0], [-10, 0], [0, 10], [0, -10]]) if (this.g[((y + b) >> 3) * w + ((x + a) >> 3)]) return true; return Math.abs(x - MAPA.portao.x) < 30 && y > MAPA.portao.y0 - 20 && y < MAPA.portao.y1 + 20; }
};
const noBrejo = () => ['brejo', 'igapo'].includes(J.lugar), molhado = () => J.chuva > .3 || P.naAgua || P.molhT > 0;
/* onde dá para pousar: o ponto livre mais longe naquela direção */
function pouso(a, max, min = 34) { for (let d = max; d >= min; d -= 5) { const x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * .9; if (M.livre(x, y, P.r, P) && !Rio.fechada(x, y)) return [x, y]; } return null; }

/* ------------------------ Skills ativas: Z capacete, X peitoral, V botas, T luvas ------------------------ */
const golpeArm = (e, mult, o = {}) => ferir(e, mult, { A: ARMAS[armaAtual()], id: armaAtual(), tipo: 'golpe', emp: 1.5, arm: 1, ...o });
function maisPerto(r, fn, larg = 9) { let m = null, md = 1e9; const a = P.mira(); for (const e of J.bichos) { if (e.morto || e.caido || e.agua || oculto(e) || fn && !fn(e)) continue; const d = dist(e.x, e.y, P.x, P.y), da = Math.abs(difAng(Math.atan2(e.y - P.y, e.x - P.x), a)); if (d > r + e.r || da > larg) continue; const q = d + da * 70; if (q < md) { md = q; m = e; } } return m; }
const HABS = {
  onca_b: { nome: 'Investida silenciosa', cd: 5, fn() { P.investir({ d: 104, v: 8, mult: 1.6, cor: ['#e8b04a', '#fff0c0'], bate: e => { e.sangraT = 300; e.sangraD = danoArma() * .14 * J.C.inst; } }); Som.fx('esquiva', 1.2); } },
  arara_e: { nome: 'Grito Escarlate', cd: 10, fn() { const a = P.ang = P.mira(); P.muda('grita'); Som.fx('urro', .8); Som.fx('passaro', 1.6); tremer(3); J.fx.push({ t: 0, d: 22, cima(g, q, X, Y) { const k = q.t / 22; for (let i = 0; i < 3; i++) { const r = (k * 150 - i * 20); if (r < 8) continue; g.globalAlpha = (1 - k) * .8; g.strokeStyle = ['#ffd0a0', '#ff8060', '#e03828'][i]; g.lineWidth = 3; g.beginPath(); g.ellipse(P.x - X, P.y - 24 - Y, r, r * .74, 0, a - .62, a + .62); g.stroke(); } g.globalAlpha = 1; } }); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, P.x, P.y) < 146 + e.r && Math.abs(difAng(Math.atan2(e.y - P.y, e.x - P.x), a)) < .74) { const carga = e.est.startsWith('p_'); golpeArm(e, .5); if (!e.morto) { e.atordoar(e.mestre ? carga ? 70 : 26 : 105); if (carga) texto(e.x, e.y - e.alt - 10, 'Interrompido', '#ffb090'); } } } },
  jacare_e: { nome: 'Mordida do açu', cd: 9, fn() { P.investir({ d: 96, v: 6.4, mult: 1.8, emp: 3, cor: ['#a8b4a4', '#e8e4d0'], bate: e => { e.frac = 1.35; e.fracT = 360; texto(e.x, e.y - e.alt - 12, 'Defesa quebrada', '#e8e4a0'); if (e.an === 'guarda' || e.est.startsWith('p_')) e.atordoar(e.mestre ? 40 : 80); tremer(4); Som.fx('madeira', 1.2); } }); Som.fx('rosna'); } },
  harpia_c: { nome: 'Vento das Alturas', cd: 9, fn() { P.muda('grita'); Som.fx('folha', 1.8); Som.fx('esquiva', 1.5); onda(P.x, P.y, 130, '#e8f0f8'); onda(P.x, P.y, 90, '#ffffff'); for (let i = 0; i < 46; i++) { const a = rnd(TAU), v = rnd(2.4, 6); part(P.x + Math.cos(a) * 14, P.y + Math.sin(a) * 10, { z: rnd(4, 34), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(0, .8), g: .02, cor: escolha(['#e8f0f8', '#a8b0b8', '#586068']), r: 2, v: 30 }); } for (const e of J.bichos) if (!e.morto && !e.agua) { const d = dist(e.x, e.y, P.x, P.y); if (d > 128 + e.r) continue; const a = Math.atan2(e.y - P.y, e.x - P.x), f = 11 * (1.2 - d / 190) / (e.peso || 1); e.kx += Math.cos(a) * f; e.ky += Math.sin(a) * f * .9; e.notar(1); if (!e.mestre) e.atordoar(26); } let n = 0; for (const p of J.proj) if (p instanceof BolaFogo && !p.amigo && dist(p.x, p.y, P.x, P.y) < 170) { p.devolve(); n++; } if (n) texto(P.x, P.y - 52, 'Devolvido', '#e8f0f8'); P.inv = Math.max(P.inv, 16); } },
  harpia_b: { nome: 'Mergulho Predatório', cd: 8, move: 1, fn() { const e = maisPerto(230, null, 1.7) || maisPerto(230); let x, y; if (e) { const a = Math.atan2(P.y - e.y, P.x - e.x); for (const r of [e.r + 10, e.r + 18, e.r + 28, 0]) { x = e.x + Math.cos(a) * r; y = e.y + Math.sin(a) * r * .9; if (M.livre(x, y, P.r, P) && !Rio.fechada(x, y)) break; x = null; } } if (x == null) { const q = pouso(P.mira(), 150); if (!q) { UI.aviso('Sem espaço para saltar.'); return false; } [x, y] = q; } P.saltar(x, y, 30, 54, () => { Som.fx('tremor', .7); Som.fx('critico'); tremer(5); parar(3); onda(P.x, P.y, 66, '#ffe8a0'); poeira(P.x, P.y, 16, 2.4); for (const q of J.bichos.slice()) if (!q.morto && !q.agua && dist(q.x, q.y, P.x, P.y) < 46 + q.r) golpeArm(q, q === e ? 2.4 : 1.1, { critico: 1, emp: 3 }); }); P.ang = Math.atan2(y - P.y, x - P.x); Som.fx('esquiva', 1.4); } },
  boto_e: { nome: 'Encanto das Águas', cd: 16, fn() { const e = maisPerto(220, e => !e.B.foge, 2) || maisPerto(220, e => !e.B.foge); if (!e) { UI.aviso('Ninguém por perto para encantar.'); return false; } P.ang = Math.atan2(e.y - P.y, e.x - P.x); P.muda('grita'); Som.fx('cura'); for (let i = 0; i < 26; i++) { const k = i / 26; part(lerp(P.x, e.x, k), lerp(P.y, e.y, k), { z: 26 + Math.sin(k * 9) * 8, vz: .2, g: 0, cor: escolha(['#f0a8b4', '#8cfff4', '#ffffff']), r: 2, v: 26 + i, brilha: 1 }); } if (e.mestre) { e.atordoar(60); texto(e.x, e.y - e.alt - 8, 'Resistiu', '#f0a8b4'); } else { e.confT = 600; e.notar(1); texto(e.x, e.y - e.alt - 8, 'Encantado', '#ffb0d0'); } } },
  tatu_b: { nome: 'Cavar', cd: 5, fn() { cavar(); } },
  tatu_s: { nome: 'Bola de canastra', cd: 12, move: 1, fn() { P.muda('rolo'); P.angR = P.mira(); P.acR = new Map(); Som.fx('pesado', 1.4); } },
  pirarucu_b: { nome: 'Impulso da Correnteza', cd: 8, move: 1, fn() { P.investir({ d: 190, v: 7.6, mult: 1.5, atravessa: 1, cor: ['#8ad0e0', '#e0f8ff', '#4a98b0'], passo(t) { if (t % 5 === 1) J.proj.push(new Nevoa(P.x, P.y, 30, 300, ['#8ad0e0', '#2c6a80', '#e0f8ff'], e => { e.lentoT = 40; }, 12, 1)); P.molhT = 420; } }); Som.fx('agua', 1.5); } },
  tarantula_c: { nome: 'Cerdas Urticantes', cd: 9, fn() { P.muda('grita'); P.t = 5; urticante(); } },
  sapo_e: { nome: 'Dardo tóxico', cd: 3, fn() { P.ang = P.mira(); P.muda('grita'); P.t = 8; Som.fx('flecha', .8); const q = new Dardo(P.x + Math.cos(P.ang) * 14, P.y + Math.sin(P.ang) * 11, P.ang, 'zarab2', 'dardoT', Math.max(1, danoArma() * .9 / danoArma('zarab2'))); q.veneno = 1; J.proj.push(q); } }
};
/* que skill está em cada tecla, com as peças que você usa agora */
const habDe = i => { const C = J.C; if (i === 1 && S.eq.cabeca === 'c_cocar') return 'cocar_e'; if (i === 1) return HABS[C.xe + '_e'] && C.xe + '_e'; if (i === 3) return HABS[C.xb + '_b'] && C.xb + '_b'; if (i === 4) return HABS[C.xl + '_l'] && C.xl + '_l'; return HABS[C.xc + '_c'] && C.xc + '_c' || conjunto('tatu') && 'tatu_s' || undefined; };
function usarHab(i) { const h = habDe(i); if (!h) return; if (P.cds[h] > 0) { UI.piscaHab(i); Som.fx('nao', .5); return; } if (HABS[h].fn() !== false) { P.cds[h] = Math.round(HABS[h].cd * 60 * (1 - hb('cdArm'))); if (hb('curaHab') && P.hp < P.max) { const n = Math.round(P.max * hb('curaHab')); P.hp = Math.min(P.max, P.hp + n); texto(P.x, P.y - 46, '+' + n, '#b4e87a'); } UI.sujo = 1; } }

/* ------------------------ Estados novos do jogador ------------------------ */
Object.assign(Jogador.prototype, {
  investir(o) { this.ang = this.mira(); this.iv = { raio: 15, emp: 1, ...o, n: Math.round(o.d / o.v), ac: new Set() }; this.inv = Math.max(this.inv, this.iv.n + 6); this.muda('investe'); poeira(this.x, this.y, 8, 1.6); },
  e_investe() { const q = this.iv; if (this.t <= q.n) { mover(this, Math.cos(this.ang) * q.v, Math.sin(this.ang) * q.v * .9); part(this.x + rnd(-6, 6), this.y + rnd(-3, 3), { z: rnd(6, 30), g: 0, cor: escolha(q.cor), r: 2, v: 18, brilha: 1 }); if (q.passo) q.passo(this.t); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !q.ac.has(e) && dist(e.x, e.y, this.x, this.y) < e.r + q.raio) { q.ac.add(e); golpeArm(e, q.mult, { emp: q.emp }); if (!e.morto && q.bate) q.bate(e); if (!q.atravessa && !e.morto && e.peso > 1.3) this.t = q.n; } } else { if (this.consome('ataque')) { this.atacar(0); return; } if (this.t > q.n + 7) this.muda('livre'); } },
  saltar(x, y, n, alt, fim) { this.sl = { x0: this.x, y0: this.y, x, y, n, alt, fim }; this.inv = Math.max(this.inv, n + 8); this.muda('salta'); poeira(this.x, this.y, 8, 1.6); },
  e_salta() { const q = this.sl, k = Math.min(1, this.t / q.n); this.x = lerp(q.x0, q.x, k); this.y = lerp(q.y0, q.y, k); this.z = Math.sin(k * PI) * q.alt; if (k >= 1) { this.z = 0; desentalar(this, this.r); this.vx = this.vy = 0; this.muda('livre'); if (q.fim) q.fim(); else { poeira(this.x, this.y, 7, 1.4); Som.fx('passo', 1.4); } } },
  e_grita() { this.vx = this.vy = 0; if (this.t > 16) this.muda('livre'); },
  // asas da arara: plana enquanto segura a esquiva
  e_plana() { const [x, y] = I.mover(); if (x || y) this.angE += clamp(difAng(Math.atan2(y, x), this.angE), -.09, .09); this.ang = this.angE; this.z = 9 + Math.sin(this.t * .14) * 3; mover(this, Math.cos(this.angE) * 3.5 * J.C.vel, Math.sin(this.angE) * 3.15 * J.C.vel); if (this.t < 14) this.inv = Math.max(this.inv, 2); if (this.t % 6 === 0) J.proj.push(new Brasa(this.x - Math.cos(this.ang) * 8, this.y - Math.sin(this.ang) * 6)); this.planouT = 46; if (this.consome('ataque')) { this.z = 0; this.atacar(0); return; } if (!I.seg.esquiva || this.t > 64 || this.fol <= 0) { this.z = 0; this.muda('livre'); poeira(this.x, this.y, 5); } else this.gasta(.16); },
  e_rolo() { const [x, y] = I.mover(); if (x || y) this.angR += clamp(difAng(Math.atan2(y, x), this.angR), -.07, .07); this.ang = this.angR; this.inv = Math.max(this.inv, 4); const x0 = this.x, y0 = this.y; mover(this, Math.cos(this.angR) * 5.1, Math.sin(this.angR) * 4.6); if (this.t % 4 === 0) poeira(this.x, this.y, 3, 1.4); if (this.t % 14 === 0) Som.fx('passo', 1.6); if (this.t % 6 === 0) baterNos(this.x + Math.cos(this.angR) * 16, this.y + Math.sin(this.angR) * 13, 24, { A: ARMAS.machado1, id: armaAtual(), mult: 3, ac: new Set() }); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, this.x, this.y) < e.r + 15 && !(this.acR.get(e) > J.t)) { this.acR.set(e, J.t + 26); golpeArm(e, 1.5, { emp: 5 }); tremer(3); if (!e.morto && !e.mestre) e.atordoar(30); } if (dist(x0, y0, this.x, this.y) < 1.2 && this.t > 4) { this.angR += PI + rnd(-.5, .5); tremer(4); Som.fx('pedra'); } if (this.t > 110 || this.t > 20 && (this.consome('esquiva') || I.ap.hab2)) this.muda('livre'); }
});
/* pena em brasa que fica no caminho */
class Brasa {
  constructor(x, y) { Object.assign(this, { x, y, t: 0, ac: new Set() }); }
  tick() { this.t++; luz(this.x, this.y - 4, 46, '#ff8a40', .9); if (this.t % 5 === 0) part(this.x + rnd(-6, 6), this.y + rnd(-3, 3), { z: 3, vz: rnd(.4, .9), g: -.01, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), v: 20, brilha: 1 }); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && !this.ac.has(e) && dist(e.x, e.y, this.x, this.y) < e.r + 16) { this.ac.add(e); ferir(e, 0, { direto: danoArma() * .45, tipo: 'fogo' }); if (!e.morto) { e.queimaT = 180; e.queimaD = danoArma() * .1 * J.C.inst; } } return this.t < 80; }
  des(g, x, y) { const z = Math.max(0, 14 - this.t); g.save(); g.translate(Math.round(x), Math.round(y - 3 - z)); g.rotate(this.t < 14 ? this.t * .3 : .7); g.globalAlpha = Math.min(1, (80 - this.t) / 20); g.fillStyle = '#7a1408'; g.beginPath(); g.ellipse(0, 0, 8, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#ff6a28'; g.beginPath(); g.ellipse(0, 0, 6, 1.8, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe890'; g.fillRect(-4, 0, 8, 1); g.restore(); g.globalAlpha = 1; }
}
/* nuvem de cerdas da tarântula: machuca e atrapalha a pontaria */
function urticante() { Som.fx('silvo'); Som.fx('folha', 1.3); onda(P.x, P.y, 74, '#f8a062'); for (let i = 0; i < 40; i++) { const a = rnd(TAU), v = rnd(1.4, 3.6); part(P.x, P.y, { z: rnd(10, 36), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, vz: rnd(0, .8), g: .02, cor: escolha(['#f8a062', '#d87038', '#a84a22']), v: 34 }); } J.proj.push(new Nevoa(P.x, P.y, 66, 270, ['#d87038', '#6a2c16', '#ffc090'], e => { if (!(e.erraT > J.t)) texto(e.x, e.y - e.alt - 8, 'Atrapalhado', '#f8a062'); e.erraT = J.t + 170; e.notar(1); ferir(e, 0, { direto: 2 + danoArma() * .12, tipo: 'veneno' }); }, 24)); }
/* armadilha de teia: voa, abre no chão e prende o primeiro que encostar */
class Teia {
  constructor(x, y, a, d) { Object.assign(this, { x, y, a, d, t: 0, an: 0, ab: 0 }); }
  tick() { this.t++; if (!this.ab) { this.x += Math.cos(this.a) * 7; this.y += Math.sin(this.a) * 6.4; this.an += 7; if (J.t % 2 === 0) part(this.x, this.y, { z: 16, g: 0, cor: '#f0f0e4', v: 14 }); let bate = this.an >= this.d || M.solido(this.x, this.y) && !M.agua(this.x, this.y); for (const e of J.bichos) if (!e.morto && !e.agua && dist(e.x, e.y, this.x, this.y) < e.r + 8) bate = true; if (bate) { this.ab = 1; this.t = 0; Som.fx('folha', 1.2); onda(this.x, this.y, 40, '#f0f0e4'); } return true; } if (!this.pego) for (const e of J.bichos) if (!e.morto && !e.agua && dist(e.x, e.y, this.x, this.y) < e.r + 24) { this.pego = e; this.x = e.x; this.y = e.y; this.t = 480; golpeArm(e, 1.3, { emp: 0 }); if (!e.morto) { e.atordoar(e.mestre ? 60 : 170); e.presoT = Math.max(e.presoT, e.mestre ? 60 : 170); venenoForte(e); texto(e.x, e.y - e.alt - 14, 'Preso na teia', '#f0f0e4'); } break; } return this.t < 660; }
  des(g, x, y) { if (!this.ab) { g.fillStyle = '#c8c8ba'; g.beginPath(); g.arc(x, y - 16, 4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - 1, y - 17, 2, 0, TAU); g.fill(); return; } const k = Math.min(1, (this.pego ? this.t - 480 : this.t) / 8 + (this.pego ? .6 : 0)), r = 27 * Math.min(1, k); g.globalAlpha = Math.min(.8, (660 - this.t) / 60); g.strokeStyle = '#f0f0e4'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .64); } for (const q of [.35, .62, .9]) for (let i = 0; i <= 9; i++) { const a = i / 9 * TAU + .2, X = x + Math.cos(a) * r * q, Y = y + Math.sin(a) * r * q * .64; i ? g.quadraticCurveTo(x + Math.cos(a - .35) * r * q * .84, y + Math.sin(a - .35) * r * q * .54, X, Y) : g.moveTo(X, Y); } g.stroke(); g.globalAlpha = 1; }
}
/* reflexo do boto: fica no lugar, chama os inimigos e explode em água */
class Clone {
  constructor() { Object.assign(this, { x: P.x, y: P.y, t: 0, l: camadas({ d: P.d, an: 'para', q: 0 }) }); J.isca = this; }
  tick() { if (this.fim) return false; this.t++; if (this.t % 4 === 0) part(this.x + rnd(-8, 8), this.y, { z: rnd(2, 40), vz: .5, g: 0, cor: escolha(['#8cfff4', '#f0a8b4']), v: 24, brilha: 1 }); if (this.t > 170) this.estoura(); return !this.fim; }
  estoura() { if (this.fim) return; this.fim = 1; J.isca = null; Som.fx('agua', 1.6); tremer(3); onda(this.x, this.y, 80, '#8cfff4'); faiscas(this.x, this.y, 14, 34, ['#8ad0e0', '#e0f8ff', '#f0a8b4'], 4); for (const e of J.bichos.slice()) if (!e.morto && !e.agua) { const d = dist(e.x, e.y, this.x, this.y); if (d < 74 + e.r) { const a = Math.atan2(e.y - this.y, e.x - this.x); e.kx += Math.cos(a) * 6 / (e.peso || 1); e.ky += Math.sin(a) * 5 / (e.peso || 1); ferir(e, 0, { direto: danoArma() * 1.5, tipo: 'explosao' }); } } }
  des(g, x, y) { g.globalAlpha = .5 + Math.sin(J.t * .2) * .12; for (const [im, s] of this.l) { des(g, im, s, Math.round(x), Math.round(y)); } g.globalAlpha = .35; for (const [im, s] of this.l) desCor(g, im, s, Math.round(x), Math.round(y), '#8cfff4', .35); g.globalAlpha = 1; }
}

/* ------------------------ Cavar: itens enterrados e túneis ------------------------ */
const TESOURO = [[4458, 2354], [598, 2779], [769, 2052], [3252, 929], [1458, 546], [3031, 2895], [2134, 507], [1571, 1339], [2106, 3015], [3573, 1956], [532, 764], [1364, 2615], [1778, 2181], [4225, 2917], [4496, 973], [2841, 390], [915, 1193], [4500, 1550]];
const TUNEL = [['acampamento', 1587, 1607], ['ruinas', 1223, 353], ['brejo', 1205, 2251], ['tapera', 261, 2757], ['seringal', 3590, 1490], ['virada', 3396, 430], ['campina', 4083, 2933]];
function cavar() {
  P.faz('colhe', () => {
    Som.fx('pedra'); Som.fx('tremor', .5); tremer(4); poeira(P.x, P.y + 6, 20, 2.4); onda(P.x, P.y, 74, '#c8a070'); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, P.x, P.y) < 72 + e.r) { golpeArm(e, .7, { emp: 3 }); if (!e.morto && !e.mestre) e.atordoar(50); }
    const i = TESOURO.findIndex(([x, y], i) => !S.cav[i] && dist(x, y, P.x, P.y) < 46); if (i >= 0) { S.cav[i] = 1; const m = 50 + i * 23 % 60; const g = ganhaMoeda(m); UI.achado('moeda', 'Baú enterrado', `${g} moedas. Enterrados achados: ${Object.keys(S.cav).length} de ${TESOURO.length}.`); const l = [{ pedraraio: 1, ferro: 4 }, { presa: 4, lume: 3 }, { ferro: 6, couro: 3 }, { pedraraio: 1, mel: 2 }][i % 4]; for (const k in l) ganhar(k, l[k]); faiscas(P.x, P.y, 14, 24, ['#ffe08a', '#e8b83c', '#cc9667'], 2.6, { brilha: 1 }); ganharXP(24); salvar(); return; }
    const k = (P.x >> 7) + ',' + (P.y >> 7); if (S.cavD[k] !== S.dia && chance(.6)) { S.cavD[k] = S.dia; const it = escolha(['pedra', 'pedra', 'isca', 'osso', 'ferro', 'galho', 'isca']); ganhar(it, irnd(1, 2)); } else UI.aviso('Só terra.');
  });
}
/* todos os túneis: os da mata e o da fazenda, que a pessoa constrói e põe onde quiser. [chave, nome, x, y] */
function tuneis() { const l = TUNEL.map(([k, x, y], i) => [i, NOMES_LUGAR[k], x, y]), c = S.faz && Array.isArray(S.faz.c) && S.faz.c.find(c => c.t === 'tunelF'); if (c) l.unshift(['f', S.faz.nome || 'Minha fazenda', ...Faz.pos(c)]); return l; }
/* para abrir um túnel novo, as garras precisam estar no pé. nos já abertos basta ter as garras na bolsa */
const temGarra = i => usa('b', 'tatu') || !!(i === 'f' || S.tun[i]) && S.pecas.includes('xb_tatu');
function tunel(i) {
  if (!temGarra(i)) { UI.falar([['', 'Terra fofa, cavada por bicho grande. Dá para ouvir o eco de um túnel comprido lá embaixo.'], ['', S.pecas.includes('xb_tatu') ? 'Este ainda está fechado. Calce as Garras Escavadoras para abrir.' : 'Só garra de tatu-canastra abre isso.']]); return; }
  if (!S.tun[i]) { S.tun[i] = 1; if (i !== 'f') montarProps(); }
  UI.falar([['', 'O túnel se divide no escuro. Para onde você cava?']], null, [...tuneis().filter(q => q[0] !== i).map(([j, t, x, y]) => ({ t, fn: () => UI.cortina(() => { P.x = x; P.y = y + 20; P.rota = null; S.tun[j] = 1; montarProps(); desentalar(P, P.r); const c = J.gente.find(g => g.id === 'caramelo'); if (c && S.flags.cao === 'comigo') { c.x = P.x; c.y = P.y; } J.bichos = J.bichos.filter(e => e.mestre); cuidarBichos(1); camera(1); Som.fx('pedra'); poeira(P.x, P.y, 20, 2); }, 'Terra nos olhos, raiz no rosto. O ar volta de repente.', () => salvar()) })), { t: 'Ficar aqui.' }]);
}

/* ------------------------ Efeitos que acontecem sozinhos ------------------------ */
const Arm = {
  tick() {
    Luva.tick(); Hab.tick(); const p = P; for (const k in p.cds) if (p.cds[k] > 0) p.cds[k]--; if (p.planouT > 0) p.planouT--; if (p.molhT > 0) p.molhT--; if (p.frenT > 0 && --p.frenT === 0) p.fren = 0; if (p.ondaT > 0 && --p.ondaT === 0) p.ondaN = 0; if (p.nevT > 0) p.nevT--; if (p.rugT > 0) p.rugT--; if (J.isca && J.isca.fim) J.isca = null;
    p.naAgua = !!J.C.nada && M.agua(p.x, p.y); p.fundo = p.naAgua && p.lento && usa('c', 'boto'); if (p.naAgua) { p.molhT = Math.max(p.molhT || 0, 90); const m = Math.hypot(p.vx, p.vy); if (J.t % (m > .3 ? 9 : 34) === 0) onda(p.x, p.y, m > .3 ? 17 : 12, '#a8d8dc'); if (m > .3 && J.t % 16 === 0) Som.fx('passoAgua', .7); }
    if (usa('b', 'sucuri') || usa('b', 'tarantula') || hb('solto')) { p.efeitos.lento = 0; p.presoT = 0; } if (p.urtT > 0) p.urtT--;
    if (conjunto('tarantula')) { const m = Math.hypot(p.vx, p.vy); if (p.camu) { if (p.est !== 'livre' || m > 1.1) p.camu = 0; else if (J.t % 24 === 0) part(p.x + rnd(-10, 10), p.y, { z: rnd(4, 40), vz: -.1, g: 0, cor: '#c8d0a8', v: 24 }); } else if (p.est === 'livre' && m < .15) { p.tocT = (p.tocT || 0) + 1; if (p.tocT >= 120 && J.t % 15 === 0 && this.mato()) { p.camu = 1; p.tocT = 0; Som.fx('folha'); texto(p.x, p.y - 52, 'Camuflado', '#c8d0a8'); UI.sujo = 1; } } else p.tocT = 0; } else p.camu = 0;
    p.sumido = p.fundo || p.camu || efeito('sumico');
    if ((usa('b', 'tarantula') || hb('rastro')) && J.t % 26 === 0) for (const e of J.bichos) if (!e.morto && !e.B.voa && e.an === 'anda' && e.dP < 420) onda(e.x, e.y, 17, '#f8a062');
    if (conjunto('jacare') && (p.naAgua || noBrejo()) && p.est === 'livre' && Math.hypot(p.vx, p.vy) < .15) { p.parT = (p.parT || 0) + 1; if (p.parT > 40) { if (J.t % 6 === 0 && p.hp < p.max) p.hp = Math.min(p.max, p.hp + .4 + p.max * .005); p.escudo = Math.min(30 + S.nivel * 3, (p.escudo || 0) + .35); if (J.t % 14 === 0) { part(p.x + rnd(-12, 12), p.y, { z: rnd(2, 30), vz: .5, g: 0, cor: '#a8e070', v: 28, brilha: 1 }); UI.sujo = 1; } } } else { p.parT = 0; if (p.escudo > 0) p.escudo = Math.max(0, p.escudo - .03); }
    if (usa('b', 'tatu') && J.t % 12 === 0) TESOURO.forEach(([x, y], i) => { if (!S.cav[i] && dist(x, y, p.x, p.y) < 190) part(x + rnd(-8, 8), y + rnd(-4, 4), { z: rnd(0, 6), vz: rnd(.2, .6), g: 0, cor: escolha(['#ffe08a', '#e8b83c']), r: 2, v: 44, brilha: 1 }); });
    if (p.est === 'livre' && !Pesca.on) { if (I.seg.lento && I.ap.hab1 && I.usaCtrl || I.ap.hab2) usarHab(2); else if (I.seg.lento && I.ap.hab3 && I.usaCtrl || I.ap.hab4) usarHab(4); else if (I.ap.hab1) usarHab(1); else if (I.ap.hab3) usarHab(3); }
    if (J.t % 20 === 0 && !S.miss.totens && S.etapa >= 1 && !J.briga && !(J.perigo > 60) && p.est === 'livre') for (const n in BICHO) if (dist(...BICHO[n].pos, p.x, p.y) < 110 && !UI.aberto()) { UI.falar([['', `Um tronco entalhado, com a cabeça de ${artigo(n)} no topo. Alguém ainda deixa oferenda aqui.`], ['heroi', 'Parece que ele pede alguma coisa em troca.']], () => { Historia.abrir('totens'); S.segue = 'totens'; }); break; }
  },
  velocidade() { let v = 1; if (P.naAgua) v *= { jacare: 1.35, pirarucu: 1.2, boto: 1.12 }[J.C.xb] || 1; else if (usa('b', 'sucuri') && noBrejo()) v *= 1.12; if (P.fundo) v *= 1.5; return v; },
  ritmo() { return 1 + hb('ritmo') + (efeito('frenesi') ? .45 : conjunto('ariranha') ? (P.fren || 0) * .025 : 0) + (efeito('rapina') ? .3 : 0); },
  /* mato perto ou escuro: dá para se camuflar */
  mato() { if (ehNoite()) return true; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const b = M.balde.get(((P.x >> 8) + i) + ',' + ((P.y >> 8) + j)); if (b) for (const o of b) if ((o.copa || /^(moi|jun|tai|tca)/.test(o.n)) && dist(o.x, o.y, P.x, P.y) < 88) return true; } return false; },
  /* quem está camuflado prende o alvo antes de bater */
  teia() { if (!P.camu) return; P.camu = 0; P.tocT = 0; const e = maisPerto(260), a = e ? Math.atan2(e.y - P.y, e.x - P.x) : P.mira(); P.ang = a; J.proj.push(new Teia(P.x + Math.cos(a) * 14, P.y + Math.sin(a) * 11, a, 190)); Som.fx('flecha', .9); UI.sujo = 1; },
  /* o clone apanha no lugar de quem está longe do golpe */
  clone(f, op) { if (f && f.erraT > J.t && chance(.4)) { texto(P.x, P.y - 48, 'Errou', '#f8a062'); return true; } const q = J.isca; if (!q || !f || !f.hp || op.proj || dist(f.x, f.y, q.x, q.y) > dist(f.x, f.y, P.x, P.y)) return false; q.estoura(); return true; },
  esquivou() { Luva.conta('esquiva'); Hab.esquivou(); if (conjunto('boto') && !J.isca && P.est === 'esquiva') { J.proj.push(new Clone()); texto(P.x, P.y - 58, 'Reflexo', '#8cfff4'); } },
  reduz(d, f, op) { const proj = !!op.proj, cima = !proj && (op.x !== undefined || !f), perto = !!f && !proj && !cima; if (P.est === 'aperta') d *= .5; if (f && f.fracoT > J.t) d *= .7; if (usa('e', 'tatu') && (proj || cima)) d *= .5; if (op.raiz && usa('b', 'tarantula')) d *= .3; if (f && usa('e', 'tarantula') && Math.abs(difAng(Math.atan2(f.y - P.y, f.x - P.x), P.ang)) > 1.8) d *= .6; if (usa('c', 'jacare') && !proj) d *= .7; if (usa('c', 'pirarucu') && perto) d *= .85; if (usa('c', 'boto') && proj) { P.fol = Math.min(P.folMax, P.fol + d); d *= .6; texto(P.x, P.y - 58, 'Fôlego', '#8cfff4'); } return d; },
  apanhou(d, f, op) {
    P.camu = 0; P.tocT = 0;
    const perto = f && f.hp > 0 && !f.morto && !op.proj; if (perto && op.x === undefined) { if (usa('c', 'sucuri')) { f.apertoT = 200; texto(f.x, f.y - f.alt - 8, 'Constrito', '#c0c060'); ferir(f, 0, { direto: d * .35 + 3, tipo: 'espinho' }); } if (usa('c', 'jacare')) ferir(f, 0, { direto: d * .5 + 4, tipo: 'espinho' }); if (usa('c', 'sapo') && !f.morto) venenoForte(f); if (usa('c', 'tarantula') && !(P.urtT > 0)) { P.urtT = 330; urticante(); } }
    if (usa('c', 'onca') && P.hp > 0 && P.hp < P.max * .3 && !(P.rugT > 0)) { P.rugT = 2400; P.efeitos.predador = 480; Som.fx('rosna', 1.6); Som.fx('urro', .7); tremer(6); onda(P.x, P.y, 130, '#e8b04a'); onda(P.x, P.y, 90, '#fff0c0'); texto(P.x, P.y - 60, 'Fúria do Predador', '#ffd070', 2); for (const e of J.bichos) if (!e.morto && !e.agua && dist(e.x, e.y, P.x, P.y) < 150) { e.frac = 1.35; e.fracT = 480; if (!e.mestre) e.atordoar(30); } }
    if (conjunto('sapo') && !(P.nevT > 0)) { P.nevT = 420; Som.fx('silvo'); J.proj.push(new Nevoa(P.x, P.y, 66, 260, ['#58a8f0', '#1c4c98', '#b0e8ff'], e => { venenoForte(e, 1); e.fracoT = J.t + 90; ferir(e, 0, { direto: 2 + danoArma() * .12, tipo: 'veneno' }); }, 26)); }
  },
  fere(e, d, a, surpresa) {
    const A = a.A, longe = A && (deLonge(A) || A.classe === 'lanca'); if (conjunto('onca') && !e.emb) { const costas = Math.abs(difAng(e.ang, Math.atan2(P.y - e.y, P.x - e.x))) > 1.8; if (surpresa || costas) { d *= 2; texto(e.x, e.y - e.alt - 22, 'Emboscada', '#ffd070', 2); } e.emb = 1; }
    if (efeito('predador')) d *= 1.25; if (usa('e', 'harpia') && longe) d *= 1.2; if (usa('b', 'ariranha') && a.C && a.C.golpes && a.i === a.C.golpes.length - 1) d *= 1.3; return Luva.fere(e, d, a, surpresa);
  },
  feriu(e, d, a) {
    Luva.feriu(e, d, a);
    if (usa('e', 'sucuri') && !e.morto && chance(.25)) e.envenenar(); if (a.contra && usa('e', 'tarantula') && !e.morto && chance(.6)) paralisar(e, 100); a.contra = 0;
    if (conjunto('ariranha') && !efeito('frenesi')) { P.fren = (P.fren || 0) + 1; P.frenT = 150; if (P.fren >= 10) { P.fren = 0; P.efeitos.frenesi = 360; Som.fx('rosna'); texto(P.x, P.y - 56, 'Frenesi', '#ffb070', 2); onda(P.x, P.y, 50, '#ffb070'); UI.sujo = 1; } }
    if (conjunto('pirarucu') && !a.onda) { P.ondaN = (P.ondaN || 0) + 1; P.ondaT = 200; if (P.ondaN >= 8) { P.ondaN = 0; Som.fx('agua', 1.6); tremer(4); texto(P.x, P.y - 56, 'Pororoca', '#a8e8f8', 2); for (const r of [120, 84]) onda(P.x, P.y, r, '#8ad0e0'); faiscas(P.x, P.y, 6, 40, ['#8ad0e0', '#e0f8ff'], 5); P.molhT = 300; for (const q of J.bichos.slice()) if (!q.morto && !q.agua && dist(q.x, q.y, P.x, P.y) < 112 + q.r) { const g = Math.atan2(q.y - P.y, q.x - P.x); q.kx += Math.cos(g) * 9 / (q.peso || 1); q.ky += Math.sin(g) * 8 / (q.peso || 1); ferir(q, 0, { direto: danoArma() * .9, tipo: 'explosao' }); } } }
  },
  matou(e) { Luva.matou(e); if (conjunto('harpia') && !e.B.foge) { for (const h in HABS) if (HABS[h].move) P.cds[h] = 0; P.fol = Math.min(P.folMax, P.fol + 30); P.efeitos.rapina = 300; texto(P.x, P.y - 56, 'Rapina', '#e8f0f8'); UI.sujo = 1; } },
  /* ataque depois de planar ou do segundo impulso */
  rasante() { if (!(P.planouT > 0) || !conjunto('arara')) return; P.planouT = 0; const x = P.x + Math.cos(P.ang) * 26, y = P.y + Math.sin(P.ang) * 22; Som.fx('fogo', 1.4); Som.fx('tremor', .7); tremer(5); onda(x, y, 78, '#ff9a40'); onda(x, y, 50, '#ffe080'); faiscas(x, y, 10, 40, ['#ffb040', '#ff7a20', '#ffe080'], 4, { brilha: 1 }); luz(x, y, 160, '#ff9a40', 1); for (const e of J.bichos.slice()) if (!e.morto && !e.agua && dist(e.x, e.y, x, y) < 68 + e.r) { ferir(e, 0, { direto: danoArma() * 1.7, tipo: 'fogo' }); if (!e.morto) { e.queimaT = 240; e.queimaD = danoArma() * .12 * J.C.inst; } } },
  /* visão da onça e calor da sucuri: contorno por cima da vegetação e do escuro */
  visao(g, X, Y) {
    if (!P || J.est !== 'jogo') return; if (usa('b', 'tarantula')) this.passos(g, X, Y); const on = usa('e', 'onca') || usa('e', 'tarantula'), su = usa('e', 'sucuri'); if (!on && !su) return; const k = .30 + Math.sin(J.t * .07) * .08; for (const e of J.bichos) { if (e.morto || e.dP > 330) continue; const x = Math.round(e.x - X), y = Math.round(e.y - Y - (e.z || 0)); if (on && !su && e.alfa > .75 && !ehNoite()) continue; if (e.B.enxame || e.B.des) { g.globalAlpha = k; g.drawImage(halo(su ? '#ff8a30' : '#c8f060'), x - 20, y - 44, 40, 40); g.globalAlpha = 1; continue; } const F = e.folha()[e.pele || e.tipo], a = F[e.an] || F.anda, l = a[dir8(e.ang)], s = l[quadroV(e, F[e.an] ? e.an : 'anda', l)] || l[0]; desCor(g, imgDe(e), s, x, y, su ? '#ff8a30' : '#c8f060', k + (e.alfa < .5 ? .16 : 0)); }
  },
  /* passos que vêm pelo chão: aparecem na borda da tela, do lado de onde o bicho vem */
  passos(g, X, Y) { const W = Tela.VW, H = Tela.VH; for (const e of J.bichos) { if (e.morto || e.B.voa || e.dP > 640 || e.an !== 'anda') continue; const x = e.x - X, y = e.y - Y; if (x > 0 && y > 0 && x < W && y < H) continue; const bx = clamp(x, 16, W - 16), by = clamp(y, 16, H - 16), f = 1 - e.dP / 700; for (let i = 0; i < 3; i++) { const k = (J.t / 40 + i / 3 + Math.abs(e.cx)) % 1; g.globalAlpha = (1 - k) * f; g.strokeStyle = e.B.foge ? '#d8d0b0' : '#f8904a'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(bx, by, 3 + k * 13, 2 + k * 9, 0, 0, TAU); g.stroke(); } } g.globalAlpha = 1; },
  /* totens: o que cada um pede */
  tarefa(n, k) { const [t, q, m] = BICHO[n].t[k]; if (typeof q === 'object') return { t, of: q, ok: tenho(q), p: '' }; const v = Math.min(m, +q() || 0); return { t, ok: v >= m, p: m > 1 ? `${v} de ${m}` : v >= m ? 'Feito' : 'Falta' }; },
  tem: (n, k) => S.pecas.includes(`x${k}_${n}`),
  pronto(n) { return Object.keys(PARTE).some(k => !this.tem(n, k) && this.tarefa(n, k).ok); },
  total: () => S.pecas.filter(i => ROUPAS[i] && ROUPAS[i].arm).length,
  pegar(n, k) { const q = this.tarefa(n, k), id = `x${k}_${n}`; if (this.tem(n, k) || !q.ok) return; if (q.of) gastar(q.of); ganhar(id); ganharXP(50); const [x, y] = BICHO[n].pos; faiscas(x, y, 50, 30, [BICHO[n].cor, '#ffffff'], 3, { brilha: 1, v: 50 }); onda(x, y, 70, BICHO[n].cor); if (pecasDe(n).length === N_PARTE) { ganharXP(120); setTimeout(() => UI.titulo('Armadura completa', BICHO[n].nome), 700); } if (this.total() === N_PECA && S.miss.totens === 'ativa') Historia.fechar('totens', 300); Historia.marcas(); salvar(); },
  alvo() { let m = null, md = 1e9; for (const n in BICHO) { if (pecasDe(n).length === N_PARTE) continue; const [x, y] = BICHO[n].pos, d = dist(x, y, P.x, P.y) - (this.pronto(n) ? 1e5 : S.tot[n] ? -1e4 : 0); if (n === 'pirarucu' && !S.flags.canoa) continue; if (d < md) { md = d; m = [x, y + 14]; } } return m; }
};
const artigo = n => ({ onca: 'onça', sucuri: 'sucuri', arara: 'arara', jacare: 'jacaré', harpia: 'harpia', boto: 'boto', tatu: 'tatu', pirarucu: 'pirarucu', ariranha: 'ariranha', sapo: 'sapo', tarantula: 'tarântula' }[n]);
const venenoForte = (e, quieto) => { if (!quieto || !(e.venenoT > 0)) e.envenenar(); e.venenoT = Math.max(e.venenoT, 480); e.venF = 2.4; };
/* camuflado: jacaré debaixo da água e onça-sombra. o elmo da onça e o da sucuri enxergam */
const oculto = e => e.alfa < .3 && !(usa('e', 'onca') || usa('e', 'sucuri') || usa('e', 'tarantula'));
MISSOES.totens = { nome: 'Totens dos bichos', nota: () => { const t = Arm.total(), p = Object.keys(BICHO).filter(n => Arm.pronto(n)); return t >= N_PECA ? 'Todas as armaduras são suas.' : p.length ? `Tem peça pronta num totem: ${artigo(p[0])} (${NOMES_LUGAR[BICHO[p[0]].lugar]}).` : `Cada totem pede quatro coisas e dá quatro peças de armadura. Você tem ${t} de ${N_PECA}.`; }, passos: () => Object.keys(BICHO).map(n => [`${BICHO[n].nome}: ${pecasDe(n).length} de ${N_PARTE}`, pecasDe(n).length === N_PARTE]), alvo: () => Arm.alvo() };

/* ------------------------ Telas ------------------------ */
/* a arte original, com as peças que faltam em silhueta */
function figura(n, alt, larg) { const A = ARM.art[n], z = Math.min(alt / A.h, (larg || 1e9) / A.w), tem = pecasDe(n), r = v => Math.round(v * z * 100) / 100; return `<div class="arte" style="width:${Math.round(A.w * z)}px;height:${Math.round(A.h * z)}px" role="img" aria-label="Armadura: ${esc(BICHO[n].nome)}">${Object.entries(A.p).map(([k, [x, y, w, h, sx, sy]]) => `<i class="${tem.includes(k[0]) ? '' : 'falta'}" style="left:${r(x)}px;top:${r(y)}px;width:${r(w)}px;height:${r(h)}px;background-image:url(img/arte_${n}.webp);background-size:${r(A.W)}px ${r(A.H)}px;background-position:${-r(sx)}px ${-r(sy)}px"></i>`).join('')}</div>`; }
const txtHab = t => comTeclas(esc(t));
function linhasArm(n, comTarefa) { return Object.keys(PARTE).map(k => { const q = BICHO[n][k], id = `x${k}_${n}`, tem = Arm.tem(n, k), t = Arm.tarefa(n, k), on = S.eq[PARTE[k][1]] === id; return `<div class="l peca ${tem ? '' : 'falta'}">${ic(id, 1.5)}<span><b>${esc(q[0])}</b><small>${PARTE[k][0][0].toUpperCase() + PARTE[k][0].slice(1)}. Defesa ${q[1]}. ${txtHab(q[2])}</small>${tem ? '' : `<small class="pede">${esc(t.t)}${t.p ? `: ${t.p}` : ''}</small>${t.of ? pedido(t.of) : ''}`}</span><em>${tem ? `<button class="bt ${on ? 'claro' : ''}" data-f="eqRoupa" data-v="${id}" data-k="q${id}">${on ? 'Tirar' : 'Vestir'}</button>` : comTarefa ? `<button class="bt" data-f="pegarPeca" data-v="${n},${k}" data-k="g${id}" ${t.ok ? '' : 'disabled'}>${t.of ? 'Oferecer' : 'Receber'}</button>` : ''}</em></div>`; }).join(''); }
const bonusArm = n => `<p class="bonus ${conjunto(n) ? 'on' : ''}"><b>Conjunto ${esc(BICHO[n].s[0])}, com 3 peças ou mais:</b> ${txtHab(BICHO[n].s[1])}</p>`;
function paginaArmaduras() {
  const n = BICHO[UI.sel] ? UI.sel : J.C.xc || Object.keys(BICHO).find(n => pecasDe(n).length) || 'onca', q = BICHO[n], t = pecasDe(n);
  return `<h3 class="s">Armaduras dos bichos <small>${Arm.total()} de ${N_PECA} peças. Cada totem da mata guarda uma armadura.</small></h3><div class="vitrine">${Object.keys(BICHO).map(b => `<button class="${b === n ? 'on' : ''} ${pecasDe(b).length ? '' : 'nada'}" data-f="sel" data-v="${b}" data-k="a${b}" aria-label="${esc(BICHO[b].nome)}, ${pecasDe(b).length} de ${N_PARTE} peças">${figura(b, innerWidth < 760 ? 70 : 92, innerWidth < 760 ? 54 : 78)}<small>${pecasDe(b).length}/${N_PARTE}</small></button>`).join('')}</div><div class="arm" style="--c:${q.cor}"><div class="palco">${figura(n, innerWidth < 760 ? 210 : 330, 268)}</div><div><h2>${esc(q.nome)}</h2><p>${esc(q.tipo)}. Totem: ${esc(NOMES_LUGAR[q.lugar])}.</p>${bonusArm(n)}<div class="lin">${linhasArm(n)}</div>${t.length ? `<button class="bt vest" data-f="vestirArm" data-v="${n}" data-k="v${n}">${t.length === N_PARTE ? 'Vestir a armadura completa' : 'Vestir o que eu tenho'}</button>` : ''}</div></div>`;
}
