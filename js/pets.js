'use strict';
/* ============================================================
   BICHOS DE ESTIMAÇÃO: um anda com você, os outros ficam em casa.
   Caramelo é da história (seres.js). Aqui moram a onça, o tatu e as araras:
   como cada um chega, o que faz andando com você, a amizade e a página do caderno.
   ============================================================ */
const PETS = {
  caramelo: { nome: 'Caramelo', esp: 'Vira-lata', spr: ['caramelo'], cor: '#d8924a', papel: 'Faro', d: 'Morde quem te ataca e desenterra coisas pelo caminho.', come: ['osso', 'carne', 'espeto'], faro: [5400, 9000], acha: ['osso', 'pitanga', 'pedra', 'cogumelo', 'erva', 'ferro', 'isca', 'mel'],
    t3: ['Faro de ouro', 'Desenterra o dobro e, às vezes, moedas.'], t5: ['Amigo fiel', 'Com a sua vida baixa, ele late e você cura 25%. Uma vez a cada 3 minutos.'], onde: 'É o cachorro da Nina, no Pouso do Ipê. Fale com ela.' },
  onca: { nome: 'Pintada', esp: 'Onça-pintada', spr: ['p_onca'], cor: '#e2a242', papel: 'Ataque', d: 'Dá o bote de longe. É quem mais tira vida. De vez em quando traz caça.', come: ['carne', 'espeto', 'peixeassado'], faro: [6000, 9600], acha: ['carne', 'couro', 'presa', 'osso'], quando: 'trouxe caça para você.',
    t3: ['Respeito de onça', 'Quem ela morde bate 15% mais fraco por 5 segundos.'], t5: ['Caçadora da noite', 'De noite, o bote dói 60% a mais e atordoa.'], onde: 'Caçadores prenderam um filhote de onça na trilha a oeste da Aldeia Urucum.' },
  tatu: { nome: 'Bolota', esp: 'Tatu-bola', spr: ['p_tatu'], cor: '#c08a54', papel: 'Defesa', d: 'Vira bola e atropela todo mundo em linha. Chama a atenção para ele e cava pedra e ferro.', come: ['iscaviva', 'cogumelo', 'mandioca', 'feijao'], faro: [3400, 6000], acha: ['pedra', 'pedra', 'ferro', 'ferro', 'iscaviva', 'osso'], quando: 'cavou alguma coisa!',
    t3: ['Casco emprestado', 'Com ele por perto, você recebe 10% menos dano.'], t5: ['Toca de emergência', 'Com a sua vida baixa, você ganha um escudo de 30% da vida. Uma vez a cada 2 minutos.'], onde: 'Tem um tatu-bola comendo cupim no Cupinzal Aceso, no Cerrado.' },
  araras: { nome: 'Rubi e Anil', esp: 'Casal de araras', spr: ['p_arara', 'p_arara2'], cor: '#3a8ad8', papel: 'Apoio', d: 'Mergulham em cima dos inimigos, uma de cada vez, e pegam para você o que ficou no chão.', come: ['pitanga', 'pequi', 'laranja', 'manga', 'jabuticaba', 'milho'], faro: [4200, 7200], acha: ['pitanga', 'pequi', 'urucum', 'erva', 'cogumelo'], quando: 'trouxeram uma coisa da mata.', dois: 1,
    t3: ['Algazarra', 'Quem elas bicam fica lento por um instante.'], t5: ['Olho do alto', 'Você tira 12% a mais de quem elas marcaram.'], onde: 'Um casal de araras voa em cima da Vereda dos Buritis, no Cerrado.' }
};
const ORDEM_PET = Object.keys(PETS), AMIZADE = [0, 20, 50, 90, 140], NOMES_PET = { onca: ['Pintada', 'Iara', 'Jaci', 'Sombra', 'Brasa', 'Marruá', 'Flecha', 'Cunhã'], tatu: ['Bolota', 'Fuleco', 'Pelota', 'Coquinho', 'Cascudo', 'Rolinho', 'Zé Tatu', 'Moeda'], araras: ['Rubi e Anil', 'Sol e Lua', 'Caju e Céu', 'Dita e Zé', 'Brasa e Rio', 'Cravo e Rosa'] };

