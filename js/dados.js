'use strict';
/* ============================================================
   DADOS: itens, armas, roupas, receitas, talentos e bichos.
   Para mudar o equilíbrio do jogo, mexa nos números daqui.
   ============================================================ */

/* tipo: material, planta, peixe, comida (usa na hora), municao, chave (da história) */
const ITENS = {
  galho: { nome: 'Galho', tipo: 'material', v: 1, d: 'Serve para fogueira, flecha e espeto.' },
  madeira: { nome: 'Madeira', tipo: 'material', v: 3, d: 'Sai de árvore seca. O machado corta mais rápido.' },
  fibra: { nome: 'Fibra', tipo: 'material', v: 1, d: 'Capim torcido vira corda.' },
  pedra: { nome: 'Pedra', tipo: 'material', v: 1, d: 'Lasca fácil. Ponta de flecha e pé de bancada.' },
  ferro: { nome: 'Ferro bruto', tipo: 'material', v: 7, d: 'Fica nas pedras com veio laranja. Bata até soltar.' },
  couro: { nome: 'Couro', tipo: 'material', v: 5, d: 'De caça. Base de quase toda roupa boa.' },
  osso: { nome: 'Osso', tipo: 'material', v: 2, d: 'Duro e leve. Vira ponta de lança.' },
  presa: { nome: 'Presa', tipo: 'material', v: 6, d: 'De queixada, onça ou jararaca.' },
  casca: { nome: 'Casca viva', tipo: 'material', v: 6, d: 'Pedaço de Tocosseco. Ainda se mexe um pouco.' },
  peleonca: { nome: 'Pele de onça-sombra', tipo: 'material', v: 60, d: 'Some no escuro se você não olhar direto.' },
  pelemapa: { nome: 'Pelo do Mapinguari', tipo: 'material', v: 90, d: 'Faca nenhuma corta. Só se trança.' },
  erva: { nome: 'Erva-de-febre', tipo: 'planta', v: 2, d: 'Flor lilás, na sombra das árvores.' },
  cogumelo: { nome: 'Orelha-de-pau', tipo: 'planta', v: 2, d: 'Cogumelo vermelho de mata fechada.' },
  lume: { nome: 'Cogumelo-lume', tipo: 'planta', v: 6, d: 'Brilha no brejo e nas ruínas.' },
  urucum: { nome: 'Urucum', tipo: 'planta', v: 3, d: 'Tinge, tempera e protege a pele.' },
  pitanga: { nome: 'Pitanga', tipo: 'comida', v: 2, d: 'Azedinha. Cura 12 de vida.', cura: 12, som: 'come' },
  mel: { nome: 'Mel de jataí', tipo: 'comida', v: 9, d: 'Cura 35 de vida e enche o fôlego.', cura: 35, folego: 100, som: 'come' },
  carne: { nome: 'Carne crua', tipo: 'material', v: 3, d: 'Asse na fogueira antes de comer.' },
  atadura: { nome: 'Atadura', tipo: 'comida', v: 5, d: 'Cura 30 de vida e estanca veneno fraco.', cura: 30, som: 'folha' },
  cha: { nome: 'Chá de erva-de-febre', tipo: 'comida', v: 9, d: 'Cura 60 de vida aos poucos.', regen: 60, som: 'cura' },
  antidoto: { nome: 'Antídoto', tipo: 'comida', v: 8, d: 'Tira o veneno e protege por 2 minutos.', antidoto: 1, som: 'cura' },
  espeto: { nome: 'Espetinho', tipo: 'comida', v: 8, d: 'Cura 28. Seus golpes ficam 10% mais fortes por 3 minutos.', cura: 28, efeito: ['forca', 180], som: 'come' },
  peixeassado: { nome: 'Peixe na brasa', tipo: 'comida', v: 8, d: 'Cura 32. O fôlego volta 40% mais rápido por 3 minutos.', cura: 32, efeito: ['folego', 180], som: 'come' },
  moqueca: { nome: 'Moqueca', tipo: 'comida', v: 24, d: 'Cura 80. Por 5 minutos: mais força, fôlego e defesa.', cura: 80, efeito: ['banquete', 300], som: 'come' },
  caldo: { nome: 'Caldo de três panelas', tipo: 'comida', v: 14, d: 'Receita da Dona Zefa. Cura 70 aos poucos.', regen: 70, som: 'come' },
  tocha: { nome: 'Tocha', tipo: 'comida', v: 4, d: 'Clareia em volta por 4 minutos. Queixada e cobra evitam o fogo.', tocha: 240, som: 'acende' },
  isca: { nome: 'Isca', tipo: 'municao', v: 2, d: 'O peixe morde mais rápido e os raros aparecem mais.' },
  iscaviva: { nome: 'Isca viva', tipo: 'municao', v: 5, d: 'Lambari no anzol. É o que os gigantes querem.' },
  flecha: { nome: 'Flecha', tipo: 'municao', v: 2, d: 'Dá para recolher parte do que você atira.' },
  flechaF: { nome: 'Flecha de fogo', tipo: 'municao', v: 5, d: 'Queima. O arco usa primeiro, se tiver.' },
  flor: { nome: 'Flor de vitória-régia', tipo: 'chave', v: 0, d: 'Só abre à noite. A raiz da Mãe reconhece o cheiro.' },
  seiva: { nome: 'Seiva da Mãe', tipo: 'chave', v: 0, d: 'Morna, dourada. Cura a febre da raiz.' },
  coleira: { nome: 'Coleira vermelha', tipo: 'chave', v: 0, d: 'Tem "CARAMELO" riscado na chapinha.' }
};
/* o que cai de cada bicho ao esfolar: [item, mínimo, máximo, chance] */

