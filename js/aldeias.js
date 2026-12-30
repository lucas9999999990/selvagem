'use strict';
/* ============================================================
   ALDEIAS: quatro lugares com fogo, bancada, pilão, varal, horta,
   loja e cama. Gente com rotina, andarilhos, galinhas, pássaros,
   o acampamento que cresce e a hora de acordar
   ============================================================ */
const ALDEIAS = {
  urucum: { lider: 'jandira', loja: 'moaci' }, tambor: { lider: 'benedita', loja: 'tobias' },
  canoas: { lider: 'raimundo', loja: 'marlene' }, arara: { lider: 'ubira', loja: 'potira' }
};
/* quem é quem: v = aldeia, spr = desenho, onde = nome do ponto no mapa */
const PESSOAS = {
  jandira: { v: 'urucum', nome: 'Jandira' }, aru: { v: 'urucum', nome: 'Seu Aru' }, moaci: { v: 'urucum', nome: 'Moaci' }, caua: { v: 'urucum', nome: 'Cauã', spr: 'menino', cri: 1 }, taina: { v: 'urucum', nome: 'Tainá', spr: 'menina', cri: 1 },
  benedita: { v: 'tambor', nome: 'Dona Benedita' }, tobias: { v: 'tambor', nome: 'Mestre Tobias' }, luzia: { v: 'tambor', nome: 'Luzia' }, dito: { v: 'tambor', nome: 'Dito', spr: 'menino', cri: 1 }, zeze: { v: 'tambor', nome: 'Zezé', spr: 'menina', cri: 1 },
  raimundo: { v: 'canoas', nome: 'Seu Raimundo' }, marlene: { v: 'canoas', nome: 'Marlene' }, biu: { v: 'canoas', nome: 'Biu', spr: 'menino', cri: 1 }, lica: { v: 'canoas', nome: 'Lica', spr: 'menina', cri: 1 },
  ubira: { v: 'arara', nome: 'Ubiratã' }, potira: { v: 'arara', nome: 'Potira' }, caue: { v: 'arara', nome: 'Seu Cauê', spr: 'aru' }, ibi: { v: 'arara', nome: 'Ibi', spr: 'menina', cri: 1 }, ruda: { v: 'arara', nome: 'Rudá', spr: 'menino', cri: 1 }
};
const ANDAM = { tropeiro: ['Zé Tropeiro', 'chico'], rosa: ['Rosa', 'luzia'], bento: ['Bento', 'moaci'], firmina: ['Firmina', 'marlene'] };
for (const i in PESSOAS) { NOMES[i] = PESSOAS[i].nome; const s = PESSOAS[i].spr; if (s) ARTE.ui['p_' + i] = ARTE.ui['p_' + s]; } for (const i in ANDAM) { NOMES[i] = ANDAM[i][0]; ARTE.ui['p_' + i] = ARTE.ui['p_' + ANDAM[i][1]]; }
const LOJAS = {
  urucum: { nome: 'Banca do Moaci', l: [['flecha', 3], ['fibra', 2], ['cuia', 5], ['urucum', 5], ['p_andiroba', 26], ['antidoto', 16], ['f_curare', 24], ['mel', 14], ['fumo', 12]] },
  tambor: { nome: 'Forja do Mestre Tobias', l: [['ferro', 15], ['madeira', 6], ['pedra', 2], ['tocha', 7], ['flechaF', 10], ['couro', 12], ['osso', 6], ['espeto', 15], ['milho', 5]] },
  canoas: { nome: 'Banca da Marlene', l: [['isca', 3], ['iscaviva', 8], ['peixeassado', 12], ['fibra', 2], ['antidoto', 17], ['atadura', 11], ['ovo', 6], ['tocha', 8]] },
  arara: { nome: 'Banca da Potira', l: [['f_timbo', 18], ['f_acacu', 22], ['p_copaiba', 24], ['cuia', 5], ['flecha', 3], ['mel', 14], ['tocha', 8], ['cogumelo', 4]] },
  andarilho: { nome: 'Alforje de viagem', l: [['atadura', 11], ['tocha', 7], ['flechaF', 11], ['isca', 4], ['espeto', 14], ['ferro', 17], ['fumo', 13]] }
};
for (const k in LOJAS) LOJAS[k].l = LOJAS[k].l.filter(([i]) => ITENS[i] || i === 'ovo' || i === 'milho');
Object.assign(ITENS, { ovo: { nome: 'Ovo caipira', tipo: 'comida', v: 3, cura: 24, d: 'Do galinheiro.' }, milho: { nome: 'Milho assado', tipo: 'comida', v: 2, cura: 16, folego: 1, d: 'Recupera um pouco de vida e o fôlego.' } });


/* ------------------------ Obras novas do acampamento ------------------------ */
Object.assign(OBRAS, {
  casa: { nome: 'Casa de barro', p: { madeira: 10, fibra: 12, pedra: 10 }, d: 'Dormir nela dá 25 de vida a mais até o dia acabar.' },
  cozinha: { nome: 'Cozinha', p: { madeira: 8, fibra: 10, pedra: 6, ferro: 2 }, d: 'Tudo o que você cozinhar, em qualquer fogueira, rende o dobro.' },
  poco: { nome: 'Poço', p: { pedra: 14, madeira: 3, fibra: 4 }, d: 'Uma vez por dia, a água enche a vida e o fôlego.' },
  galinheiro: { nome: 'Galinheiro', p: { madeira: 6, fibra: 10 }, d: 'Três galinhas soltas no acampamento e ovos toda manhã.' },
  roca: { nome: 'Roça de milho', p: { galho: 6, fibra: 6, pedra: 4 }, d: 'Dá milho dia sim, dia não.' }
});
const ICONE_OBRA = { casa: 'pedra', cozinha: 'moqueca', poco: 'cuia', galinheiro: 'ovo', roca: 'milho' }, LUGAR_OBRA = { casa: [108, -148], cozinha: [28, 146], poco: [-166, -58], galinheiro: [184, -34], roca: [-120, -128] };