const Pets = {
  l: [], cdF: 0, fala: 0,
  /* ---- quem é de quem ---- */
  dado() { const p = S.pet || (S.pet = {}); for (const k of ['a', 'tem', 'n', 'dia', 'f']) if (!p[k]) p[k] = {}; return p; },
  tem(k) { return k === 'caramelo' ? S.flags.cao === 'comigo' && !!S.flags.caoResolvido : !!(S.pet && S.pet.tem && S.pet.tem[k]); },
  q() { const k = S.pet && S.pet.q; if (k === '-') return null; if (k && k !== 'caramelo' && this.tem(k)) return k; return S.flags.cao === 'comigo' ? 'caramelo' : null; },
  meu() { const k = this.q(); return k ? J.gente.find(g => g.pet === k) : null; },
  todos() { const k = this.q(); return k ? J.gente.filter(g => g.pet === k) : []; },
  nome: k => k === 'caramelo' ? nomeCao() : S.pet && S.pet.n && S.pet.n[k] || PETS[k].nome,
  verbo: (k, s, p) => PETS[k].dois ? p : s,
  leva(dx = 0, dy = 0) { this.todos().forEach((c, i) => { c.x = P.x + dx + i * 14; c.y = P.y + dy; c.rota = c.salto = null; if (!c.voa) desentalar(c, 5); }); },
  /* ---- amizade: de 1 a 5 ---- */
  pts(k) { const v = S.pet && S.pet.a && S.pet.a[k]; return v === undefined ? k === 'caramelo' ? 50 : 0 : v; },
  nv(k) { const p = this.pts(k); let n = 0; while (n < 5 && p >= AMIZADE[n]) n++; return Math.max(1, n); },
  ganha(k, n) { const d = this.dado(), a = this.nv(k); d.a[k] = Math.min(AMIZADE[4], this.pts(k) + n); const b = this.nv(k); if (b > a) { const t = b === 3 ? PETS[k].t3 : b === 5 ? PETS[k].t5 : null; UI.aviso(`Amizade ${b} com ${this.nome(k)}!${t ? ` Aprendeu: ${t[0]}.` : ' O ataque ficou 8% mais forte.'}`, '#ffb0a0'); Som.fx('nivel', .6); this.carinho(k); } },
  forca() { const k = this.q(); return k ? 1 + (this.nv(k) - 1) * .08 : 1; },
  sabe(k, n) { if (this.q() !== k || this.nv(k) < n) return false; const c = this.meu(); return !!c && dist(c.x, c.y, P.x, P.y) < 280; },
  reduz(f) { let m = 0; if (this.sabe('tatu', 3)) m += .10; if (f && f.fracoT > J.t) m += .15; return m; },
  matou(e) { const k = this.q(); if (!k || e.B && e.B.foge) return; this.ganha(k, e.mestre ? 10 : 1); },
  dia(k) { const d = this.dado(), q = d.dia[k]; return q && q.d === S.dia ? q : (d.dia[k] = { d: S.dia, c: 0, m: 0 }); },
  carinho(k) { for (const g of J.gente) if (g.pet === k) for (let i = 0; i < 5; i++) part(g.x + rnd(-7, 7), g.y, { z: 16 + (g.z || 0), vz: .6, g: 0, cor: '#e8685a', r: 2, v: 44 }); },
  voz(k, f = .8, e) { if (k === 'caramelo') Som.fx('latido', f, e); else if (k === 'onca') Som.fx('rosna', f * .9, { x: e && e.x, y: e && e.y, tom: 1.32 }); else if (k === 'tatu') Som.fx('funga', f, e); else Som.fx('arara', f, e); },

  /* ---- em casa: na fazenda, se já tem casa lá; senão, no acampamento ---- */
  casa(k) {
    const i = ORDEM_PET.indexOf(k), c = S.faz && S.faz.c.find(c => c.t === 'casaf2' || c.t === 'casaf1'); if (c) { const q = PECAS[c.t]; return [FZ.x + (c.x + (q.w || 4) / 2) * QX + (i - 1.5) * 44, FZ.y + (c.y + (q.h || 4) + 1.2) * QY + (i & 1) * 16]; }
    const [ax, ay] = M.L.acampamento; return [ax - 96 + i * 34, ay + 112 + (i & 1) * 14];
  },
  emCasa(c) {
    if (dist(c.x, c.y, P.x, P.y) > 760) return; if (!c.lar) { c.lar = this.casa(c.pet); c.pausaT = irnd(60, 240); } if (c.voa) { c.z += (0 - c.z) * .08; if (c.z < .4) c.z = 0; }
    if (c.indo) { const d = dist(c.x, c.y, ...c.indo); if (d < 5 || --c.indoT < 0) { c.indo = null; c.pausaT = irnd(160, 520); } else { c.ir(c.indo[0], c.indo[1], c.voa ? 1.6 : .8); return; } }
    if (dist(c.x, c.y, P.x, P.y) < 60) c.ang = Math.atan2(P.y - c.y, P.x - c.x); c.an = c.an === 'come' && c.pausaT > 0 ? 'come' : 'para'; c.q = Math.floor(J.t / 20 + c.n * 2) % (c.an === 'come' ? 2 : 4);
    if (--c.pausaT <= 0) { if (c.pet !== 'araras' && chance(.35) && c.an !== 'come') { c.an = 'come'; c.pausaT = irnd(120, 260); return; } for (let i = 0; i < 6; i++) { const x = c.lar[0] + rnd(-54, 54), y = c.lar[1] + rnd(-34, 40); if (M.livre(x, y, 6, c)) { c.indo = [x, y]; c.indoT = 200; break; } } c.an = 'para'; c.pausaT = irnd(120, 400); }
  },

  /* ---- põe todo mundo no lugar. chamado sempre que a vila é povoada ---- */
  povoar() {
    if (S.etapa < 0) return; const at = this.q(); this.l = this.l.filter(c => c.pet !== 'caramelo');
    for (const k of ['onca', 'tatu', 'araras']) {
      const tem = this.tem(k), livre = !tem && this.solto(); let l = this.l.filter(c => c.pet === k); if (!tem && !livre) { this.l = this.l.filter(c => c.pet !== k); continue; }
      if (!l.length) { l = PETS[k].spr.map((_, i) => new Companheiro(k, i)); this.l.push(...l); } for (const c of l) { const m = !tem ? 'livre' : k === at ? 'meu' : 'casa'; if (c.modo !== m) this.poe(c, m); }
    }
    J.gente.push(...this.l); const c = J.gente.find(g => g.id === 'caramelo'); if (c) { const fora = at !== 'caramelo' && this.tem('caramelo'); if (fora && !c.fora_) { [c.x, c.y] = c.lar = this.casa('caramelo'); desentalar(c, 5); c.salto = c.medo = null; } c.fora_ = fora; }
    if (!this.tem('onca') && this.solto()) { const g = this.jaula || (this.jaula = new Gaiola()); J.gente.push(g); M.blocos.push({ dono: g, x: g.x, y: g.y - 4, rx: 27, ry: 12 }); } else this.jaula = null;
  },
  poe(c, m) {
    const novo = c.modo === undefined; c.modo = m; c.est = ''; c.salto = c.indo = c.lar = c.rota = null; c.medo = 0; c.t = irnd(0, 60);
    if (m === 'casa') { const [x, y] = this.casa(c.pet); c.lar = [x + c.n * 20, y]; c.x = c.lar[0]; c.y = c.lar[1]; c.z = 0; c.pausaT = irnd(60, 300); desentalar(c, 6); }
    else if (m === 'livre') { const [x, y] = LAR_PET[c.pet]; c.x = x + c.n * 20; c.y = y; c.k = 0; }
    else if (novo) { c.x = P.x - 22 - c.n * 16; c.y = P.y + 8; if (!c.voa) desentalar(c, 6); }
  },
  /* os três só aparecem no mundo depois que o Caramelo voltou para casa */
  solto: () => !!(S.flags.caoResolvido || S.etapa >= 9),

  /* ---- chamar: o outro vai embora correndo e este vem de fora da tela ---- */
  chama(k) {
    if (J.briga || J.chefe) { UI.aviso('Agora não. Termine a luta primeiro.'); return; } const d = this.dado(); if (this.q() === k) { d.q = '-'; UI.aviso(`${this.nome(k)} ${this.verbo(k, 'foi', 'foram')} para casa.`); this.voz(k, .6); this.muda(); return; }
    d.q = k; Som.fx('assobio', .8); this.muda(); const a = rnd(TAU); this.todos().forEach((c, i) => { c.x = P.x + Math.cos(a) * Tela.VW * .55 + i * 20; c.y = P.y + Math.sin(a) * Tela.VH * .55; c.vem = 1; if (c.voa) c.z = 50; else { desentalar(c, 6); if (dist(c.x, c.y, P.x, P.y) > 420) { c.x = P.x - 60; c.y = P.y; desentalar(c, 6); } } }); setTimeout(() => this.q() === k && this.voz(k, .8, this.meu()), 700); UI.aviso(`${this.nome(k)} ${this.verbo(k, 'vem', 'vêm')} com você.`, '#ffe08a');
  },
  muda() { J.gente = J.gente.filter(g => !(g instanceof Companheiro) && !(g instanceof Gaiola)); M.blocos = M.blocos.filter(b => !(b.dono instanceof Gaiola)); this.povoar(); UI.ult = {}; UI.sujo = 1; salvar(); },
  ganhou(k) {
    const d = this.dado(), antes = this.q(); d.tem[k] = 1; if (d.a[k] === undefined) d.a[k] = 10; d.q = k; const eram = this.l.filter(c => c.pet === k).map(c => [c, c.x, c.y, c.z]); this.muda(); for (const [c, x, y, z] of eram) { c.x = x; c.y = y; c.z = z; } J.fx.push({ t: 0, d: 40, fim() { } }); this.carinho(k); this.voz(k, 1);
    UI.titulo(PETS[k].esp, 'Agora anda com você'); Som.fx('missao'); ganharXP(120); const n = ORDEM_PET.filter(q => q !== 'caramelo' && this.tem(q)).length; if (n === 3 && S.miss.pets === 'ativa') setTimeout(() => Historia.fechar('pets', 250), 2600); if (d.seg === k) d.seg = null; salvar();
    setTimeout(() => { if (J.est !== 'jogo' || UI.menu || UI.fila || J.perigo > 0) return; abreNome({ a: 'pet:' + k, novo: 1, volta: null }); }, 2200); if (antes) UI.aviso(`${this.nome(antes)} foi para casa. Troque de companheiro na aba Bichos.`);
  },

  /* ---- o que cada um pede para vir ---- */
  frutas() { const l = []; let f = 5; for (const i of PETS.araras.come) { const n = Math.min(f, qtd(i)); if (n) { l.push([i, n]); f -= n; } } return f ? null : l; },
  alvo(g, c, cl) {
    const k = g.pet; if (g.modo === 'livre') return LIVRE[k].alvo(g, c); if (g.modo === 'meu' || k === 'caramelo' && !g.fora_) { if (cl && !(J.perigo > 0) && !J.chefe) c(g.x, g.y, 28, this.nome(k), () => UI.abrir('bicho', k), g); return; }
    c(g.x, g.y, 28, this.nome(k), () => UI.abrir('bicho', k), g, 6);
  },

  /* ---- a cada passo ---- */
  tick() {
    if (this.cdF > 0) this.cdF--; const k = this.q(); if (k && P.est !== 'morta' && P.hp > 0 && P.hp < P.max * .28 && this.cdF <= 0 && this.nv(k) >= 5) {
      if (k === 'caramelo') { this.cdF = 10800; Som.fx('latido', 1.3); P.curar(P.max * .25); this.carinho(k); UI.aviso(`${this.nome(k)} não deixou você cair!`, '#ffb0a0'); }
      if (k === 'tatu') { this.cdF = 7200; P.escudo = Math.max(P.escudo || 0, P.max * .3); Som.fx('guarda', 1.2); onda(P.x, P.y, 60, '#e8c088'); UI.aviso(`${this.nome(k)} emprestou o casco!`, '#e8c088'); }
    }
    if (J.t % 90 === 0 && !S.miss.pets && S.flags.comecou && this.solto() && J.est === 'jogo' && !UI.pausa() && !UI.fila && !(J.perigo > 0) && !J.briga && !J.chefe && !Faz.obra && !Pesca.on && !P.monta && P.est === 'livre' && J.t - (this.ini || 0) > 420 && !['onca', 'tatu', 'araras'].every(q => this.tem(q))) this.conta();
  },
  conta() {
    UI.falar([['nina', 'Ei! Sabia que tem mais bicho precisando de amigo por aí?'], ['nina', 'Uns caçadores prenderam um filhote de onça na trilha a oeste da Aldeia Urucum. O Tião ouviu ele chorar.'], ['nina', 'E no Cerrado tem um tatu que vira bola, lá no Cupinzal, e duas araras que não se largam, na Vereda dos Buritis.'], ['heroi', 'Eu cuido deles. Um anda comigo e os outros ficam em casa.']], () => { this.dado(); Historia.abrir('pets'); S.segue = 'pets'; UI.dica('Página nova no caderno: Bichos. Ali você escolhe quem anda com você e qual pista a seta segue.'); salvar(); });
  },
  // para onde a seta aponta
  falta() { const s = S.pet && S.pet.seg, l = ['onca', 'tatu', 'araras'].filter(k => !this.tem(k)); return l.includes(s) ? s : l.sort((a, b) => dist(P.x, P.y, ...LAR_PET[a]) - dist(P.x, P.y, ...LAR_PET[b]))[0] || null; },

  /* ---- janelas ---- */
  icone(k, z = 64) { return PETS[k].spr.map((n, i) => { const s = ARTE.bichos[n].para[i ? 7 : 1][0], e = Math.min(z / s[2], z / s[3], 2.6); return `<i class="pe" style="flex:none;width:${s[2] * e}px;height:${s[3] * e}px;background-image:url(img/${FOLHA_DE[n]}.webp);background-size:${2048 / DEN * e}px auto;background-position:${-s[0] * e}px ${-s[1] * e}px"></i>`; }).join(''); },
  barra(k) { const n = this.nv(k), p = this.pts(k), a = AMIZADE[n - 1], b = AMIZADE[n]; return `<div class="amz" aria-label="Amizade ${n} de 5"><span>${'♥'.repeat(n)}<i>${'♥'.repeat(5 - n)}</i></span><div><i style="width:${b ? Math.round((p - a) / (b - a) * 100) : 100}%"></i></div></div>`; },
  tals(k) { const n = this.tem(k) ? this.nv(k) : 0, q = PETS[k]; return [[3, q.t3], [5, q.t5]].map(([v, t]) => `<li class="${n >= v ? 'ok' : ''}"><b>${t[0]}.</b> ${t[1]}${n >= v ? '' : ` <small>Amizade ${v}.</small>`}</li>`).join(''); },
  comida(k) { return PETS[k].come.filter(i => qtd(i) > 0)[0]; },
  botoes(k) {
    const q = this.dia(k), c = this.comida(k), at = this.q() === k; return `<div class="lin3"><button class="bt ${at ? 'claro' : ''}" data-f="petChama" data-v="${k}" data-k="pc${k}">${at ? 'Mandar para casa' : 'Chamar'}</button><button class="bt claro" data-f="petCome" data-v="${k}" data-k="pf${k}" ${c && q.c < 3 ? '' : 'disabled'}>${q.c >= 3 ? 'Já está de barriga cheia' : c ? `Dar ${ITENS[c].nome.toLowerCase()} (${qtd(c)})` : `${this.verbo(k, 'Gosta', 'Gostam')} de ${ITENS[PETS[k].come[0]].nome.toLowerCase()}`}</button><button class="bt claro" data-f="petNome" data-v="${k}" data-k="pn${k}">Trocar o nome</button></div>`;
  },
  pagina() {
    const at = this.q(), v = Math.round((this.forca() - 1) * 100); return `<p>Um bicho anda com você por vez. Os outros esperam ${S.faz && S.faz.c.some(c => c.t.startsWith('casaf')) ? 'na fazenda' : 'no acampamento'}. A amizade cresce lutando juntos, com carinho e com comida, até três vezes por dia. Cada nível deixa o ataque 8% mais forte${v ? `: agora, ${v}%` : ''}.</p><div class="pets">${ORDEM_PET.map(k => {
      const q = PETS[k], t = this.tem(k), seg = S.miss.pets === 'ativa' && S.segue === 'pets' && this.falta() === k; return `<div class="pet ${k === at ? 'on' : ''} ${t ? '' : 'nada'}" style="--c:${q.cor}"><div class="fig">${this.icone(k, q.dois ? 70 : 112)}</div><div class="tx"><h3>${t ? esc(this.nome(k)) : q.esp}${k === at ? ' <em>Com você</em>' : ''}</h3><small>${t ? q.esp + '. ' : ''}${q.papel}</small>${t ? this.barra(k) : ''}<p>${q.d}</p><ul>${this.tals(k)}</ul>${t ? this.botoes(k) : `<p class="onde">${q.onde}</p>${k !== 'caramelo' && S.miss.pets === 'ativa' ? `<button class="bt ${seg ? 'claro' : ''}" data-f="petPista" data-v="${k}" data-k="pp${k}" ${seg ? 'disabled' : ''}>${seg ? 'A seta já aponta para lá' : 'Seguir esta pista'}</button>` : ''}`}</div></div>`;
    }).join('')}</div>`;
  }
};
/* onde os três estão antes de virar amigos */
const LAR_PET = { onca: [505, 716], tatu: [4224, 4876], araras: [2459, 5802] }, TOCAS_TATU = [[4224, 4876], [4150, 4836], [4290, 4846], [4184, 4944], [4272, 4938]];

