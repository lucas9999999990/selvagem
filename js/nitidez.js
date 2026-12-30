'use strict';
/* ============================================================
   NITIDEZ: a cena pronta passa pela placa de vídeo, que aumenta para o tamanho da tela
   reforçando as bordas, espalhando o brilho das luzes e fazendo a onda dos golpes fortes (filtro adaptado ao contraste). o grão fraco do chão fica liso de propósito. sem placa, o jogo desenha como antes
   ============================================================ */
const Nit = {
  gl: null, ok: null, lento: 0,
  VERT: 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}',
  // u: 0 a 1 na parte visível. tam: tamanho da textura. org e esc: que pedaço da textura aparece.
  // ondas: centro, raio e força em pontos da tela. soco: centro e aperto do zoom. bri: o brilho borrado das luzes
  FRAG: `precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 tam,org,esc;uniform float pico;uniform sampler2D bri;uniform vec2 scr;uniform vec4 onda[3];uniform vec3 soco;uniform float fbri;
vec3 p(vec2 q){return texture2D(t,(q+.5)/tam).rgb;}
float mn4(float a,float b,float c,float d){return min(min(a,b),min(c,d));}float mx4(float a,float b,float c,float d){return max(max(a,b),max(c,d));}
void main(){vec2 s0=u*scr;s0=soco.xy+(s0-soco.xy)*(1.-soco.z);for(int q=0;q<3;q++){vec4 w=onda[q];if(w.w!=0.){vec2 d=s0-w.xy;float r=length(d),x=(r-w.z)/(9.+w.z*.16);s0-=d/max(r,1.)*exp(-x*x)*w.w;}}
vec2 pp=org+s0/scr*esc-.5,fp=floor(pp);pp-=fp;
vec3 b=p(fp+vec2(0.,-1.)),c=p(fp+vec2(1.,-1.)),e=p(fp+vec2(-1.,0.)),f=p(fp),g=p(fp+vec2(1.,0.)),h=p(fp+vec2(2.,0.)),i=p(fp+vec2(-1.,1.)),j=p(fp+vec2(0.,1.)),k=p(fp+vec2(1.,1.)),l=p(fp+vec2(2.,1.)),n=p(fp+vec2(0.,2.)),o=p(fp+vec2(1.,2.));
const vec3 L=vec3(.27,.60,.13);float B=dot(b,L),C=dot(c,L),E=dot(e,L),F=dot(f,L),G=dot(g,L),H=dot(h,L),I=dot(i,L),J=dot(j,L),K=dot(k,L),Q=dot(l,L),N=dot(n,L),O=dot(o,L);
float mnf=min(mn4(B,E,F,G),J),mxf=max(mx4(B,E,F,G),J),mng=min(mn4(C,F,G,H),K),mxg=max(mx4(C,F,G,H),K),mnj=min(mn4(F,I,J,K),N),mxj=max(mx4(F,I,J,K),N),mnk=min(mn4(G,J,K,Q),O),mxk=max(mx4(G,J,K,Q),O);
vec4 mx=vec4(mxf,mxg,mxj,mxk)+1e-4,mi=vec4(mnf,mng,mnj,mnk),am=sqrt(clamp(min(mi,1.-mx)/mx,0.,1.))*pico*smoothstep(.05,.22,mx-mi);
float s=(1.-pp.x)*(1.-pp.y),r=pp.x*(1.-pp.y),v=(1.-pp.x)*pp.y,w=pp.x*pp.y;s/=1./32.+mxf-mnf;r/=1./32.+mxg-mng;v/=1./32.+mxj-mnj;w/=1./32.+mxk-mnk;
float wf=am.x,wg=am.y,wj=am.z,wk=am.w,qbe=wf*s,qch=wg*r,qf=wg*r+wj*v+s,qg=wf*s+wk*w+r,qj=wf*s+wk*w+v,qk=wg*r+wj*v+w,qin=wj*v,qlo=wk*w;
vec3 cor=(b*qbe+e*qbe+c*qch+h*qch+i*qin+n*qin+l*qlo+o*qlo+f*qf+g*qg+j*qj+k*qk)/(2.*(qbe+qch+qin+qlo)+qf+qg+qj+qk);
cor=clamp(cor,0.,1.);vec3 z=texture2D(bri,vec2(0.,1.)+vec2(1.,-1.)*(org+s0/scr*esc)/tam).rgb*fbri;cor=1.-(1.-cor)*(1.-clamp(z,0.,1.));cor=mix(vec3(dot(cor,vec3(.3,.59,.11))),cor,1.05);
gl_FragColor=vec4(clamp(cor,0.,1.),1.);}`,
  // separa só o que brilha, num quarto do tamanho
  CLARO: `precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float lim;void main(){vec3 c=(texture2D(t,u+px*vec2(-1.,-1.)).rgb+texture2D(t,u+px*vec2(1.,-1.)).rgb+texture2D(t,u+px*vec2(-1.,1.)).rgb+texture2D(t,u+px*vec2(1.,1.)).rgb)*.25;float m=max(c.r,max(c.g,c.b)),n=min(c.r,min(c.g,c.b)),s=(m-n)/max(m,.01);gl_FragColor=vec4(c*smoothstep(lim,lim+.26,m)*(.35+.65*s),1.);}`,
  BORRA: `precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){gl_FragColor=vec4(texture2D(t,u).rgb*.227+(texture2D(t,u+px*1.385).rgb+texture2D(t,u-px*1.385).rgb)*.316+(texture2D(t,u+px*3.231).rgb+texture2D(t,u-px*3.231).rgb)*.0703,1.);}`,
  soco: 0, ondas: [], onda(x, y, f = 1) { if (this.ondas.length > 2) this.ondas.shift(); this.ondas.push({ x, y, f, t: 0 }); },

  liga() {
    if (this.ok !== null) return this.ok; this.ok = false; try {
      const c = this.c = document.createElement('canvas'), gl = this.gl = c.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !this.teste }); if (!gl) return false;
      const di = gl.getExtension('WEBGL_debug_renderer_info'), nome = di ? String(gl.getParameter(di.UNMASKED_RENDERER_WEBGL)) : ''; this.nome = nome; if (!this.teste && /swiftshader|llvmpipe|software|basic render/i.test(nome)) return false; // sem placa de verdade ficaria lento
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
      const prog = (f, nomes) => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, this.VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, f)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error('link'); const u = { pr }; for (const n of nomes) u[n] = gl.getUniformLocation(pr, n); return u; };
      this.u = prog(this.FRAG, ['tam', 'org', 'esc', 'pico', 't', 'bri', 'scr', 'onda', 'soco', 'fbri']); this.uc = prog(this.CLARO, ['t', 'px', 'lim']); this.ub = prog(this.BORRA, ['t', 'px']);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tex = f => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return x; };
      this.cenaT = tex(gl.NEAREST); this.alvos = [0, 1].map(() => { const x = tex(gl.LINEAR), b = gl.createFramebuffer(); return { x, b }; }); this.bw = this.bh = 0;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; ajustarTela(); }); this.ok = true;
    } catch (e) { this.ok = false; } return this.ok;
  },
  // vale usar agora? desliga com a opção, com a imagem leve e em aparelho que não acompanha
  vale() { this.lembra(); return J.op.nit !== 0 && !J.op.leve && !this.lento && this.liga(); },
  // mede o ritmo. se a placa de vídeo não acompanhar, desenha do jeito antigo e só fica nele se melhorar mesmo
  s: 0, n: 0, fim: 0, esp: 0, mede(dt) {
    if (Tela.z < Tela.base) { this.s = this.n = 0; return; } if (this.fim || !this.ok || J.op.leve || J.op.nit === 0 || J.est !== 'jogo' || document.hidden || dt >= 100 || UI.pausa() || ++this.esp < 360) return; this.s += dt; if (++this.n < 150) return; const m = this.s / this.n; this.s = this.n = 0;
    if (!this.lento) { if (m > 22) { this.m0 = m; this.lento = 1; ajustarTela(); } } else { this.fim = 1; if (m > this.m0 * .88) { this.lento = 0; ajustarTela(); } else try { localStorage.setItem(this.chave, JSON.stringify({ q: Date.now(), px: Tela.final.width * Tela.final.height, gpu: this.nome || '' })); } catch (e) { } }
  },
  // neste computador a placa já não acompanhou? então nem tenta de novo toda vez que abre: a tentativa custava uns 10 segundos lentos. testa outra vez depois de um mês, com a janela bem menor ou se a pessoa ligar a opção
  chave: 'selvagem-placa', leu: 0,
  lembra() { if (this.leu) return; this.leu = 1; try { const g = JSON.parse(localStorage.getItem(this.chave)); if (g && Date.now() - g.q < 30 * 864e5 && innerWidth * innerHeight * Math.min(3, devicePixelRatio || 1) ** 2 > g.px * .6) { this.lento = this.fim = 1; this.nome = g.gpu; } } catch (e) { } },
  tentar() { try { localStorage.removeItem(this.chave); } catch (e) { } this.lento = this.fim = this.esp = this.s = this.n = 0; },
  // f: contexto da tela. cena: desenho pronto. (dx, dy): sobra da câmera em pontos da tela. q: quanto a cena aumenta
  passa(f, cena, dx, dy, q) {
    const gl = this.gl, W = Tela.final.width, H = Tela.final.height, k = Tela.k; if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    try { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.cenaT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, cena); } catch (e) { this.ok = false; ajustarTela(); return false; }
    // brilho das luzes: um quarto do tamanho, borrado duas vezes
    const bw = Math.max(8, cena.width >> 2), bh = Math.max(8, cena.height >> 2); if (bw !== this.bw || bh !== this.bh) { this.bw = bw; this.bh = bh; for (const a of this.alvos) { gl.bindTexture(gl.TEXTURE_2D, a.x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, a.b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, a.x, 0); } }
    const [A, B] = this.alvos, noite = typeof S !== 'undefined' && S ? clamp(Math.min(Math.abs(S.hora - 12) - 6, 2) / 2, 0, 1) : 0, vira = (de, para, px, py) => { gl.bindFramebuffer(gl.FRAMEBUFFER, para.b); gl.bindTexture(gl.TEXTURE_2D, de); gl.uniform2f(this.ub.px, px / bw, py / bh); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    gl.viewport(0, 0, bw, bh); gl.useProgram(this.uc.pr); gl.uniform1i(this.uc.t, 0); gl.uniform2f(this.uc.px, 1 / cena.width, 1 / cena.height); gl.uniform1f(this.uc.lim, .74 - noite * .22); gl.bindFramebuffer(gl.FRAMEBUFFER, A.b); gl.bindTexture(gl.TEXTURE_2D, this.cenaT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(this.ub.pr); gl.uniform1i(this.ub.t, 0); vira(A.x, B, 1, 0); vira(B.x, A, 0, 1); vira(A.x, B, 2.4, 0); vira(B.x, A, 0, 2.4);
    // quadro final
    const u = this.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(u.pr); gl.uniform1i(u.t, 0); gl.uniform1i(u.bri, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, A.x); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.cenaT);
    const o = new Float32Array(12); if (!J.rep) this.ondas = this.ondas.filter(w => ++w.t < 24); this.ondas.forEach((w, i) => { const e = w.t / 24; o[i * 4] = (w.x - cam.x) * k; o[i * 4 + 1] = (w.y - cam.y) * k; o[i * 4 + 2] = 100 * k * (1 - (1 - e) ** 2) * (.6 + w.f * .4); o[i * 4 + 3] = 7.5 * k * w.f * (1 - e) ** 1.5 * clamp((o[i * 4 + 2] / k - 16) / 34, 0, 1); }); if (J.op.tremor === false) o.fill(0);
    if (!J.rep) this.soco *= .86; if (this.soco < .02 || J.op.tremor === false) this.soco = 0; gl.uniform4fv(u.onda, o); gl.uniform3f(u.soco, P ? (P.x - cam.x) * k : W / 2, P ? (P.y - 20 - cam.y) * k : H / 2, this.soco * .05); gl.uniform1f(u.fbri, .85 + noite * .75); gl.uniform2f(u.scr, W, H);
    gl.uniform2f(u.tam, cena.width, cena.height); gl.uniform2f(u.org, dx / q, dy / q); gl.uniform2f(u.esc, W / q, H / q); gl.uniform1f(u.pico, -1 / (q === 1 ? 6.6 : q < 1 ? 5.6 : 4.8)); gl.drawArrays(gl.TRIANGLES, 0, 3); f.drawImage(this.c, 0, 0); return true;
  }
};