/* ------------------------ Favores: um para cada inimigo novo ------------------------ */
const mortosDe = t => S.mortos[t] || 0;
const FAVORES = {
  formigas: { v: 'urucum', quem: 'jandira', t: 'correicao', n: 2, nome: 'As formigas vêm pela roça', nota: 'Acabe com 2 correições. Lâmina quase não faz nada: use tocha acesa, flecha de fogo ou frasco.', conta: 'Correições', pede: ['As formigas-de-correição estão descendo. Onde elas passam não sobra folha, nem galinha.', 'Facão não resolve, eu já vi gente tentar. Fogo resolve. Tocha, flecha acesa, frasco.', 'Queime duas trilhas delas e a roça se salva.'], feito: ['A roça está de pé. As galinhas também.', 'Tome. É óleo de andiroba do bom, e umas moedas para a viagem.'], premio() { ganhar('p_andiroba', 4); S.moedas += 110; ganharXP(110); } },
  cacadores: { v: 'urucum', quem: 'aru', t: 'cacador', n: 3, nome: 'Homens de espingarda', nota: 'Derrote 3 caçadores de espingarda nas trilhas. A linha vermelha é a mira: saia dela antes do tiro.', conta: 'Caçadores', pede: ['Tem gente de fora na trilha. Um atira, outro laça, outro arma ferro no chão.', 'Matam bicho e deixam a carne apodrecer. Levam só o couro.', 'O tiro avisa: ele aponta, para, e só depois puxa. É nessa parada que você sai da frente.'], feito: ['Os bichos voltaram a beber no igarapé. Eu ouvi.', 'Flecha com ponta de fogo. Guarde para quem merece.'], premio() { ganhar('flechaF', 24); ganhar('f_curare', 3); S.moedas += 140; ganharXP(130); } },
  secos: { v: 'tambor', quem: 'benedita', t: 'secoQ', n: 2, nome: 'O que a terra não quis', nota: 'Queime 2 corpos-secos, à noite, na Capela Queimada, na Tapera ou na Derrubada. Eles levantam se você não queimar.', conta: 'Corpos queimados', pede: ['Foi homem ruim em vida. A terra não quis, o céu também não.', 'De noite ele anda perto da capela e da tapera. Você derruba, ele levanta.', 'Derrube e queime. Tocha na mão, chegue perto do corpo. Duas vezes, que são dois.'], feito: ['Dormi com a janela aberta. Primeira vez desde a chuva grande.', 'Esse osso é de um deles. Não faça essa cara. Ele não soube morrer, e agora não vai deixar você.'], premio() { ganhar('a_seco', 1); S.moedas += 100; ganharXP(150); } },
  sucuris: { v: 'canoas', quem: 'raimundo', t: 'sucuri', n: 1, nome: 'A que virou a canoa', nota: 'Derrote uma sucuri. Elas ficam na água do igapó, do brejo e do igarapé. Se ela agarrar, aperte atacar e esquivar sem parar.', conta: 'Sucuri', pede: ['Virou minha canoa como quem vira uma folha. Era mais grossa que a minha perna.', 'Ela fica quieta na água, só o olho de fora. Quando pega, aperta.', 'Se pegar você, não fique parado. Bata, torça, empurre. Ela solta.'], feito: ['Essa é das grandes. Mediram? Não meçam. Ninguém vai acreditar.', 'Do couro dela eu fiz isso. Corda nenhuma segura quem usa.'], premio() { ganhar('a_sucuri', 1); S.moedas += 90; ganharXP(150); } },
  cabeca: { v: 'arara', quem: 'potira', t: 'cumacanga', n: 3, nome: 'A cabeça que passeia', nota: 'Apague 3 cumacangas, à noite, na Campina ou na Mata Virada. No ar elas quase não sentem: apare o voo e bata quando caírem.', conta: 'Cumacangas', pede: ['Toda sexta uma cabeça sai voando do corpo, com o cabelo pegando fogo.', 'Minha avó dizia Cumacanga. Vai para a campina, e queima o capim todo.', 'No ar você só arranha. Espere ela vir e apare. Aí ela cai, e no chão é só uma cabeça.'], feito: ['Três! E você voltou com a sua no lugar.', 'Guardei uma brasa da primeira que caiu aqui. Nunca apagou. É sua.'], premio() { ganhar('a_brasa', 1); S.moedas += 110; ganharXP(170); } },
  capelobo: { v: 'arara', quem: 'ubira', t: 'capelobo', n: 1, nome: 'Pé de garrafa', nota: 'Derrote o Capelobo, no fundo da mata. O pelo é duro: bata na barriga quando ele abrir os braços.', conta: 'Capelobo', pede: ['Você viu o rastro? Redondo, como fundo de garrafa. É ele.', 'Focinho de tamanduá, corpo de gente. Grita no escuro para você correr para o lado errado.', 'Flecha bate no pelo e cai. Só a barriga sente. E ele só mostra a barriga quando abre os braços para te pegar.'], feito: ['Eu senti o chão quando ele caiu.', 'A língua é sua. Quem carrega se levanta mais rápido da briga.'], premio() { ganhar('a_lingua', 1); S.moedas += 160; ganharXP(260); } }
};
const feitos = i => Math.max(0, mortosDe(FAVORES[i].t) - (S.flags['base_' + i] || 0));
const bichoPerto = t => { let m = null, md = 1e9; for (const [k, x, y] of MAPA.bichos) if (k === t) { const d = dist(x, y, P.x, P.y); if (d < md) { md = d; m = [x, y]; } } return m; };
for (const i in FAVORES) { const F = FAVORES[i]; MISSOES['fav_' + i] = { nome: F.nome, nota: () => feitos(i) >= F.n ? `Volte e conte para ${NOMES[F.quem]}, em ${NOMES_LUGAR[F.v]}.` : F.nota, passos: () => [[`${F.conta}: ${Math.min(F.n, feitos(i))} de ${F.n}`, feitos(i) >= F.n]], alvo: () => feitos(i) >= F.n ? MAPA.aldeias[F.v].gente[PESSOAS[F.quem].onde || F.quem] : bichoPerto(F.t === 'secoQ' ? 'corposeco' : F.t) }; }
const QUATRO = Object.keys(ALDEIAS);
MISSOES.aldeias = { nome: 'Fumaça na mata', nota: () => `Conheça as quatro aldeias. Você visitou ${visitadas()} de 4. A seta leva à mais próxima.`, passos: () => QUATRO.map(k => [NOMES_LUGAR[k], !!S.vistos[k]]), alvo: () => { let m = null, md = 1e9; for (const k of QUATRO) if (!S.vistos[k]) { const [x, y] = MAPA.aldeias[k].p, d = dist(x, y, P.x, P.y); if (d < md) { md = d; m = [x, y + 40]; } } return m; } };
const visitadas = () => QUATRO.filter(k => S.vistos[k]).length;
function favorDe(id) { for (const i in FAVORES) if (FAVORES[i].quem === id && S.miss['fav_' + i] !== 'feita') return i; return null; }