/* classe: decide golpes e animação. dano, alc (alcance), arco (abertura em graus), fol (fôlego por golpe) */
const ARMAS = {
  facao1: { nome: 'Facão de mato', classe: 'facao', dano: 14, alc: 36, arco: 120, fol: 9, d: 'Rápido e equilibrado. O terceiro golpe é o mais forte.', pesado: 'Rodada: corta em volta de você.' },
  facao2: { nome: 'Facão da Mãe', classe: 'facao', dano: 21, alc: 40, arco: 125, fol: 9, veneno: .2, d: 'Temperado na seiva. Um em cada cinco golpes envenena.', pesado: 'Rodada: corta em volta de você.' },
  machado1: { nome: 'Machadinha', classe: 'machado', dano: 22, alc: 34, arco: 95, fol: 16, d: 'Lenta e bruta. Corta madeira e racha Tocosseco.', pesado: 'Rachador: golpe no chão que atordoa em volta.' },
  machado2: { nome: 'Machado do Rufino', classe: 'machado', dano: 34, alc: 39, arco: 100, fol: 17, d: 'Aço bom, cabo gasto de tanto derrubar árvore.', pesado: 'Rachador: golpe no chão que atordoa em volta.' },
  lanca1: { nome: 'Lança de osso', classe: 'lanca', dano: 16, alc: 54, arco: 44, fol: 10, d: 'Fura de longe. Boa contra bicho que investe.', pesado: 'Arrancada: avança furando tudo.' },
  lanca2: { nome: 'Fisga do Lago', classe: 'lanca', dano: 25, alc: 58, arco: 48, fol: 10, sangra: .3, d: 'A farpa prende e abre a ferida: três em dez golpes sangram.', pesado: 'Arrancada: avança furando tudo.' },
  espada1: { nome: 'Espada de ferro', classe: 'espada', dano: 19, alc: 40, arco: 110, fol: 8, d: 'Quatro golpes seguidos, com uma estocada no meio.', pesado: 'Meia-lua: corte largo que pega todos na frente.' },
  espada2: { nome: 'Espada coral', classe: 'espada', dano: 24, alc: 41, arco: 110, fol: 8, veneno: .3, d: 'Listrada como a cobra. Três em dez golpes envenenam.', pesado: 'Meia-lua: corte largo que pega todos na frente.' },
  espada3: { nome: 'Espada da Capela', classe: 'espada', dano: 30, alc: 45, arco: 115, fol: 8, sagrada: 1, d: 'Não queimou com o resto. Dói 35% mais em criatura da noite.', pesado: 'Meia-lua: corte largo que pega todos na frente.' },
  zarab1: { nome: 'Zarabatana', classe: 'zarab', dano: 10, alc: 215, arco: 10, fol: 3, d: 'Rápida e silenciosa. De surpresa, o dardo dói o dobro.', pesado: 'Rajada: segure e solte cinco dardos de uma vez.' },
  zarab2: { nome: 'Zarabatana longa', classe: 'zarab', dano: 16, alc: 285, arco: 10, fol: 3, veneno: .15, d: 'De paxiúba, com penas. Alcança mais longe e às vezes envenena.', pesado: 'Rajada: segure e solte cinco dardos de uma vez.' },
  arco1: { nome: 'Arco de cipó', classe: 'arco', dano: 20, alc: 260, arco: 10, fol: 9, d: 'Segure para puxar. Precisa de flecha.', pesado: 'Puxada cheia: atravessa e dói quase o dobro.' },
  arco2: { nome: 'Arco da Caipora', classe: 'arco', dano: 30, alc: 300, arco: 10, fol: 8, raiz: .35, d: 'Uma em cada três flechas prende o alvo com raiz.', pesado: 'Puxada cheia: atravessa e dói quase o dobro.' }
};
const NIVEL_ARMA = [0, 1, 1.28, 1.6, 2, 2.5], ROMANO = ['', 'I', 'II', 'III', 'IV', 'V'];
/* o que cada melhoria pede, do nível atual para o próximo */
const MELHORA = { 1: { pedra: 6, ferro: 3, fibra: 4 }, 2: { ferro: 7, presa: 2, casca: 3 }, 3: { ferro: 10, couro: 4, pedraraio: 1 }, 4: { ferro: 14, presa: 4, lume: 4, pedraraio: 3 } };
/* nível 3: 20% menos fôlego. nível 5: o golpe carregado vira golpe mestre */
const MESTRE = { facao: 'Ventania: a rodada termina num estouro de folhas em volta.', espada: 'Lâmina de luz: o corte sai voando e atravessa tudo.', machado: 'Terremoto: o golpe abre rachaduras na frente.', lanca: 'Raio duplo: a arrancada acontece duas vezes.', arco: 'Leque: a puxada cheia solta três flechas.', zarab: 'Espinheiro: a rajada dobra de tamanho.' };