/* ============================================================ O COMPANHEIRO */
class Companheiro {
  constructor(k, i = 0) { Object.assign(this, { id: i ? k + i : k, pet: k, n: i, pele: PETS[k].spr[i], x: 0, y: 0, z: 0, r: 6, ang: 0, an: 'para', q: 0, af: rnd(8), t: 0, esc: k === 'onca' ? 1.15 : k === 'tatu' ? .8 : .7, cd: 60 + i * 44, faro: irnd(2400, 4200), est: '', voa: k === 'araras', vx: 0, vy: 0, paraT: 0 }); }
  tick() { this.t++; if (this.cd > 0) this.cd--; if (this.modo === 'livre') return LIVRE[this.pet].tick(this); if (this.modo === 'casa') return Pets.emCasa(this); this[this.pet](); if (!this.n) this.farejar(); }
  /* ---- escolher quem atacar: quem está brigando com você, ou a caça que você já feriu ---- */
  mira(r) { let m = null, md = r; for (const e of J.bichos) if (!e.morto && !e.caido && !e.sumiu && e.viu && !e.pacifico && !(e.agua && !this.voa) && (!e.B.foge || e.hp < e.max)) { const q = dist(e.x, e.y, P.x, P.y); if (q < md) { md = q; m = e; } } return m; }
  vel() { return (1 + hb('caoV')) * (usa('e', 'ariranha') || usaAm('a_sino') ? 1.25 : 1); }
  pressa(n) { return Math.round(n * (usa('e', 'ariranha') ? .7 : 1) * (usaAm('a_sino') ? .62 : 1) * (1 - hb('caoV'))); }
  bate(e, mult, dentes = '#f8f0dc') {
    if (e.morto || e.sumiu) return; const si = usaAm('a_sino'); e.mordT = J.t + 150; if (dentes) Luva.dentes(e.x, e.y - e.alt * .4, dentes, .6); if (chance(hb('caoS'))) Hab.sangra(e, .08); if (!e.mestre && chance(hb('caoT'))) e.atordoar(45);
    ferir(e, 0, { direto: (3 + S.nivel * .8) * mult * (usa('e', 'ariranha') ? 1.7 : 1) * (si ? 2 : 1) * Pets.forca(), tipo: 'cao' }); if (e.morto) return; if (!e.viu) e.notar(1); if (si && e.mestre) e.lentoT = Math.max(e.lentoT || 0, 40); if (!e.mestre && chance(si ? .75 : .3)) e.susto(si ? 30 : 20);
  }
  ir(x, y, v) {
    if (this.voa) return this.voar(x, y, this.z, v); const a = Math.atan2(y - this.y, x - this.x), x0 = this.x, y0 = this.y; mover(this, Math.cos(a + (this.dv || 0)) * v, Math.sin(a + (this.dv || 0)) * v * .9, 5); if (dist(x0, y0, this.x, this.y) < v * .4) this.dv = this.dv ? 0 : chance(.5) ? 1.2 : -1.2; else if (J.t % 30 === 0) this.dv = 0; this.ang = a; this.an = 'anda'; this.af += cadencia(this.pele, v); this.q = Math.floor(this.af) % 8;
  }
  voar(x, y, z, v) {
    const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy) || 1, k = Math.min(v, d * .14); this.vx += (dx / d * k - this.vx) * .14; this.vy += (dy / d * k * .92 - this.vy) * .14; this.x += this.vx; this.y += this.vy; this.z += (z - this.z) * .07; const s = Math.hypot(this.vx, this.vy); if (s > .35) this.ang += difAng(Math.atan2(this.vy, this.vx), this.ang) * .2; this.an = 'voa'; this.af += s > 2.4 || z - this.z > 4 ? .34 : .24; const plana = z - this.z < 3 && s > 1 && (this.t + this.n * 70) % 190 > 130; if (plana && Math.floor(this.af) % 8 === 0) this.af -= .24; this.q = Math.floor(this.af) % 8;
  }
  parado(n = 4) { this.an = 'para'; this.q = Math.floor(J.t / 16 + this.n * 2) % n; }
  // longe demais: aparece perto. mais longe que um pouco: corre
  segue(perto, v1, v2) { const d = dist(this.x, this.y, P.x, P.y); if (d > 520 && !this.vem || d > 900) { this.x = P.x - 26; this.y = P.y + 6; this.salto = null; if (!this.voa) desentalar(this, 5); return d; } if (d < 120) this.vem = 0; if (d > perto) this.ir(P.x, P.y, (d > 120 || this.vem ? v2 : v1) * (P.monta ? 1.35 : 1)); else this.parado(); return d; }

  /* ---- onça: ronda, abaixa e dá o bote ---- */
  onca() {
    if (this.medo > 0) { this.medo--; this.ir(this.x * 2 - this.de.x, this.y * 2 - this.de.y, 2.6); return; } const q = this.salto; if (q) {
      const e = q.e; q.t++; if (e.morto || e.sumiu) { this.salto = null; this.z = 0; desentalar(this, 5); return; }
      if (q.t <= 12) { this.ang = Math.atan2(e.y - this.y, e.x - this.x); this.an = 'bote'; this.q = 0; return; } const n = q.t - 12, k = n / 14; if (n === 1) { q.x = this.x; q.y = this.y; Pets.voz('onca', .9, this); } const ex = e.x - Math.cos(this.ang) * (e.r + 8), ey = e.y - Math.sin(this.ang) * (e.r + 5);
      if (k <= 1) { this.x = q.x + (ex - q.x) * k; this.y = q.y + (ey - q.y) * k; this.z = Math.sin(k * PI) * 15; this.an = 'bote'; this.q = 1; if (n % 3 === 0) poeira(this.x, this.y, 2); if (n === 14) { this.z = 0; const no = Pets.nv('onca') >= 5 && ehNoite(); tremer(2.5); poeira(this.x, this.y, 8); Ef.corte(e.x, e.y, e.alt * .45, 46, '#ffd890'); this.bate(e, q.forte ? 3.4 : 2.5 * (no ? 1.6 : 1), '#fff0d0'); if (!e.morto) { if (no && !e.mestre) e.atordoar(50); if (Pets.nv('onca') >= 3) e.fracoT = J.t + 300; if (q.forte || chance(.35)) { e.sangraT = Math.max(e.sangraT, 160); e.sangraD = Math.max(e.sangraD || 0, danoArma() * .06); } } desentalar(this, 5); } return; }
      this.an = 'bote'; this.q = 2; if (n > 24) { this.salto = null; this.cd = this.pressa(104); this.lado = chance(.5) ? 1 : -1; } return;
    }
    const e = this.mira(190); if (!e) { this.segue(46, 2.0, 3.1); return; } const d = dist(this.x, this.y, e.x, e.y), v = this.vel(); if (dist(this.x, this.y, P.x, P.y) > 420) { this.segue(46, 2, 3.2); return; }
    if (this.cd <= 0 && d < 122) { this.salto = { e, t: 0 }; return; } if (this.cd <= 0) { this.ir(e.x, e.y, 2.9 * v); return; }
    const a = Math.atan2(this.y - e.y, this.x - e.x) + .55 * (this.lado || 1); this.ir(e.x + Math.cos(a) * 74, e.y + Math.sin(a) * 60, 1.9 * v);   // rodeia enquanto espera a próxima
  }
  /* ---- tatu: vira bola e passa por cima ---- */
  tatu() {
    if (this.medo > 0) { this.medo--; this.rola(Math.atan2(this.y - this.de.y, this.x - this.de.x), 3); return; } const q = this.salto; if (q) {
      q.t++; if (q.t <= 10) { this.ang = Math.atan2(q.e.y - this.y, q.e.x - this.x); this.an = 'rola'; this.af += .12; this.z = Math.sin(q.t / 10 * PI) * 7; return; } if (q.t === 11) { this.z = 0; q.a = Math.atan2(q.e.y - this.y, q.e.x - this.x); Som.fx('pedra', .5, this); if (!J.isca) J.isca = this; }
      if (!q.e.morto && q.t < 26 && !q.ja.has(q.e)) q.a += clamp(difAng(Math.atan2(q.e.y - this.y, q.e.x - this.x), q.a), -.09, .09); const b = this.rola(q.a, 5.2); if (J.t % 3 === 0) poeira(this.x, this.y, 2);
      for (const e of J.bichos) if (!e.morto && !e.sumiu && !e.pacifico && !q.ja.has(e) && (e.viu || !e.B.foge) && dist(e.x, e.y, this.x, this.y) < e.r + 13) { q.ja.add(e); tremer(2); Som.fx('pesado', .6, this); this.bate(e, q.forte ? 2.4 : 1.9, null); faiscas(e.x, e.y, 10, 7, ['#e8c088', '#c08a54', '#fff0d0'], 2.4); if (!e.mestre) { e.kx += Math.cos(q.a) * 4 / (e.peso || 1); e.ky += Math.sin(q.a) * 3.4 / (e.peso || 1); } }
      if (b && q.t > 12) { Som.fx('pedra', .6, this); q.a += PI + rnd(-.5, .5); q.b = (q.b || 0) + 1; } if (q.t > 58 || q.b > 2 || dist(this.x, this.y, P.x, P.y) > 330) { this.salto = null; this.cd = this.pressa(112); this.iscaT = 80; desentalar(this, 5); } return;
    }
    if (this.iscaT > 0 && --this.iscaT === 0 && J.isca === this) J.isca = null; if (J.isca === this && !this.salto && !(this.iscaT > 0)) J.isca = null;
    const e = this.mira(180); if (e && dist(this.x, this.y, P.x, P.y) < 330) { const d = dist(this.x, this.y, e.x, e.y); if (this.cd <= 0 && d < 170) { this.salto = { e, t: 0, ja: new Set() }; this.voz_(); return; } if (this.cd <= 0) { this.rola(Math.atan2(e.y - this.y, e.x - this.x), 3.4 * this.vel()); return; } if (d < 46) { this.an = 'para'; this.q = 0; this.ang = Math.atan2(e.y - this.y, e.x - this.x); return; } }
    const d = dist(this.x, this.y, P.x, P.y); if (d > 520 && !this.vem) return void this.segue(38, 1.6, 2); if (d > 96 || this.rolando && d > 52) { this.rolando = 1; this.rola(Math.atan2(P.y - this.y, P.x - this.x), (d > 170 ? 3.5 : 2.7) * (P.monta ? 1.35 : 1)); if (d < 130) this.vem = 0; return; } this.rolando = 0; this.segue(36, 1.5, 1.7);
  }
  voz_() { if (!(this.vozT > J.t)) { this.vozT = J.t + 200; Pets.voz(this.pet, .7, this); } }
  rola(a, v) { const x0 = this.x, y0 = this.y, b = mover(this, Math.cos(a + (this.dv || 0)) * v, Math.sin(a + (this.dv || 0)) * v * .9, 5); if (!this.salto) { if (dist(x0, y0, this.x, this.y) < v * .4) this.dv = this.dv ? 0 : chance(.5) ? 1.2 : -1.2; else if (J.t % 30 === 0) this.dv = 0; } else this.dv = 0; this.ang = a; this.an = 'rola'; this.af += v * .19; this.q = Math.floor(this.af) % 8; return b && dist(x0, y0, this.x, this.y) < v * .5; }
  /* se algum bicho acertar a isca (o tatu), o casco segura */
  estoura() { if (J.isca === this) J.isca = null; this.iscaT = 0; Som.fx('guarda', .8, this); faiscas(this.x, this.y, 8, 8, ['#e8c088', '#fff0d0'], 2); texto(this.x, this.y - 26, 'Casco!', '#e8c088'); }
  /* ---- araras: voam em volta e mergulham, uma de cada vez ---- */
  araras() {
    const par = this.n ? 1 : -1, q = this.salto; if (this.medo > 0) { this.medo--; this.voar(this.x * 2 - this.de.x, this.y * 2 - this.de.y, 60, 3.4); return; }
    if (q) {
      const e = q.e; q.t++; if (q.item) { const o = q.item; if (!J.caido.includes(o) || q.t > 150) { this.salto = null; return; } this.voar(o.x, o.y, dist(this.x, this.y, o.x, o.y) < 70 ? 2 : 26, 3.8); if (dist(this.x, this.y, o.x, o.y) < 12 && this.z < 9) { ganhar(o.item, o.n); J.caido.splice(J.caido.indexOf(o), 1); Som.fx('asa', .5, this); this.salto = null; this.cd = 40; } return; }
      if (e.morto || e.sumiu) { this.salto = null; return; } if (q.t < 18) { this.voar(e.x + Math.cos(q.a) * 84, e.y + Math.sin(q.a) * 64, 46, 4); return; } if (!q.v) { q.v = 1; q.x = this.x; q.y = this.y; q.z = this.z; Pets.voz('araras', .55, this); }
      const n = q.t - 17, k = n / 15; if (k <= 1) { this.ang = Math.atan2(e.y - q.y, e.x - q.x); this.x = q.x + (e.x - q.x) * k; this.y = q.y + (e.y + 2 - q.y) * k; this.z = q.z + (e.alt * .55 - q.z) * k * k; this.an = 'bote'; this.q = k < .5 ? 0 : 1; if (n === 15) { this.vx = Math.cos(this.ang) * 3.6; this.vy = Math.sin(this.ang) * 3.2; this.bate(e, q.forte ? 1.7 : 1.05, null); Ef.corte(e.x, e.y, e.alt * .5, 34, this.n ? '#8ad0ff' : '#ffb090'); for (let i = 0; i < 4; i++) part(this.x + rnd(-6, 6), this.y, { z: this.z + rnd(6), vz: .4, g: .02, cor: escolha(this.n ? ['#2a90dc', '#f6b41e'] : ['#d8281c', '#f6c224', '#1f58b8']), r: 2, v: 46 }); if (!e.morto) { if (Pets.nv('araras') >= 3) { e.lentoT = Math.max(e.lentoT || 0, 70); } if (Pets.nv('araras') >= 5) e.marcaT = J.t + 260; } } return; }
      this.voar(e.x + Math.cos(this.ang) * 110, e.y + Math.sin(this.ang) * 84, 44, 4.2); if (n > 40) { this.salto = null; this.cd = this.pressa(92); } return;
    }
    const e = this.mira(230), d = dist(this.x, this.y, P.x, P.y); if (d > 560) { this.x = P.x - 60 * par; this.y = P.y - 30; this.z = 60; } if (d < 140) this.vem = 0;
    if (e && d < 400) { this.pousada = 0; this.paraT = 0; if (this.cd <= 0) { const par_ = J.gente.find(g => g !== this && g.pet === 'araras'); if (!par_ || !par_.salto || par_.salto.t > 24) { this.salto = { e, t: 0, a: rnd(TAU) }; return; } } const a = J.t * .032 * par + this.n * PI; this.voar(e.x + Math.cos(a) * 78, e.y + Math.sin(a) * 56, 44, 3.4); return; }
    // nada para bicar: procura coisa no chão
    if (this.cd <= 0 && (J.t + this.n * 9) % 18 === 0) { const usado = J.gente.some(g => g !== this && g.salto && g.salto.item) ? J.gente.find(g => g !== this && g.salto && g.salto.item).salto.item : null; let o = null, md = 230; for (const c of J.caido) if (c instanceof Solto && c !== usado && c.t > 40) { const w = dist(c.x, c.y, P.x, P.y); if (w < md) { md = w; o = c; } } if (o) { this.salto = { item: o, t: 0 }; this.paraT = this.pousada = 0; return; } }
    const quieto = Math.hypot(P.vx, P.vy) < .3 && !P.monta; this.paraT = quieto ? this.paraT + 1 : 0;
    if (this.pousada) { if (d > 74 || J.perigo > 0) { this.pousada = 0; Som.fx('asa', .6, this); return; } this.z += (0 - this.z) * .10; if (this.z < 1.2) { this.z = 0; this.vx = this.vy = 0; if (J.t % 120 === 0 && chance(.4)) this.ang = Math.atan2(P.y - this.y, P.x - this.x); this.parado(); this.q = Math.floor(J.t / 34 + this.n * 2) % 4; } else { this.an = 'voa'; this.af += .3; this.q = Math.floor(this.af) % 8; } return; }
    if (this.paraT > 200 + this.n * 26 && d < 90) { const x = P.x + 26 * par, y = P.y + 9 - this.n * 5; if (dist(this.x, this.y, x, y) < 6 && M.livre(x, y, 5, this)) { this.pousada = 1; this.ang = par < 0 ? .6 : PI - .6; return; } this.voar(x, y, 12, 2.4); if (this.paraT > 520) this.paraT = 0; return; }
    const a = J.t * .021 * par + this.n * PI, r = d > 200 ? 0 : 1; this.voar(P.x + Math.cos(a) * 62 * r, P.y - 6 + Math.sin(a) * 40 * r, 42 + Math.sin(J.t * .03 + this.n * 2) * 4, d > 150 || this.vem ? 4.6 : 3); if (chance(.0007)) Pets.voz('araras', .35, this);
  }
  /* ---- de tempos em tempos traz alguma coisa ---- */
  farejar() {
    if (this.salto || J.perigo > 0 || J.est !== 'jogo' || dist(this.x, this.y, P.x, P.y) > 90 || --this.faro > 0) return; const q = PETS[this.pet]; this.faro = Math.round(irnd(...q.faro) / (hb('caoF') ? 2 : 1)); const i = escolha(q.acha); J.caido.push(new Solto(i, this.x + 10, this.y + 4, ['pitanga', 'pedra', 'erva', 'urucum', 'carne'].includes(i) ? 2 : 1)); if (!this.voa) poeira(this.x, this.y, 10); Pets.voz(this.pet, .7, this); UI.aviso(`${Pets.nome(this.pet)} ${q.quando}`);
  }
  des(g, x, y) {
    const A = ARTE.bichos[this.pele], a = (A[this.an] || A.para)[dir8(this.ang)], im = folha(FOLHA_DE[this.pele]); if (!im) return; let s = this.an === 'voa' || this.an === 'rola' || this.voa ? a[this.q % a.length] : a[quadroV(this, this.an, a)] || a[0]; y -= this.z; des(g, im, s, meio(x), meio(y));
    if (this.modo === 'livre' && this.pet !== 'onca' && !this.n && !(Pets.desceT > 0) && dist(this.x, this.y, P.x, P.y) < 260) { const b = Math.sin(J.t * .09) * 2, h = this.voa ? 30 : 26; g.fillStyle = 'rgba(18,16,12,.88)'; g.beginPath(); g.roundRect(x - 5.5, y - h - 8 + b, 11, 15, 3); g.fill(); g.font = '15px Bahiana, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd24a'; g.fillText('!', x, y - h + b); g.textBaseline = 'alphabetic'; }
  }
}