/* ------------------------ Conversa ------------------------ */
const PAPO = {
  jandira: ['A maloca é de todos. O silêncio também.', 'Urucum não é só para pintar. Mosquito não gosta.', 'Se a febre voltar, eu mando avisar a Zefa.'], aru: ['A Caipora fuma do meu fumo. Não diga que eu disse.', 'Quem anda de noite sem fogo está pedindo companhia.', 'Queixada anciã bate no chão antes de correr. Preste atenção na pata.'], moaci: ['Flecha boa é a que volta.', 'Troco por couro, osso, o que tiver.'],
  benedita: ['Quem bateu nesse tambor primeiro veio andando de muito longe.', 'Sábado tem roda. Traga a sua fome.', 'Aqui ninguém dorme sem comer.'], tobias: ['Ferro frio não se dobra. Gente também não.', 'A bancada é sua, mas não me perca o martelo.'], luzia: ['Farinha torrada no ponto canta no tacho. Escute.', 'O Dito comeu três beijus e jura que foi um.'],
  raimundo: ['O lago tem dono. Eu só peço licença.', 'Remando daqui, o cais do Tião fica logo ali do outro lado.', 'O rio encheu dois dedos. Hoje tem peixe.'], marlene: ['Peixe fresco! Fresco de ontem, vai.', 'A Jaci desenha peixe. Eu frito.'],
  ubira: ['As araras avisam antes de mim.', 'A mata daqui tem ouvido. Fale baixo.'], potira: ['Frasco se joga. Não se cheira.', 'Essa cor vem de uma semente deste tamanhinho.'], caue: ['Já fui novo. Não recomendo a ninguém.', 'De noite, quando grita e o eco vem errado, é o Capelobo.']
}, PAPO_CRI = ['Aposto que você não me pega!', 'Você luta com onça? De verdade?', 'A galinha branca é minha. As outras também.', 'Conta a do Mapinguari de novo!', 'Quando eu crescer vou ter um facão desse tamanho.', 'Minha vó disse que você ronca.'];
function conversaAldeia(id) {
  const q = PESSOAS[id], v = q.v, A = ALDEIAS[v], op = [], f = S.flags; if (q.cri) return UI.falar([[id, escolha(PAPO_CRI)]]);
  const oi = !f['oi_' + v] && id === A.lider, fav = favorDe(id), F = fav && FAVORES[fav], m = fav && S.miss['fav_' + fav];
  if (F && m === 'ativa' && feitos(fav) >= F.n) return UI.falar(F.feito.map(t => [id, t]), () => { F.premio(); Historia.fechar('fav_' + fav, 0); Aldeias.marcas(); salvar(); });
  if (F && !m) op.push({ t: oi || fav === 'formigas' ? 'Precisam de ajuda com alguma coisa?' : 'O que está acontecendo por aqui?', d: F.nome, fn: () => UI.falar(F.pede.map(t => [id, t]), () => { f['base_' + fav] = mortosDe(F.t); Historia.abrir('fav_' + fav); S.segue = 'fav_' + fav; Aldeias.marcas(); salvar(); }) });
  if (F && m === 'ativa') op.push({ t: 'Como é que eu faço mesmo?', d: `${F.conta}: ${feitos(fav)} de ${F.n}`, fn: () => UI.falar([[id, F.pede[F.pede.length - 1]]]) });
  if (id === A.loja) op.push({ t: 'Quero comprar e vender.', fn: () => UI.abrir('loja', v) }); if (op.length) op.push({ t: 'Até mais.' });
  const l = oi ? [[id, { urucum: 'Você é quem apagou a febre da mata. Entre.', tambor: 'Pode chegar. Quem vem de facão guardado é visita.', canoas: 'Encosta, encosta. Aqui toda canoa tem lugar.', arara: 'As araras avisaram que vinha gente. Seja bem-vindo.' }[v]], [id, 'O fogo, a bancada, o pilão, o varal e a horta são de quem chega. Use como se fosse no seu acampamento.'], [id, 'A casa de hóspede também. Durma e acorde na hora que quiser.']] : festa() && id !== A.loja ? [[id, escolha(['Hoje é sábado! Vai ficar aí parado?', 'Entra na roda, a noite é curta.'])]] : [[id, escolha(PAPO[id])]];
  UI.falar(l, () => { if (oi) { f['oi_' + v] = 1; Aldeias.marcas(); salvar(); } }, op.length ? op : null);
}
const RUMOR = ['No fundo da mata tem um grito que vem do lado errado. Eu dou a volta.', 'Bicho de cor estranha, brilhando? É ancião. Paga bem, mas bate feio.', 'Em sábado tem roda de tambor nas quatro aldeias. Eu vou em todas que as pernas deixam.', 'Se vir a linha vermelha no peito, não pense. Pule.', 'O poço de cada aldeia enche o cantil e cura o corpo. Uma vez por dia.', 'Na Vila das Canoas dá para remar até o cais do Tião.', 'De noite na campina passa uma cabeça sem dono. Dormi na aldeia, eu não sou bobo.'];
for (const i in PESSOAS) Historia['c_' + i] = () => conversaAldeia(i);
for (const i in ANDAM) Historia['c_' + i] = () => UI.falar([[i, escolha(RUMOR)]], null, [{ t: 'O que você leva aí?', d: 'Comprar e vender', fn: () => UI.abrir('loja', 'andarilho') }, { t: 'Boa viagem.' }]);