/* roupas: def = defesa. set = conjunto (cabeça + corpo dão bônus) */
const ROUPAS = {
  r_trapos: { nome: 'Roupa de viagem', slot: 'corpo', def: 2, look: 'trapos', d: 'Já viu dias melhores.' },
  r_couro: { nome: 'Gibão de couro', slot: 'corpo', def: 9, look: 'couro', set: 'couro', d: 'De vaqueiro. Aguenta espinho e dente.' },
  r_casca: { nome: 'Couraça de casca', slot: 'corpo', def: 16, look: 'casca', set: 'casca', vel: -.05, d: 'Pesada. Ainda brota quando chove.' },
  r_onca: { nome: 'Manto da onça-sombra', slot: 'corpo', def: 10, look: 'onca', set: 'onca', vel: .06, d: 'Leve como nada nas costas.' },
  r_pelugem: { nome: 'Gibão do Mapinguari', slot: 'corpo', def: 21, look: 'pelugem', vida: 40, d: 'Vida +40. Cheira forte, protege mais ainda.' },
  c_palha: { nome: 'Chapéu de palha', slot: 'cabeca', def: 1, look: 'palha', d: 'Sombra boa.' },
  c_couro: { nome: 'Gorro de couro', slot: 'cabeca', def: 4, look: 'couro', set: 'couro', d: 'Cobre a orelha.' },
  c_casca: { nome: 'Máscara de casca', slot: 'cabeca', def: 7, look: 'casca', set: 'casca', d: 'Os olhos acendem sozinhos.' },
  c_onca: { nome: 'Capuz da onça-sombra', slot: 'cabeca', def: 5, look: 'onca', set: 'onca', crit: .05, d: 'Crítico +5%.' },
  a_figa: { nome: 'Figa de arruda', slot: 'amuleto', sorte: .3, d: 'Bicho e mato rendem mais: 30% de chance de item extra.' },
  a_dente: { nome: 'Colar de presas', slot: 'amuleto', crit: .12, d: 'Crítico +12%.' },
  a_olhoboi: { nome: 'Olho-de-boi', slot: 'amuleto', imune: 1, d: 'Veneno não pega em você.' },
  a_pena: { nome: 'Pluma da Caipora', slot: 'amuleto', folego: .4, d: 'O fôlego volta 40% mais rápido.' },
  a_escama: { nome: 'Escama de pirarucu', slot: 'amuleto', vida: 30, def: 3, d: 'Vida +30 e defesa +3.' },
  a_anzol: { nome: 'Anzol de prata', slot: 'amuleto', d: 'Peixes raros aparecem 50% mais.' },
  a_muira: { nome: 'Muiraquitã', slot: 'amuleto', vida: 25, folego: .2, d: 'Sapinho de pedra verde. Vida +25 e fôlego 20% mais rápido.' },
  a_patua: { nome: 'Patuá de ervas', slot: 'amuleto', cura: .4, area: .25, d: 'Toda cura rende 40% mais, e os frascos pegam uma área 25% maior.' },
  a_olho: { nome: 'Olho do Mapinguari', slot: 'amuleto', noite: .25, d: 'À noite, seus golpes ficam 25% mais fortes.' }
};
const SETS = {
  couro: { nome: 'Vaqueiro', d: 'Flechas e críticos 20% mais fortes.' },
  casca: { nome: 'Pau-vivo', d: 'Você leva 18% menos dano e devolve 25% dele.' },
  onca: { nome: 'Sombra', d: 'Os bichos demoram o dobro para te notar. Golpe surpresa dói mais.' }
};