/* a gaiola dos caçadores, com o filhote dentro até alguém abrir */
class Gaiola {
  constructor() { const [x, y] = LAR_PET.onca; Object.assign(this, { x, y, r: 26, esc: 2.4, q: 0, gaiola: 1, ang: 0 }); }
  tick() { }
  des(g, x, y) { const im = Img.petsc || folha('petsc'); if (!im) return; x = meio(x); y = meio(y); const u = ARTE.ui, ab = S.pet && S.pet.f && S.pet.f.onca; if (ab) { des(g, im, u.jaula_aberta, x, y); return; } des(g, im, u.jaula_fundo, x, y); const f = folha('b_p_onca'), c = Pets.l.find(c => c.pet === 'onca'); if (f && c) { const a = ARTE.bichos.p_onca.para[dir8(P.x < this.x ? 2.5 : .6)]; des(g, f, a[Math.floor(J.t / 18) % 4], x, y + 3); } des(g, im, u.jaula_frente, x, y); }
}

/* ============================================================ ANTES DE VIRAR AMIGO */
const LIVRE = {
  onca: {
    guardas: null,
    tick(c) {
      const f = Pets.dado().f, [x, y] = LAR_PET.onca, d = dist(P.x, P.y, x, y); if (!f.onca) {
        c.x = x; c.y = y; c.preso = 1; if (d < 420 && !this.guardas) { this.guardas = ['lacador', 'armador'].map((t, i) => { const b = new Bicho(t, x + (i ? 74 : -70), y + 44, {}); desentalar(b, b.r); b.guarda_ = 1; J.bichos.push(b); return b; }); if (d > 150) { UI.dica('Dois caçadores vigiam a gaiola. Derrote os dois para soltar o filhote.'); } } if (d > 900 && this.guardas && this.guardas.some(b => !b.morto)) { for (const b of this.guardas) b.sumiu = 1; this.guardas = null; } if (d < 300 && J.t % 260 === 0) Pets.voz('onca', .5, c); return;
      }
      c.preso = 0; const px = x + 6, py = y + 54; if (dist(c.x, c.y, px, py) > 8 && !c.saiu) { c.ir(px, py, 1.5); if (dist(c.x, c.y, px, py) < 9) c.saiu = 1; } else { c.saiu = 1; c.parado(); if (d < 200) c.ang = Math.atan2(P.y - c.y, P.x - c.x); }
    },
    alvo(c, a) {
      const f = Pets.dado().f, [x, y] = LAR_PET.onca; if (!f.onca) {
        a(x, y + 8, 60, 'Abrir a gaiola', () => { if (LIVRE.onca.guardas && LIVRE.onca.guardas.some(b => !b.morto && !b.sumiu)) { UI.aviso('Os caçadores ainda estão aqui.'); return; } P.ang = Math.atan2(y - P.y, x - P.x); P.faz('colhe', () => { f.onca = 1; Som.fx('madeira', 1.2); poeira(x, y + 26, 16, 1.6); tremer(2); c.x = x; c.y = y + 10; c.saiu = 0; Pets.voz('onca', .9, c); UI.falar([['', 'As varas caem. O filhote sai devagar, encostado no chão, e não tira o olho de você.'], ['heroi', 'Calma. Eu não sou eles. Você deve estar com fome.']], () => { UI.dica('Dê 3 carnes para a oncinha confiar em você. Queixada, veado e capivara dão carne.'); salvar(); }); }); }, Pets.jaula, -8); return;
      }
      if (!c.saiu) return; a(c.x, c.y, 40, `Dar carne: ${Math.min(3, qtd('carne'))} de 3`, () => { if (qtd('carne') < 3) { UI.aviso(`Falta carne: você tem ${qtd('carne')} de 3.`); Pets.voz('onca', .4, c); return; } tirar('carne', 3); Som.fx('come'); UI.falar([['', 'Ela cheira a sua mão, pega a carne de uma vez e come rosnando baixinho. Depois encosta a cabeça na sua perna.'], ['heroi', 'Então vem. Onça que anda junto não cai em arapuca.']], () => { Som.fx('ronrona', .9); Pets.ganhou('onca'); }); }, c, -8);
    }
  },
  tatu: {
    tick(c) {
      const d = dist(P.x, P.y, c.x, c.y), v = Math.hypot(P.vx, P.vy); if (c.foge) { const [x, y] = c.foge; if (dist(c.x, c.y, x, y) < 12 || --c.fogeT < 0) { c.foge = null; c.an = 'para'; c.sustoT = 40; } else c.rola(Math.atan2(y - c.y, x - c.x), 4.2); return; } if (c.sustoT > 0) { c.sustoT--; c.an = 'para'; c.q = 0; return; }
      if (d < 118 && (P.monta || v > 1.25 && !P.lento || !['livre', 'cansado'].includes(P.est) && v > .4)) { const l = TOCAS_TATU.filter(([x, y]) => dist(x, y, c.x, c.y) > 40).sort((a, b) => dist(P.x, P.y, ...b) - dist(P.x, P.y, ...a)); c.foge = l[c.vez = ((c.vez || 0) + 1) % 2]; c.fogeT = 90; Pets.voz('tatu', .9, c); poeira(c.x, c.y, 8); texto(c.x, c.y - 24, 'Assustou!', '#e8c088'); if (!c.avisou || c.avisou < 3) { c.avisou = (c.avisou || 0) + 1; UI.dica(P.monta ? 'O cavalo assusta o tatu. Desça e chegue a pé.' : 'Ele se assusta com passo forte. Chegue devagar, segurando {lento}.'); } return; }
      c.an = 'come'; c.q = Math.floor(J.t / 22) % 2; if (J.t % 70 === 0 && d < 300) { Pets.voz('tatu', .4, c); poeira(c.x + Math.cos(c.ang) * 8, c.y + 2, 3); }
    },
    alvo(c, a) { if (c.foge || c.sustoT > 0) return; a(c.x, c.y, 34, 'Fazer amizade', () => { c.sustoT = 200; UI.falar([['', 'Você senta no chão e espera. O tatu fareja a sua bota, fareja de novo, e se enrola do lado dela como se fosse uma pedra.'], ['heroi', 'Isso foi um sim?']], () => Pets.ganhou('tatu')); }, c, -8); }
  },
  araras: {
    tick(c) {
      const [x, y] = LAR_PET.araras, par = c.n ? 1 : -1; if (Pets.desceT > 0) { if (!c.n) Pets.desceT--; const px = x + 20 * par, py = y + 4; if (dist(c.x, c.y, px, py) > 8) c.voar(px, py, 6, 3); else { c.z *= .9; if (c.z < 1) { c.z = 0; c.an = 'para'; c.q = Math.floor(J.t / 26 + c.n * 2) % 4; c.ang = par < 0 ? .6 : PI - .6; } } if (Pets.desceT === 1 && !c.n) { Pets.desceT = 0; UI.falar([['', 'Elas comem tudo, brigam pela última e, quando você levanta para ir embora, vão junto.'], ['heroi', 'Duas de uma vez. Vai ser uma viagem barulhenta.']], () => Pets.ganhou('araras')); } return; }
      const a = J.t * .017 * par + c.n * PI; c.voar(x + Math.cos(a) * 78, y - 10 + Math.sin(a) * 48, 50 + Math.sin(J.t * .025 + c.n) * 6, 2.8); if (!c.n && J.t % 420 === 0 && dist(P.x, P.y, x, y) < 420) Pets.voz('araras', .6, c);
    },
    alvo(c, a) { if (c.n || Pets.desceT > 0) return; const [x, y] = LAR_PET.araras; a(x, y, 56, 'Deixar 5 frutas no chão', () => { const l = Pets.frutas(); if (!l) { UI.aviso(`Elas querem 5 frutas: ${PETS.araras.come.map(i => ITENS[i].nome.toLowerCase()).join(', ')}.`); Pets.voz('araras', .7, c); return; } P.ang = Math.atan2(y - P.y, x - P.x); P.faz('colhe', () => { for (const [i, n] of l) tirar(i, n); Som.fx('folha'); Pets.desceT = 190; Pets.voz('araras', 1, c); const ic_ = l.flatMap(([i, n]) => Array(n).fill(i)); J.fx.push({ t: 0, d: 186, x, y, chao(g, q, X, Y) { ic_.slice(0, Math.ceil(5 * (1 - Math.max(0, q.t - 90) / 96))).forEach((i, n) => { const s = ARTE.ui['i_' + i]; if (s) pintar(g, Img[s.fl || 'icones'], s, x - X - 14 + n * 6, y - Y - 8 + (n & 1) * 4, 11, 11); }); } }); }); }, null, -4); }
  }
};
MISSOES.pets = {
  nome: 'Bicho sem dono', nota: () => { const k = Pets.falta(); return k ? { onca: Pets.dado().f.onca ? 'O filhote de onça está solto, mas com fome. Leve 3 carnes para ele, a oeste da Aldeia Urucum.' : 'Caçadores prenderam um filhote de onça na trilha a oeste da Aldeia Urucum. Derrote os dois e abra a gaiola.', tatu: 'Um tatu-bola come cupim no Cupinzal Aceso. Passo forte assusta: chegue devagar.', araras: 'Um casal de araras voa sobre a Vereda dos Buritis. Deixe 5 frutas no chão, embaixo delas.' }[k] : 'Todos têm casa agora.'; },
  passos: () => [['Filhote de onça', Pets.tem('onca')], ['Tatu-bola', Pets.tem('tatu')], ['Casal de araras', Pets.tem('araras')]], alvo: () => { const k = Pets.falta(); return k ? LAR_PET[k] : null; }
};