/* ------------------------ Gente com rotina ------------------------ */
const festa = () => diaSemana() === 5 && S.hora >= 18.3 && S.hora < 22.6;
class Aldeao extends Morador {
  constructor(id, spr, x, y, casa, i, op = {}) { super(id, x, y, { spr, semBloco: 1, casa, i, af: 0, px: x, py: y, alvo: null, t: irnd(0, 400), ...op }); if (op.cri) this.v = 1.5; }
  destino() {
    const h = S.hora, cri = this.cri, A = this.A; if (h < 5.4 + (this.i % 3) * .3 || h >= (cri ? 20.6 : 22.4) && !(festa())) return { x: this.casa[0], y: this.casa[1], dorme: 1 };
    if (festa() && !cri) { const a = this.i / 5 * TAU + J.t * .006; return { x: A.fogo[0] + Math.cos(a) * 58, y: A.fogo[1] + 4 + Math.sin(a) * 44, danca: 1 }; }
    if (h < 7.2 || h >= 18.2) { const a = this.i / 5 * TAU + .5; return { x: A.fogo[0] + Math.cos(a) * 46, y: A.fogo[1] + 6 + Math.sin(a) * 32, senta: 1 }; }
    if (cri) { if (!this.pt || this.t > this.fimPt) { const a = rnd(TAU); this.pt = [A.fogo[0] + Math.cos(a) * rnd(50, 120), A.fogo[1] + 20 + Math.sin(a) * rnd(40, 84)]; this.fimPt = this.t + irnd(70, 220); } return { x: this.pt[0], y: this.pt[1] }; }
    if (this.t > (this.fimPt || 0)) { this.volta = !this.volta; this.fimPt = this.t + (this.volta ? irnd(900, 1900) : irnd(300, 700)); const a = rnd(TAU); this.pt = this.volta ? [this.px, this.py] : [A.fogo[0] + Math.cos(a) * 74, A.fogo[1] + 10 + Math.sin(a) * 58]; } return { x: this.pt[0], y: this.pt[1] };
  }
  tick() {
    this.t++; const longe = Math.abs(this.x - P.x) > 760 || Math.abs(this.y - P.y) > 620; if (longe && (this.t + this.i * 7) % 30) return; const q = this.destino(), d = dist(this.x, this.y, q.x, q.y), dp = dist(this.x, this.y, P.x, P.y);
    if (longe) { this.x = q.x; this.y = q.y; this.fora = q.dorme ? 1 : 0; this.an = q.senta ? 'senta' : 'para'; return; }
    if (this.fora) { if (q.dorme) return; this.fora = 0; this.x = this.casa[0]; this.y = this.casa[1]; }
    if (dp < (this.cri ? 26 : 44) && !q.dorme && !q.danca && P.est !== 'morta') { this.an = 'para'; this.q = Math.floor(J.t / 17 + this.i) % 4; this.ang = Math.atan2(P.y - this.y, P.x - this.x); return; }
    if (q.danca) { const a = Math.atan2(q.y - this.y, q.x - this.x); if (d > 10) this.passo(a, Math.min(1.5, d * .1 + .4)); else { this.x = q.x; this.y = q.y; this.an = 'anda'; this.q = (J.t / 7 + this.i * 2 | 0) % 8; this.ang = a; } this.z = Math.abs(Math.sin(J.t * .11 + this.i)) * 2; return; } this.z = 0;
    if (d > (q.dorme ? 12 : 8)) { this.passo(Math.atan2(q.y - this.y, q.x - this.x), this.cri ? 1.55 : q.dorme || q.senta ? 1.0 : .8); if (this.preso > 80) { this.preso = 0; if (q.dorme) this.fora = 1; else if (q.senta) { this.x = q.x; this.y = q.y; desentalar(this, 5); } else this.fimPt = 0; } return; }
    if (q.dorme) { this.fora = 1; return; } this.an = q.senta ? 'senta' : 'para'; this.q = q.senta ? 0 : Math.floor(J.t / 17 + this.i) % 4; this.ang = q.senta ? Math.atan2(this.A.fogo[1] - this.y, this.A.fogo[0] - this.x) : this.base;
  }
  passo(a, v) { const x0 = this.x, y0 = this.y; mover(this, Math.cos(a + (this.dv || 0)) * v, Math.sin(a + (this.dv || 0)) * v * .9, 5); if (dist(x0, y0, this.x, this.y) < v * .4) { this.preso = (this.preso || 0) + 1; if (this.preso % 12 === 1) this.dv = this.dv ? 0 : chance(.5) ? 1.3 : -1.3; } else { this.preso = Math.max(0, (this.preso || 0) - .5); if (J.t % 34 === 0) this.dv = 0; } this.ang = a + (this.dv || 0); this.an = 'anda'; this.af += v * .15; this.q = Math.floor(this.af) % 8; }
  des(g, x, y) { super.des(g, x, y - (this.z || 0)); }
}
/* quem anda de aldeia em aldeia pelas trilhas, de dia e de noite, com um lampião */
const Trilhas = {
  // pontes e praças que emendam as trilhas
  liga: [[[3330, 990], [3330, 1045], [3330, 1100]], [[2340, 3020], [2275, 3020], [2205, 3020], [2140, 3020], [2070, 3020]], Array.from({ length: 19 }, (_, i) => [3500, 2160 + i * 42]), [[800, 2350], [722, 2392], [734, 2462], [800, 2540], [800, 2600]], [[2630, 2560], [2666, 2606], [2660, 2680], [2624, 2766]], [[4010, 3010], [4060, 3012], [4110, 3010], [4170, 3010]], [[3960, 1640], [3990, 1590]], Array.from({ length: 5 }, (_, i) => [2858 + i * 24, 5186]), Array.from({ length: 5 }, (_, i) => [2824 + i * 24, 6648])],
  prep() { if (this.n) return; const n = this.n = [], z = this.z = []; for (const l of [...MAPA.trilhas, ...this.liga]) { l.forEach(([x, y], i) => { n.push([x, y]); z.push([]); const k = n.length - 1; if (i) { z[k].push(k - 1); z[k - 1].push(k); } }); } for (let i = 0; i < n.length; i++) if (z[i].length < 2) for (let j = 0; j < n.length; j++) if (Math.abs(j - i) > 2 && dist(...n[i], ...n[j]) < 72) { z[i].push(j); z[j].push(i); } },
  perto(x, y) { this.prep(); let m = 0, md = 1e9; this.n.forEach(([a, b], i) => { const d = dist(a, b, x, y); if (d < md) { md = d; m = i; } }); return m; },
  rota(a, b) { this.prep(); const v = new Int32Array(this.n.length).fill(-1), q = [a]; v[a] = a; for (let i = 0; i < q.length; i++) { if (q[i] === b) break; for (const j of this.z[q[i]]) if (v[j] < 0) { v[j] = q[i]; q.push(j); } } if (v[b] < 0) return null; const r = [b]; while (r[r.length - 1] !== a) r.push(v[r[r.length - 1]]); return r.reverse(); }
};
class Andarilho extends Aldeao {
  constructor(id, i) { const k = Object.keys(ALDEIAS)[i % 4], [x, y] = MAPA.aldeias[k].p; super(id, ANDAM[id][1], x, y + 60, [x, y], i); this.onde = Trilhas.perto(x, y + 150); this.r2 = null; }
  novo() { const L = [...Object.keys(ALDEIAS).map(k => MAPA.aldeias[k].p), M.L.acampamento, M.L.cais, M.L.seringal, M.L.praia, M.L.derrubada, M.L.igarape], [x, y] = escolha(L); this.r2 = Trilhas.rota(this.onde, Trilhas.perto(x, y)); this.k = 0; this.para = irnd(200, 700); }
  tick() {
    this.t++; if (!this.r2) this.novo(); if (this.para > 0) { this.para--; this.an = 'para'; this.q = Math.floor(J.t / 17) % 4; if (dist(this.x, this.y, P.x, P.y) < 80) this.ang = Math.atan2(P.y - this.y, P.x - this.x); this.lampiao(); return; } if (!this.r2 || this.k >= this.r2.length) { this.r2 = null; return; }
    const dp = dist(this.x, this.y, P.x, P.y), [a, b] = Trilhas.n[this.r2[this.k]], tx = a + Math.sin(this.i * 2.1 + this.k) * 9, ty = b + Math.cos(this.i * 1.3 + this.k) * 7, d = dist(this.x, this.y, tx, ty); if (d < 9) { this.onde = this.r2[this.k++]; this.preso = 0; return; }
    if (dp > 130) this.oi = 0; if (dp < 46 && P.est !== 'morta' && (this.oi = (this.oi || 0) + 1) < 300) { this.an = 'para'; this.q = Math.floor(J.t / 17) % 4; this.ang = Math.atan2(P.y - this.y, P.x - this.x); this.lampiao(); return; } const an = Math.atan2(ty - this.y, tx - this.x); if (dp > 700) { this.x += Math.cos(an) * 1.0; this.y += Math.sin(an) * .95; return; } this.passo(an, 1.0); if (this.preso > 90) { this.preso = 0; if (dp > 420) { this.x = tx; this.y = ty; } this.k++; } this.lampiao();
  }
  lampiao() { if (ehNoite()) luz(this.x + Math.cos(this.ang) * 8, this.y - 16, 96, '#ffb860', .95); }
}
class Galinha {
  constructor(x, y, i, cx, cy, r) { Object.assign(this, { x, y, cx, cy, raio: r, r: 4, ave: 1, i, pele: 'galinha' + i % 3, ang: rnd(TAU), an: 'anda', q: 0, af: rnd(9), t: irnd(0, 200), esc: .5 }); }
  tick() { this.t++; this.fora = S.hora < 5.3 || S.hora > 18.9 ? 1 : 0; if (this.fora) return; const d = dist(this.x, this.y, P.x, P.y); if (d > 760) return; if (d < 30 && Math.hypot(P.vx, P.vy) > .8) { if (!(this.susto > 0)) { Som.fx('galinha', .8); for (let i = 0; i < 4; i++) part(this.x, this.y, { z: 8, vx: rnd(-.8, .8), vz: rnd(.2, .8), g: .02, cor: ['#f6f2e2', '#c86c30', '#5e5e6a'][this.i % 3], v: 40 }); } this.susto = 34; this.fa = Math.atan2(this.y - P.y, this.x - P.x) + rnd(-.5, .5); }
    if (this.susto > 0) { this.susto--; this.vai(this.fa, 2.1); return; } if (this.t > (this.fim || 0)) { this.modo = chance(.55) ? 'bica' : 'anda'; this.fim = this.t + irnd(50, 190); const l = dist(this.x, this.y, this.cx, this.cy) > this.raio; this.fa = l ? Math.atan2(this.cy - this.y, this.cx - this.x) : rnd(TAU); } if (this.modo === 'bica') { this.an = 'bica'; this.q = (this.t / 11 | 0) % 5 < 2 ? 1 : 0; } else this.vai(this.fa, .5); }
  vai(a, v) { mover(this, Math.cos(a) * v, Math.sin(a) * v * .9, 4); this.ang = a; this.an = 'anda'; this.af += v * .28; this.q = Math.floor(this.af) % 4; }
  des(g, x, y) { const a = ARTE.bichos[this.pele][this.an][dir8(this.ang)]; des(g, folha(FOLHA_DE[this.pele]), a[this.q % a.length], meio(x), meio(y - (this.susto > 0 ? Math.abs(Math.sin(this.t * .5)) * 5 : 0))); }
}