/* onde: mao (em qualquer lugar), fogo (fogueira acesa), bancada */
const RECEITAS = [
  { id: 'atadura', onde: 'mao', q: 1, p: { fibra: 2, erva: 1 } },
  { id: 'tocha', onde: 'mao', q: 1, p: { galho: 1, fibra: 2 } },
  { id: 'isca', onde: 'mao', q: 4, p: { fibra: 1, cogumelo: 1 } },
  { id: 'iscaviva', onde: 'mao', q: 2, p: { lambari: 1, fibra: 1 } },
  { id: 'flecha', onde: 'mao', q: 6, p: { galho: 1, pedra: 1, fibra: 1 } },
  { id: 'espeto', onde: 'fogo', q: 1, p: { carne: 1, galho: 1 } },
  { id: 'peixeassado', onde: 'fogo', q: 1, p: { $peixe: 1, galho: 1 } },
  { id: 'cha', onde: 'fogo', q: 1, p: { erva: 3 } },
  { id: 'caldo', onde: 'fogo', q: 1, p: { $peixe: 2, erva: 2, cogumelo: 1 } },
  { id: 'antidoto', onde: 'fogo', q: 1, p: { erva: 1, urucum: 1, cogumelo: 1 } },
  { id: 'moqueca', onde: 'fogo', q: 1, p: { tucunare: 1, urucum: 1, pitanga: 2 } },
  { id: 'flechaF', onde: 'fogo', q: 6, p: { flecha: 6, casca: 1 } },
  { id: 'machado1', onde: 'bancada', q: 1, p: { madeira: 2, pedra: 4, fibra: 3 } },
  { id: 'lanca1', onde: 'bancada', q: 1, p: { madeira: 2, osso: 3, fibra: 3 } },
  { id: 'arco1', onde: 'bancada', q: 1, p: { madeira: 3, fibra: 6, couro: 1 } },
  { id: 'r_couro', onde: 'bancada', q: 1, p: { couro: 5, fibra: 4 } },
  { id: 'c_couro', onde: 'bancada', q: 1, p: { couro: 3, fibra: 2 } },
  { id: 'r_casca', onde: 'bancada', q: 1, p: { casca: 7, fibra: 5, couro: 2 } },
  { id: 'c_casca', onde: 'bancada', q: 1, p: { casca: 4, lume: 2, fibra: 2 } },
  { id: 'r_onca', onde: 'bancada', q: 1, p: { peleonca: 1, couro: 4 } },
  { id: 'c_onca', onde: 'bancada', q: 1, p: { peleonca: 1, presa: 2 } },
  { id: 'r_pelugem', onde: 'bancada', q: 1, p: { pelemapa: 2, couro: 4 } },
  { id: 'a_dente', onde: 'bancada', q: 1, p: { presa: 5, fibra: 2 } },
  { id: 'a_olhoboi', onde: 'bancada', q: 1, p: { lume: 3, urucum: 3, fibra: 2 } }
];
const OBRAS = {
  bancada: { nome: 'Bancada', p: { madeira: 3, pedra: 5, fibra: 3 }, d: 'Libera armas, roupas e melhorias.' },
  varal: { nome: 'Varal de defumar', p: { madeira: 3, fibra: 5 }, d: 'Pendure até 4 carnes ou peixes. De manhã estão prontos, sem gastar galho.' },
  horta: { nome: 'Horta', p: { madeira: 2, fibra: 4, erva: 3, urucum: 1 }, d: 'Toda manhã dá ervas, urucum e fibra.' },
  pilao: { nome: 'Pilão', p: { madeira: 4, pedra: 6, fibra: 4 }, d: 'Libera as garrafadas de cura, os frascos de arremesso e os dardos especiais.' },
  barraca: { nome: 'Barraca grande', p: { madeira: 4, couro: 4, fibra: 8 }, d: 'Dormir nela dá 20% mais experiência no dia seguinte.' }
};

