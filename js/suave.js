'use strict';
/* ============================================================
   SUAVE: movimento liso em qualquer monitor.
   O jogo pensa 60 vezes por segundo. Num monitor de 75, 120 ou 144 Hz sobravam quadros repetidos,
   e andar parecia tremer. Aqui cada quadro mostra as coisas no ponto certo do caminho entre um passo
   do relógio e o seguinte. É só no desenho: a posição de verdade volta logo depois.
   ============================================================ */
const Suave = {
  cx: null, cy: 0, per: 16.7, am: [], salto: 1, vez: 0, novo: 1, guar: [], ultD: 0,
  // tudo o que anda e aparece na tela
  cada(fn) { if (P) fn(P); for (const l of [J.bichos, J.gente, J.proj, J.caido, J.part, J.txt, Cardumes.l]) for (const e of l) fn(e); for (const e of J.bichos) if (e.gomos) for (const o of e.gomos) fn(o); },
  // antes de cada passo do relógio: anota onde cada coisa estava
  anota() { this.cx = cam.x; this.cy = cam.y; this.cada(this.guarda); },
  guarda(e) { e._x = e.x; e._y = e.y; e._z = e.z; },
  // k: quanto do passo já correu (0 a 1)
  aplica(k) {
    const G = this.guar; G.length = 0; if (this.cx === null) return; if (Math.abs(this.per * this.salto - 16.67) < .3) k = 1; // em 60 Hz já bate com o relógio: mostra o passo mais novo, sem atraso
    const vai = (o, x, y, z, max) => { const dx = o.x - x, dy = o.y - y, dz = typeof z === 'number' && typeof o.z === 'number' ? o.z - z : 0; if (!(dx || dy || dz) || !(Math.abs(dx) < max && Math.abs(dy) < max && Math.abs(dz) < max)) return; G.push(o, o.x, o.y, dz ? o.z : null); o.x = x + dx * k; o.y = y + dy * k; if (dz) o.z = z + dz * k; };
    this.cada(e => { if (e._x !== undefined) vai(e, e._x, e._y, e._z, 34); }); G.push(cam, cam.x, cam.y, null);
    if (Math.abs(cam.x - this.cx) < 90 && Math.abs(cam.y - this.cy) < 90) { cam.x = this.cx + (cam.x - this.cx) * k; cam.y = this.cy + (cam.y - this.cy) * k; }
    // a câmera anda junto com o herói, ponto por ponto da tela; senão o arredondamento faz ele vibrar
    if (P && J.est === 'jogo') { const q = Tela.k, a = meio(P.x), b = meio(P.y); const l = limCam(); cam.x = clamp(a - Math.round((P.x - cam.x) * q) / q, l[0], l[2] - Tela.VW); cam.y = clamp(b - Math.round((P.y - cam.y) * q) / q, l[1], l[3] - Tela.VH); }
  },
  volta() { const G = this.guar; for (let i = 0; i < G.length; i += 4) { const o = G[i]; o.x = G[i + 1]; o.y = G[i + 2]; if (G[i + 3] !== null) o.z = G[i + 3]; } G.length = 0; },
  // descobre de quantos em quantos milésimos o monitor troca a imagem. em monitor muito rápido, desenha em quadros alternados, sempre no mesmo compasso
  mede(dt) { if (dt < 2 || dt > 100) return; const a = this.am; a.push(dt); if (a.length < 90) return; a.sort((x, y) => x - y); this.per = a[a.length * .3 | 0]; a.length = 0; this.salto = clamp(Math.floor(17.4 / this.per), 1, 5); },
  pula() { if (++this.vez >= this.salto) { this.vez = 0; return false; } return true; }
};