/* ============================================================ LIGAÇÕES COM O RESTO DO JOGO */
{ const m0 = Historia.matou; Historia.matou = function (e) { m0.call(this, e); Pets.matou(e); }; }
{ const p0 = Historia.povoar; Historia.povoar = function () { p0.call(this); Pets.povoar(); this.marcas(); }; }
{ const e0 = entrar; entrar = function (s) { Pets.l = []; Pets.jaula = null; Pets.cdF = 0; Pets.desceT = 0; Pets.ini = J.t; LIVRE.onca.guardas = null; if (J.isca) J.isca = null; e0(s); }; }
{ const x0 = Folhas.extra; Folhas.extra = function () { const o = x0 ? x0.call(this) : [], k = Pets.q(); if (k) for (const n of PETS[k].spr) o.push(FOLHA_DE[n]); if (Pets.jaula && dist(P.x, P.y, ...LAR_PET.onca) < 800) o.push('petsc', 'b_p_onca'); return o; }; }
ABAS.splice(ABAS.findIndex(a => a[0] === 'talentos'), 0, ['bichos', 'Bichos']); PAG.bichos = () => Pets.pagina();
JANELAS.bicho = k => { const q = PETS[k], at = Pets.q() === k; return `<section class="peq petJ" style="--c:${q.cor}"><div class="qc">${Pets.icone(k, q.dois ? 52 : 72)}<div><b>${esc(Pets.nome(k))}</b><small>${k === 'caramelo' && !Pets.tem(k) ? S.flags.cao === 'comigo' ? 'Leve ele até a Nina.' : 'Mora com a Nina, mas gosta de você.' : `${q.esp}. ${q.papel}. ${at ? 'Com você.' : 'Em casa.'}`}</small></div></div>${Pets.tem(k) ? `${Pets.barra(k)}<p>${q.d}</p><ul class="tals">${Pets.tals(k)}</ul>` : ''}<div class="lin"><button class="bt" data-f="petCarinho" data-v="${k}" data-foco>Fazer carinho</button></div>${Pets.tem(k) ? Pets.botoes(k) : `<div class="lin3"><button class="bt claro" data-f="petNome" data-v="${k}">Trocar o nome</button></div>`}<div class="lin3">${Pets.tem(k) ? '<button class="bt claro" data-f="petVer">Ver todos os bichos</button>' : ''}<button class="bt claro" data-f="fechar">Voltar</button></div></section>`; };
JANELAS.cachorro = () => JANELAS.bicho('caramelo');
Object.assign(ACAO, {
  petChama: k => { if (UI.menu === 'bicho') UI.fechar(1); Pets.chama(k); if (UI.menu) UI.render(); }, petPista: k => { Pets.dado().seg = k; S.segue = 'pets'; Som.fx('menu'); UI.ult = {}; UI.sujo = 1; UI.render(); salvar(); }, petVer: () => { UI.fechar(1); UI.aba = 'bichos'; UI.abrir('caderno'); },
  petCarinho: k => { UI.fechar(1); if (k === 'onca') Som.fx('ronrona', .8); else Pets.voz(k, .7); Pets.carinho(k); if (Pets.tem(k)) { const q = Pets.dia(k); if (!q.m) { q.m = 1; Pets.ganha(k, 3); salvar(); } } },
  petCome: k => { const i = Pets.comida(k), q = Pets.dia(k); if (!i || q.c >= 3) return; tirar(i, 1); q.c++; Som.fx('come'); Pets.ganha(k, 6); Pets.carinho(k); UI.sujo = 1; if (UI.menu) UI.render(); salvar(); },
  petNome: k => { const v = UI.menu === 'caderno' ? ['caderno'] : ['bicho', k]; abreNome({ a: k === 'caramelo' ? 'cao' : 'pet:' + k, volta: v }); }
});