/* ------------------------ O que vive junto ------------------------ */
const Aldeias = {
  gente: null, portas: [],
  aqui() { if (this._t === J.t && this._s === S) return this._a; this._t = J.t; this._s = S; this._a = null; for (const k in ALDEIAS) { const [x, y] = MAPA.aldeias[k].p; if (dist(P.x, P.y, x, y) < 240) this._a = k; } return this._a; },
  cama(k) { if (k === 'faz' && S.faz) { const c = S.faz.c.find(c => c.t === 'casaf2') || S.faz.c.find(c => c.t === 'casaf1'); if (c) { return c.t === 'casaf1' ? Faz.gira(c, -16, 30) : Faz.gira(c, 0, 38); } } if (k && MAPA.aldeias[k]) { const [x, y] = MAPA.aldeias[k].dorme; return [x + 4, y + 26]; } const [ax, ay] = M.L.acampamento; if (k === 'casa' && S.obras.casa) return [ax + LUGAR_OBRA.casa[0] - 16, ay + LUGAR_OBRA.casa[1] + 40]; return [ax - 70, ay - 8]; },
  // montados junto com o acampamento: fogo, bancada, pilão, varal, horta
  props() {
    this.portas = []; for (const k in ALDEIAS) { const A = MAPA.aldeias[k]; prop('fogueira', ...A.fogo, { id: 'fogueira', fogo: 1, ald: k }); prop('bancada', ...A.bancada, { id: 'bancada', ald: k }); prop('pilao', ...A.pilao, { id: 'pilao', ald: k }); prop('varal', ...A.varal, { id: 'varal', ald: k }); prop('horta', ...A.horta, { id: 'horta', ald: k }); this.portas.push({ x: A.dorme[0], y: A.dorme[1], ald: k }); }
    const [ax, ay] = M.L.acampamento, c = S.obras, em = (n, q, op = {}) => prop(n, ax + LUGAR_OBRA[q][0], ay + LUGAR_OBRA[q][1], op); if (c.casa) { em('taipa1', 'casa', { som: [50, 26] }); this.portas.push({ x: ax + LUGAR_OBRA.casa[0] - 16, y: ay + LUGAR_OBRA.casa[1] + 14, ald: 'casa' }); } if (c.cozinha) em('palhoca', 'cozinha', { som: [46, 24] }); if (c.poco) em('poco', 'poco', { id: 'poco', som: [22, 12] }); if (c.galinheiro) em('galinheiro', 'galinheiro', { id: 'galinheiro', som: [26, 13] });
    if (c.roca) { const [x, y] = LUGAR_OBRA.roca, pronta = (S.rocaDia || 0) + 2 <= S.dia; for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) prop(pronta ? 'milho' + (1 + (i + j) % 2) : 'mandioca' + (1 + (i + j) % 2), ax + x + i * 17 + j * 7, ay + y + j * 18, { semBloco: 1 }); const o = prop('esteira1', ax + x + 40, ay + y + 30, { id: 'roca', semBloco: 1 }); o.dk = 0; }
    if (S.etapa >= 6) prop('cestos1', ax - 112, ay + 34, {}); if (S.etapa >= 9) { prop('roupa1', ax - 112, ay + 164, { som: [30, 6] }); prop('lenha', ax + 186, ay + 40, { som: [22, 10] }); prop('esteira2', ax - 34, ay + 92, { semBloco: 1, dk: -30 }); }
  },
  povoar() {
    if (!this.gente || this._save !== S) {
      this._save = S; this.gente = []; let i = 0; for (const id in PESSOAS) { const q = PESSOAS[id], A = MAPA.aldeias[q.v], s = q.spr || id, [x, y] = A.gente[s] || A.gente[id] || A.p, c = A.casas[i % A.casas.length]; const m = new Aldeao(id, s, x, y, [c[1], c[2] + 34], i++, { cri: q.cri, A, ald: q.v }); this.gente.push(m); }
      let j = 0; for (const id in ANDAM) this.gente.push(new Andarilho(id, j++)); for (const k in ALDEIAS) { const A = MAPA.aldeias[k]; for (let n = 0; n < A.gal; n++) { const x = A.p[0] + rnd(-90, 90), y = A.p[1] + rnd(20, 90), b = new Galinha(x, y, n + j, A.p[0], A.p[1] + 40, 110); desentalar(b, 4); this.gente.push(b); } j++; }
      this.gente.forEach(m => { if (m instanceof Aldeao && !(m instanceof Andarilho)) desentalar(m, 5); });
    }
    const [ax, ay] = M.L.acampamento; this.gente = this.gente.filter(g => !g.camp); if (S.obras.galinheiro) for (let n = 0; n < 3; n++) { const b = new Galinha(ax + 150 + n * 14, ay + 4 + n * 8, n, ax + 90, ay + 40, 130); b.camp = 1; desentalar(b, 4); this.gente.push(b); } J.gente.push(...this.gente);
  },
  marcas() { for (const g of J.gente) if (PESSOAS[g.id]) { const i = favorDe(g.id), v = PESSOAS[g.id].v, m = i && S.miss['fav_' + i]; g.marca = m === 'ativa' && feitos(i) >= FAVORES[i].n ? '!' : i && !m || g.id === ALDEIAS[v].lider && !S.flags['oi_' + v] ? '?' : null; } },
  usar(o, c) {
    if (o.id === 'poco') { const k = o.ald || 'camp', ja = (S.pocos || {})[k] === S.dia; c(o.x, o.y, 40, ja ? 'Poço: volte amanhã' : 'Beber do poço', () => { if (ja) { UI.aviso('Você já bebeu daqui hoje.'); return; } (S.pocos || (S.pocos = {}))[k] = S.dia; Som.fx('agua'); P.curar(300); P.fol = P.folMax; P.venenoT = 0; }, o.s ? o : null, 4); }
    if (o.id === 'galinheiro') { const ja = S.ovoDia === S.dia; c(o.x, o.y, 42, ja ? 'Galinheiro: volte amanhã' : 'Pegar os ovos', () => { if (ja) { UI.aviso('Elas ainda não botaram.'); return; } S.ovoDia = S.dia; Som.fx('galinha'); ganhar('ovo', 3); }, o, 4); }
    if (o.id === 'roca') { const p = (S.rocaDia || 0) + 2 <= S.dia; c(o.x, o.y - 16, 52, p ? 'Colher o milho' : 'Roça crescendo', () => { if (!p) { UI.aviso('O milho fica pronto dia sim, dia não.'); return; } S.rocaDia = S.dia; Som.fx('folha'); ganhar('milho', 5); montarProps(); }, null, 4); }
  },
  alvos(c) { for (const e of J.bichos) if (e.caido && e.tipo === 'corposeco') { const t = qtd('galho') >= 2 ? ['galho', 2, '2 galhos'] : qtd('tocha') ? ['tocha', 1, '1 tocha'] : null; c(e.x, e.y, 42, t ? `Queimar o corpo (${t[2]})` : 'Falta galho ou tocha para queimar', () => { if (!t || !e.caido) { Som.fx('nao'); return; } tirar(t[0], t[1]); queimarSeco(e); }, null, -30); } for (const o of this.portas) c(o.x, o.y + 14, 42, o.ald === 'casa' ? 'Dormir em casa' : 'Dormir na casa de hóspede', () => UI.abrir('dormir', o.ald), null, 4); for (const [x, y] of fixos('poco')) { const k = this.aqui(); if (k) this.usar({ id: 'poco', x, y, ald: k }, c); } },
  luzes(no) {
    for (const k in ALDEIAS) { const A = MAPA.aldeias[k], [x, y] = A.fogo; if (Math.abs(A.p[0] - P.x) > 760 || Math.abs(A.p[1] - P.y) > 640) continue; const f = 1 + Math.sin(J.t * .21 + x) * .05; luz(x, y - 14, 200 * f, '#ff9a48', 1); if (J.t % 6 === 0) part(x + rnd(-5, 5), y - 2, { z: rnd(14, 26), vx: rnd(-.2, .2), vz: rnd(.6, 1.3), g: -.008, cor: escolha(['#ffb040', '#ff7a20', '#ffe080']), v: 44, brilha: 1 });
      if (no) for (const [n, a, b] of A.casas) if (S.hora > 17 && S.hora < 22.8) luz(a, b + (n.startsWith('taipa') ? 26 : 34), 74, '#ffb050', .95); if (J.t % 26 === 0 && (S.hora > 5 && S.hora < 8.5 || S.hora > 16.5 && S.hora < 21)) { const [n, a, b] = A.casas[(J.t / 26 | 0) % A.casas.length]; part(a, b - 8, { z: 78, vx: .15, vz: .34, g: 0, at: 1, cor: '#b8b4a8', r: 5, v: 170, some: 2 }); }
      if (festa() && dist(P.x, P.y, x, y) < 420) { const q = J.t % 96; if ([0, 18, 30, 48, 66, 72, 84].includes(q)) Som.fx('tambor', q === 0 || q === 48 ? 1.2 : .7); if (J.t % 5 === 0) part(x + rnd(-70, 70), y + rnd(-40, 50), { z: rnd(20, 70), vz: rnd(-.1, .3), g: 0, cor: escolha(['#ffe08a', '#ff9a60', '#8ad0ff', '#b4e87a']), v: 50, brilha: 1 }); } }
  },
  tick() {
    vidaNoAcampamento(); if (J.t % 60 === 0 && S.miss.aldeias !== 'feita' && !UI.aberto() && !J.briga) { const n = visitadas(); if (n && !S.miss.aldeias) { Historia.abrir('aldeias'); if (n < 4) S.segue = S.segue || 'aldeias'; } else if (n === 4 && S.miss.aldeias === 'ativa') { S.moedas += 100; Historia.fechar('aldeias', 120); UI.aviso('100 moedas', '#f0d890'); } }
    if (J.t % 30 === 0 && this.aqui() && !this._fest && festa()) { this._fest = 1; UI.aviso('É sábado: a roda começou!', '#ffd070'); } if (!festa()) this._fest = 0; if (ehNoite() || J.chuva > .4) return; const t = J.t;
    if (t > (this.rev || 0)) { this.rev = t + irnd(2600, 5600); if (this.rev0) revoada(); this.rev0 = 1; } if (t % 90 === 0 && J.fx.filter(q => q.borb).length < 5) borboleta();
  }
};
/* no acampamento, a Nina brinca por perto e o Davi, curado, volta a andar */
function vidaNoAcampamento() {
  if (J.briga || dist(P.x, P.y, ...M.L.acampamento) > 700) return; for (const m of J.gente) {
    if (!(m.id === 'nina' && S.etapa >= 6 || m.id === 'davi' && S.etapa >= 9) || m.deitado) continue; if (!m.casaP) { m.casaP = [m.x, m.y]; m.af = 0; m.fixo = 0; m.an = 'para'; } const [fx, fy] = [M.L.acampamento[0], M.L.acampamento[1] + 40], fogo = S.hora > 18.5 || S.hora < 6, i = m.id === 'nina' ? 0 : 1;
    if (dist(m.x, m.y, P.x, P.y) < 48) { m.an = 'para'; continue; } if (fogo) m.pt = [fx + (i ? -46 : -34), fy + (i ? 8 : 34)]; else if (!m.pt || J.t > m.fimPt) { m.fimPt = J.t + irnd(160, 520) * (i + 1); const a = rnd(TAU); m.pt = [m.casaP[0] + Math.cos(a) * rnd(20, 96), m.casaP[1] + Math.sin(a) * rnd(10, 50)]; }
    const d = dist(m.x, m.y, m.pt[0], m.pt[1]); if (d > 7 && !(m.preso > 60)) { const a = Math.atan2(m.pt[1] - m.y, m.pt[0] - m.x); Aldeao.prototype.passo.call(m, a, i ? .8 : 1.3); m.base = m.ang; const b = M.blocos.find(b => b.dono === m); if (b) { b.x = m.x; b.y = m.y; } } else { if (m.preso > 60 && !fogo) { m.preso = 0; m.fimPt = 0; } m.an = fogo ? 'senta' : 'para'; m.base = fogo ? Math.atan2(fy - m.y, fx - m.x) : PI / 2; }
  }
}
function revoada() {
  const n = irnd(5, 11), dir = chance(.5) ? 1 : -1, y0 = cam.y + rnd(.1, .7) * Tela.VH, x0 = dir > 0 ? cam.x - 90 : cam.x + Tela.VW + 90, cs = escolha([[['#d8301c', '#f0b020', '#2a68c8']], [['#2a6ad0', '#f4c020', '#2a6ad0']], [['#f4f0e4', '#d8d4c8', '#f4f0e4']], [['#2c8a3a', '#e8d040', '#2c8a3a']]])[0], l = Array.from({ length: n }, (_, i) => ({ x: -Math.abs(i - n / 2) * 24 + rnd(-8, 8), y: (i - n / 2) * 20 + rnd(-6, 6), f: rnd(TAU) })), v = rnd(2.2, 3), sb = rnd(-.25, .25); Som.fx('passaro', 1);
  const pos = (q, b) => [x0 + dir * (q.t * v + b.x), y0 + b.y + q.t * sb]; J.fx.push({ t: 0, d: Math.round((Tela.VW + 520) / v), chao(g, q, X, Y) { g.fillStyle = '#0a100a'; g.globalAlpha = .22; for (const b of l) { const [x, y] = pos(q, b); g.beginPath(); g.ellipse(x - X, y - Y + 92, 6, 2.4, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }, cima(g, q, X, Y) { for (const b of l) { const [x, y] = pos(q, b), w = Math.sin(q.t * .34 + b.f), a = x - X, c = y - Y; g.fillStyle = cs[0]; g.beginPath(); g.ellipse(a, c, 5.4, 2, 0, 0, TAU); g.fill(); g.fillStyle = cs[2]; g.beginPath(); g.moveTo(a - 5 * dir, c); g.lineTo(a - 13 * dir, c - 1); g.lineTo(a - 13 * dir, c + 1.4); g.fill(); for (const s of [1, -1]) { g.fillStyle = cs[s > 0 ? 1 : 2]; g.beginPath(); g.moveTo(a + 3 * dir, c); g.lineTo(a - 3 * dir, c); g.lineTo(a - 4 * dir, c + s * (3 + 8 * (.55 + .45 * w)) - 3 * w); g.fill(); } } } });
}
function borboleta() { let x, y, k = 0; do { x = cam.x + rnd(Tela.VW); y = cam.y + rnd(Tela.VH); } while (k++ < 8 && (M.agua(x, y) || M.solido(x, y))); const cor = escolha(['#2a7ae8', '#f0a020', '#f4f0d8', '#e85a30', '#f0e040']), f = rnd(TAU); J.fx.push({ borb: 1, t: 0, d: irnd(420, 900), cima(g, q, X, Y) { if (!J.rep) { x += Math.sin(q.t * .023 + f) * .55; y += Math.cos(q.t * .031 + f) * .4; } const w = Math.abs(Math.sin(q.t * .42)), a = x - X, b = y - Y - 22 + Math.sin(q.t * .09) * 4; g.globalAlpha = Math.min(1, q.t / 30, (q.d - q.t) / 30); g.fillStyle = cor; g.beginPath(); g.ellipse(a - 1.7 * w, b, 1.9 * w + .3, 2.3, -.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(a + 1.7 * w, b, 1.9 * w + .3, 2.3, .4, 0, TAU); g.fill(); g.fillStyle = '#1a1410'; g.fillRect(a - .5, b - 1.6, 1, 3.4); g.globalAlpha = 1; } }); }

/* ------------------------ Dormir e escolher a hora de acordar ------------------------ */
const horasDeSono = h => { const n = ((h - S.hora) % 24 + 24) % 24; return n < .5 ? n + 24 : n; };
const viraDia = h => S.hora + horasDeSono(h) >= 24;
const horaTxt = h => { const m = Math.round((h % 1) * 60); return `${Math.floor(h)}h${m ? String(m).padStart(2, '0') : ''}`; };
const HORAS_BOAS = [['Amanhecer', 6], ['Manhã', 9], ['Meio-dia', 12], ['Tarde', 16], ['Anoitecer', 19], ['Meia-noite', 0]];
function janelaDormir(k) {
  if (UI.dHora === undefined || UI.dHora === null) UI.dHora = 6; const h = UI.dHora, n = horasDeSono(h), d = S.dia + (viraDia(h) ? 1 : 0), casa = k === 'casa' || k === 'faz' || ALDEIAS[k], ef = [n >= 3 ? 'Acorda com a vida cheia.' : 'Sono curto: recupera só um pouco.', S.varal.length ? (n >= 5 ? 'O varal fica pronto.' : 'O varal precisa de 5 horas.') : '', casa && n >= 5 ? '25 de vida a mais até o dia acabar.' : '', !k && S.obras.barraca && n >= 5 ? '20% mais experiência no dia.' : ''].filter(Boolean).join(' ');
  return `<section class="peq dormir"><h2>${k === 'casa' ? 'Sua casa' : k === 'faz' ? S.faz.nome || 'Sua fazenda' : ALDEIAS[k] ? 'Casa de hóspede' : 'Sua barraca'}</h2><p>Agora são ${horaTxt(Math.floor(S.hora * 2) / 2)} de ${SEMANA[diaSemana()].toLowerCase()}. Que horas você quer acordar?</p><div class="relogio"><button data-f="horaMuda" data-v="-1" data-k="hm" aria-label="Uma hora antes">−</button><b>${horaTxt(h)}</b><button data-f="horaMuda" data-v="1" data-k="hp" aria-label="Uma hora depois">+</button></div><div class="horas">${HORAS_BOAS.map(([t, q]) => `<button class="${q === h ? 'on' : ''}" data-f="horaPoe" data-v="${q}" data-k="h${q}">${t}<small>${horaTxt(q)}</small></button>`).join('')}</div><p class="ef">Dorme ${n < 1.5 ? 'uma hora' : Math.round(n) + ' horas'} e acorda ${viraDia(h) ? 'no dia seguinte, ' : 'ainda hoje, '}${SEMANA[diaSemana(d)].toLowerCase()}, dia ${d}. ${ef}</p><div class="lin"><button class="bt" data-f="dormirJa" data-foco data-k="dj">Dormir</button><button class="bt" data-f="fechar">Ficar acordado</button></div></section>`;
}
function dormir(k, h = 6) {
  if (J.briga || J.chefe || J.perigo > 0 && J.bichos.some(b => !b.morto && b.viu && !b.B.foge && b.dP < 300)) { UI.aviso('Não dá para dormir com bicho por perto.'); return; } const n = horasDeSono(h), vira = viraDia(h), d = S.dia + (vira ? 1 : 0);
  UI.cortina(() => {
    S.dia = d; S.hora = h >= 0 ? h + .02 : 6; S.cama = k || null; const m = Math.min(1, n / 3); P.hp = Math.min(P.max, Math.round(P.hp + P.max * m)); P.fol = P.folMax; if (n >= 3) P.venenoT = 0; P.regen = 0; J.chuvaAlvo = 0; J.chuva = 0; if (n >= 5) { if (!k && S.obras.barraca) S.xpBonus = S.dia; if (k) S.descanso = S.dia; } calcular(); if (S.descanso === S.dia) P.hp = P.max = J.C.max;
    const [x, y] = Aldeias.cama(k); P.x = x; P.y = y; P.ang = PI / 2; P.muda('livre'); desentalar(P, P.r); const c = J.gente.find(g => g.id === 'caramelo'); if (c && S.flags.cao === 'comigo') { c.x = P.x + 22; c.y = P.y + 8; desentalar(c, 5); } montarProps(); J.bichos = []; J.caido = []; J.proj = []; for (const g of Aldeias.gente || []) if (g.destino) { g.fora = 0; g.preso = 0; g.t += 30 - (g.t + g.i * 7) % 30; } cuidarBichos(1); camera(1);
  }, `${SEMANA[diaSemana(d)]}, dia ${d}, ${horaTxt(h)}`, () => {
    if (S.varal.length && n >= 5) { const l = S.varal.reduce((o, i) => { const q = i === 'carne' ? 'espeto' : 'peixeassado'; o[q] = (o[q] || 0) + 1; return o; }, {}); S.varal = []; for (const q in l) ganhar(q, l[q]); UI.aviso('A comida do varal ficou pronta.', '#f0d890'); } if (S.flags.venceuCaipora) Historia.povoar(); Historia.marcas(); salvar(); UI.dicaDoDia();
  });
}