const ATRIB = {
  forca: { nome: 'Força', d: '+4% de dano com facão, machado e lança.' },
  destreza: { nome: 'Destreza', d: '+4% de dano com arco e +1% de crítico.' },
  vigor: { nome: 'Vigor', d: '+9 de vida e +4 de fôlego.' },
  instinto: { nome: 'Instinto', d: '+6% nas curas, no veneno, no sangramento e no fogo.' }
};
const xpPara = n => Math.round(55 * Math.pow(n, 1.32));

/* ver: distância em que nota você. noite: só aparece no escuro */
const BICHOS = {
  queixada: { nome: 'Queixada', hp: 74, dano: 12, vel: 1.15, r: 9, ver: 120, xp: 16, saque: [['carne', 1, 2, 1], ['couro', 1, 1, .8], ['osso', 1, 1, .5], ['presa', 1, 1, .35]] },
  cobra: { nome: 'Jararaca', hp: 36, dano: 8, vel: .8, r: 6, ver: 74, xp: 11, veneno: 1, saque: [['couro', 1, 1, .35], ['presa', 1, 1, .6]] },
  toco: { nome: 'Tocosseco', hp: 165, dano: 17, vel: .62, r: 10, ver: 110, xp: 30, saque: [['casca', 1, 3, 1], ['madeira', 1, 1, .7]] },
  fogo: { nome: 'Boitatá filhote', hp: 48, dano: 10, vel: 1.05, r: 7, ver: 170, xp: 24, noite: 1, voa: 1, saque: [['lume', 1, 1, .6]] },
  veado: { nome: 'Veado-mateiro', hp: 34, dano: 0, vel: 2.5, r: 8, ver: 170, xp: 12, foge: 1, saque: [['carne', 2, 3, 1], ['couro', 1, 2, 1], ['osso', 1, 2, .8]] },
  capivara: { nome: 'Capivara', hp: 44, dano: 0, vel: 1.75, r: 9, ver: 80, xp: 9, foge: 1, saque: [['carne', 2, 3, 1], ['couro', 1, 1, 1], ['osso', 1, 1, .4]] },
  anta: { nome: 'Anta', hp: 120, dano: 0, vel: 1.75, r: 12, ver: 130, xp: 16, foge: 1, saque: [['carne', 3, 5, 1], ['couro', 2, 3, 1], ['osso', 1, 3, .9]] },
  jacare: { nome: 'Jacaré-açu', hp: 190, dano: 18, vel: .95, r: 12, ver: 100, xp: 40, saque: [['carne', 2, 3, 1], ['couro', 2, 4, 1], ['presa', 1, 3, .9], ['osso', 1, 2, .6]] },
  aranha: { nome: 'Caranguejeira', hp: 62, dano: 9, vel: 1.5, r: 9, ver: 120, xp: 20, saque: [['fibra', 2, 5, 1], ['presa', 1, 1, .5]] },
  macaco: { nome: 'Macaco-prego', hp: 42, dano: 8, vel: 1.9, r: 7, ver: 190, xp: 15, saque: [] },
  marimbondo: { nome: 'Marimbondos', hp: 34, dano: 4, vel: 1.55, r: 10, ver: 84, xp: 13, enxame: 1, voa: 1, saque: [] },
  onca: { nome: 'Onça-sombra', hp: 700, dano: 15, vel: 1.7, r: 10, ver: 190, xp: 170, noite: 1, mestre: 1, saque: [['peleonca', 2, 2, 1], ['presa', 2, 3, 1], ['carne', 1, 2, 1]] },
  capanga: { nome: 'Capanga', hp: 165, dano: 11, vel: 1.15, r: 8, ver: 170, xp: 38, gente: 1, saque: [] },
  rufino: { nome: 'Rufino', hp: 760, dano: 14, vel: 1.05, r: 9, ver: 260, xp: 180, gente: 1, mestre: 1, arma: 'machado2', saque: [] },
  caipora: { nome: 'Caipora', hp: 680, dano: 11, vel: 1.45, r: 8, ver: 260, xp: 180, gente: 1, mestre: 1, saque: [] },
  mapa: { nome: 'Mapinguari', hp: 1350, dano: 14, vel: .92, r: 22, ver: 320, xp: 420, mestre: 1, saque: [] }
};
/* coleta: o que cada ponto dá e em quantos dias volta */
const COLETA = {
  galho: { nome: 'Galhos', item: 'galho', q: [2, 3], dias: 1 }, fibra: { nome: 'Capim', item: 'fibra', q: [3, 5], dias: 1 }, pedra: { nome: 'Pedras soltas', item: 'pedra', q: [2, 3], dias: 1 },
  erva: { nome: 'Erva-de-febre', item: 'erva', q: [1, 2], dias: 2 }, cogumelo: { nome: 'Orelha-de-pau', item: 'cogumelo', q: [1, 2], dias: 2 }, lume: { nome: 'Cogumelo-lume', item: 'lume', q: [1, 1], dias: 3 },
  urucum: { nome: 'Pé de urucum', item: 'urucum', q: [2, 3], dias: 2, vazio: 'n_urucumV' }, pitanga: { nome: 'Pitangueira', item: 'pitanga', q: [2, 4], dias: 2, vazio: 'n_pitangaV' }, mel: { nome: 'Colmeia de jataí', item: 'mel', q: [1, 2], dias: 3 },
  andiroba: { nome: 'Andiroba', item: 'andiroba', q: [1, 3], dias: 2, vazio: 'n_andirobaV' }, copaiba: { nome: 'Copaíba', item: 'copaiba', q: [1, 2], dias: 2, vazio: 'n_copaibaV' }, unha: { nome: 'Unha-de-gato', item: 'unha', q: [1, 2], dias: 2 }, guarana: { nome: 'Guaraná', item: 'guarana', q: [2, 4], dias: 2, vazio: 'n_guaranaV' }, jambu: { nome: 'Jambu', item: 'jambu', q: [2, 3], dias: 2 }, sangue: { nome: 'Sangue-de-dragão', item: 'sangue', q: [1, 2], dias: 2, vazio: 'n_sangueV' },
  curare: { nome: 'Curare', item: 'curare', q: [1, 2], dias: 2 }, timbo: { nome: 'Timbó', item: 'timbo', q: [1, 3], dias: 2, vazio: 'n_timboV' }, comigo: { nome: 'Comigo-ninguém-pode', item: 'comigo', q: [1, 2], dias: 2 }, aninga: { nome: 'Aninga', item: 'aninga', q: [1, 2], dias: 2 }, acacu: { nome: 'Açacu', item: 'acacu', q: [1, 2], dias: 2, vazio: 'n_acacuV' }, trombeta: { nome: 'Toé', item: 'trombeta', q: [1, 2], dias: 2, vazio: 'n_trombetaV' },
  cuia: { nome: 'Cuieira', item: 'cuia', q: [2, 3], dias: 2, vazio: 'n_cuiaV' }, raio: { nome: 'Pedra-de-raio', item: 'pedraraio', q: [1, 1], dias: 5, bater: 90 },
  seca: { nome: 'Árvore seca', item: 'madeira', q: [2, 3], dias: 3, bater: 60 }, ferro: { nome: 'Veio de ferro', item: 'ferro', q: [2, 3], dias: 4, bater: 70 }
};
/* loja: [item, preço de compra] */
const LOJA_TIAO = [['isca', 4], ['flecha', 4], ['atadura', 12], ['antidoto', 18], ['galho', 3], ['fibra', 3], ['couro', 14], ['ferro', 18], ['cuia', 5], ['dardo', 2]];
const LOJA_RUFINO = [['madeira', 7], ['ferro', 14], ['tocha', 9], ['espeto', 16], ['flechaF', 11]];
const LOJA_JACI = [['iscaviva', 9], ['isca', 4], ['fibra', 2], ['peixeassado', 14], ['antidoto', 18], ['urucum', 6], ['lume', 12], ['madeira', 6], ['cuia', 6], ['dardo', 2]];
/* o que sai das urnas, em ordem; cada uma também tem moedas */
const URNAS = [{ iscaviva: 4, lume: 2 }, { ferro: 5 }, { mel: 2, erva: 4 }, { presa: 3, couro: 3 }, { casca: 4 }, { iscaviva: 3, urucum: 4 }, { ferro: 4, madeira: 3 }, { cha: 2, antidoto: 1 }, { fibra: 14 }, { flechaF: 10 }, { couro: 5 }, { lume: 4, cogumelo: 4 }];
const NOME_PEIXE = 'Peixe (qualquer um)';
const nomeItem = id => id === '$peixe' ? NOME_PEIXE : (ITENS[id] || ARMAS[id] || ROUPAS[id] || { nome: id }).nome;
const DICAS = [
  'De sexta a domingo a Caipora fica mais forte, e o prêmio dela também.',
  'O Tião vende fumo de corda. A Caipora aceita como oferenda.',
  'Ande devagar com {lento} para chegar perto de um veado sem ele fugir.', 'Aparar no instante do golpe atordoa o inimigo.', 'Queixada só vira devagar no meio da investida. Saia de lado.',
  'Tocosseco racha fácil com machado.', 'O peixe cansa: puxe quando a linha acalmar, solte quando ele arrancar.', 'À noite o lago tem outros donos. Leve uma tocha.', 'Varal cheio à noite é comida pronta de manhã.',
  'Segure {usar} para lançar a linha mais longe. Mire na sombra dos cardumes.', 'Sombra grande e sozinha na água? É peixe raro.', 'Cada água tem seu peixe. Cachoeira, igapó, lagoa e rio grande guardam espécies diferentes.', 'As urnas de barro guardam moedas e material.',
  'Jogue frascos com {frasco}. Toé confunde: os bichos brigam entre si.', 'Jacaré vira devagar. Ataque pelo lado, mas cuidado com o rabo.', 'Tronco parado na beira da água? Pode ter olho.', 'Marimbondo não gosta de tocha.', 'Dizem que tem uma espada presa numa pedra na Capela Queimada.', 'A arma ganha um golpe mestre no nível V. Segure {ataque} para usar.', 'A caranguejeira para antes de pular. Esquive nessa hora.', 'Pedra-de-raio brilha à noite na campina, na capela e na Mata Virada.'
];
