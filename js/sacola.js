/* O mascote. Corpo mole com molas, produtos com física de verdade dentro dele.

   const s = Sacola(elemento)
   s.joga('cafe', retangulo)   o produto sai do retângulo, faz o arco e cai dentro
   s.sync(['cafe', 'pao'])     deixa a sacola igual à lista
   s.humor('feliz', 1200)      parada, feliz, quer, brava, pensando, tonta, sono              */

const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- um relógio só para todas as animações ---------- */
const vivos = new Set(), leituras = []; let rodando = false, ultimo = 0, nQuadro = 0;
function acorda(f) { vivos.add(f); if (!rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(passo); } }
function passo(t) {
  const d = Math.max(0, Math.min(.034, (t - ultimo) / 1000)); ultimo = t; nQuadro++;
  for (const f of leituras) f(); /* primeiro todo mundo lê a tela, depois todo mundo escreve */
  for (const f of [...vivos]) if (!f(d)) vivos.delete(f);
  if (vivos.size) requestAnimationFrame(passo); else rodando = false;
}
/* mola: posição x, velocidade v, alvo t, rigidez k, atrito c, folga e */
const mola = (x, k, c, e = .01) => ({ x, v: 0, t: x, k, c, e });
function anda(m, d) {
  const n = Math.max(1, Math.ceil(d / .008)), h = d / n;
  for (let i = 0; i < n; i++) { m.v += ((m.t - m.x) * m.k - m.v * m.c) * h; m.x += m.v * h; }
  if (Math.abs(m.v) < m.e * 8 && Math.abs(m.t - m.x) < m.e) { m.x = m.t; m.v = 0; return false; }
  return true;
}
const prende = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- voo de um produto por cima da página ---------- */
/* de: {x, y, s} em pixels da tela (centro e tamanho). para(): idem, lido a cada quadro. */
function voa({ k, de, para, fim, vendo, giro, espera = 0, some }) {
  const el = document.createElement('div'), p0 = para(), base = Math.max(de.s, p0.s);
  el.className = 'voo'; el.style.width = el.style.height = base + 'px'; el.innerHTML = desenho(k); document.body.append(el);
  const dx = p0.x - de.x, dist = Math.hypot(dx, p0.y - de.y);
  const topo = Math.max(base * .4, Math.min(de.y, p0.y) - prende(dist * .22, 36, 130));
  const T = prende(.46 + dist / 2600, .5, .86);
  const sobe = Math.sqrt(2 * Math.max(4, de.y - topo)), desce = Math.sqrt(2 * Math.max(4, p0.y - topo));
  const g = ((sobe + desce) / T) ** 2, vy = -sobe * Math.sqrt(g), vx = dx / T;
  const volta = giro ?? (dx < 0 ? -1 : 1) * (dist > 260 ? 360 : 180);
  let t = -.09 - espera, morto = false;
  const quadro = d => {
    if (morto) return false;
    t += d;
    let x = de.x, y = de.y, s = de.s, r = 0, ex = 1, ey = 1;
    if (t < 0) { const a = prende(1 + t / .09, 0, 1), q = Math.sin(a * Math.PI) * .2; ex = 1 + q; ey = 1 - q; y += de.s * q * .5; }
    else {
      const p = para(), q = Math.min(1, t / T), suave = q * q * (3 - 2 * q);
      x = de.x + vx * t + (p.x - p0.x) * q; y = de.y + vy * t + .5 * g * t * t + (p.y - p0.y) * q;
      s = de.s + (p.s - de.s) * suave; r = volta * suave;
      const vel = Math.min(.16, Math.abs(vy + g * t) / 9000); ey = 1 + vel; ex = 1 - vel;
      vendo?.(x, y, q);
      if (q >= 1) { el.remove(); fim?.(vy + g * T, vx); return false; }
      if (some && q > .7) el.style.opacity = (1 - q) / .3;
    }
    el.style.transform = `translate3d(${x - base / 2}px,${y - base / 2}px,0) scale(${s / base * ex},${s / base * ey}) rotate(${r}deg)`;
    return true;
  };
  quadro(0); acorda(quadro);
  return { cancela() { if (morto) return; morto = true; const a = el.animate({ opacity: [1, 0] }, 160); a.onfinish = () => el.remove(); } };
}
const centro = (el, enc = 1) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: Math.min(r.width, r.height) * enc }; };

/* ---------- a sacola ---------- */
let nSac = 0;
const sacolas = [];

function Sacola(host, o = {}) {
  const id = 'sac' + nSac++;
  host.classList.add('sacola');
  host.innerHTML = `<svg viewBox="0 0 240 262" data-h="parada" aria-hidden="true"><defs><clipPath id="${id}"><path class="q-corpo"/></clipPath></defs>
<g class="q-jel"><g class="viva"><path class="alca tras"/><path class="fundo"/><g class="dentro"></g><path class="alca"/><path class="pele q-corpo"/>
<g clip-path="url(#${id})"><path class="sombra" d="M208 90C216 176 198 226 116 232 66 236 34 230 8 202V270H250V90Z"/></g>
${rostoSVG(POSE.parada)}</g></g></svg>`;
  const $ = s => host.querySelector(s), svg = $('svg'), jel = $('.q-jel'), dentro = $('.dentro'), corpo = host.querySelectorAll('.q-corpo');
  const alca = $('.alca:not(.tras)'), tras = $('.tras'), fundo = $('.fundo'), olhar = $('.olhar'), falaB = $('.fala-b'), luzes = host.querySelectorAll('.brilho'), poeRosto = pintaRosto(svg);
  let rosto = POSE.parada, rostoDe = rosto, rostoPara = rosto;

  /* sq amassa, sk entorta, px/py anda, hx/hy ponta da alça, ab abre a boca de cima, go barriga, ch altura do fundo */
  const z = {
    sq: mola(1, 290, 12, .0015), sk: mola(0, 190, 9, .04), px: mola(0, 260, 15, .06), py: mola(0, 300, 14, .06),
    hx: mola(0, 120, 5.5, .1), hy: mola(0, 150, 7, .1), ab: mola(0, 230, 19, .003), go: mola(0, 170, 10, .003), ch: mola(236, 200, 15, .1),
    ro: mola(1, 330, 22, .002) /* caminho do rosto, de um humor (0) até o outro (1) */
  };
  const it = [], voos = new Map();
  let chegando = 0, sobra = 0, ppx = 0, ppy = 0, tempo, sossego = 0, visivel = true, naTela = true, calado = false, preso = null, balanco = 0;

  const raio = n => prende(30 - n * .95, 16, 29);
  const chao = n => n ? prende(60 + Math.ceil(n / 3) * 1.78 * raio(n) + raio(n) * .25, 112, 234) : 236;

  /* ---------- desenho do corpo a cada quadro ---------- */
  function pinta() {
    const f = z.go.x, a = z.ab.x, v = z.sk.v * .012, tl = 44 - a * 6, tr = 196 + a * 6, dip = 95 + a * 38, bl = 26 - f * 13, br = 214 + f * 13;
    const c = `M${tl} 106Q${tl - 1} 95 ${tl + 11} 95Q120 ${dip} ${tr - 11} 95Q${tr + 1} 95 ${tr} 106C${tr + 6 + f * 12} 140 ${br - 2} 172 ${br} 204 ${br + 2} 232 ${br - 16} 245 ${br - 42} 245H${bl + 42}C${bl + 16} 245 ${bl - 2} 232 ${bl} 204 ${bl + 2} 172 ${tl - 6 - f * 12} 140 ${tl} 106Z`;
    corpo.forEach(p => p.setAttribute('d', c));
    const na = 98 + a * 9, hx = z.hx.x, hy = z.hy.x;
    alca.setAttribute('d', `M${76 - a * 5} ${na}C${64 + hx - a * 10} ${22 + hy} ${160 + hx + a * 10} ${22 + hy} ${152 + a * 5} ${na}`);
    tras.setAttribute('d', `M${94 - a * 5} ${90 - a * 6}C${88 + hx * .7 - a * 8} ${13 + hy * .7 - a * 4} ${182 + hx * .7 + a * 8} ${13 + hy * .7 - a * 4} ${172 + a * 5} ${90 - a * 6}`);
    fundo.setAttribute('d', `M${tl + 6} 101Q${tl + 8} ${88 - a * 6} ${tl + 22} ${82 - a * 8}Q120 ${78 - a * 14} ${tr - 22} ${82 - a * 8}Q${tr - 8} ${88 - a * 6} ${tr - 6} 101L120 ${dip + 20}Z`);
    const u = z.ro.x; if (rosto !== rostoPara) { rosto = u === 1 ? rostoPara : rostoDe.map((v, i) => v + (rostoPara[i] - v) * u); poeRosto(rosto); }
    const sy = prende(z.sq.x, .55, 1.4), sx = Math.pow(sy, -.55);
    jel.setAttribute('transform', `translate(${z.px.x} ${z.py.x}) translate(120 245) skewX(${prende(z.sk.x, -26, 26)}) scale(${sx} ${sy}) translate(-120 -245)`);
    for (const b of it) b.el.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${b.a}) scale(${b.r * 2.12 / 64})`);
  }

  /* ---------- física dos produtos (passo fixo de 1/120 s) ---------- */
  const H = 1 / 120, G = 1900 * H * H;
  function fisica() {
    const mx = (z.px.x - ppx), my = (z.py.x - ppy); ppx = z.px.x; ppy = z.py.x;
    const R = raio(it.length), fc = z.ch.x; let mexe = 0;
    for (const b of it) {
      if (b.sai) { b.vs -= 30; b.y += b.vs * H; b.x += (118 - b.x) * .09; b.a *= .9; continue; }
      const vx = (b.x - b.ox) * .986, sobe = (b.y - b.oy) * .996, vy = b.bateu ? Math.max(sobe, -330 * H) : sobe; /* o fundo levanta sem cuspir o produto */
      b.ox = b.x; b.oy = b.y; b.x += vx - mx * .3 - z.sk.v * .0016; b.y += vy + G - my * .3; b.r += (R - b.r) * .08; b.vq = vy / H;
    }
    for (let n = 0; n < 4; n++) {
      for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) {
        const a = it[i], b = it[j]; if (a.sai || b.sai) continue;
        const dx = b.x - a.x, dy = b.y - a.y, m = (a.r + b.r) * .9, q = Math.hypot(dx, dy) || .01;
        if (q < m) {
          const e = (m - q) / q / 2; a.x -= dx * e; a.y -= dy * e; b.x += dx * e; b.y += dy * e;
          if (!a.bateu && a.vq > 160) baque(a); if (!b.bateu && b.vq > 160) baque(b);
        }
      }
      for (const b of it) {
        if (b.sai) continue;
        if (b.y > fc - b.r) { b.y = fc - b.r; b.ox += (b.x - b.ox) * .12; if (!b.bateu) baque(b); }
        /* passa pelo vão da alça, depois pode espalhar */
        const w = b.y < 52 ? 16 : 74 + prende((b.y - 90) / 140, 0, 1) * 14 - b.r;
        b.x = prende(b.x, 118 - w, 122 + w);
      }
    }
    for (const b of it) { if (b.sai) continue; const v = Math.abs(b.x - b.ox) + Math.abs(b.y - b.oy); mexe = Math.max(mexe, v); b.a += (b.x - b.ox) / b.r * 40; b.a += (b.alvo - b.a) * (b.bateu ? .03 : .008); }
    sossego = mexe < .06 ? sossego + 1 : 0;
  }

  function baque(b) {
    b.bateu = true;
    if (calmo) return;
    const f = prende(b.vq / 1000, .45, 1.15);
    z.sq.v -= 5.6 * f; z.go.v += 9 * f; z.hy.v += 330 * f; z.hx.v += (b.x - 120) * 5; z.sk.v += (120 - b.x) * 1.6;
    sossega(120);
    if (visivel && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(8);
    humor('feliz', 950); o.baque?.(b.k);
  }

  function quadro(d) {
    let vivo = chegando > 0 || !!preso;
    for (const n in z) vivo = anda(z[n], d) || vivo;
    if (Math.abs(z.sk.v) + Math.abs(z.px.v) > .5) { z.hx.t = prende(-z.sk.v * .1 - z.px.v * .06, -34, 34); z.hy.t = prende(-z.py.v * .05, -18, 18); }
    else { z.hx.t = 0; z.hy.t = 0; }
    if (it.length) { sobra += d; while (sobra >= H) { sobra -= H; fisica(); } vivo = vivo || sossego < 24; }
    /* pilha parada: acerta a altura para os de cima aparecerem na boca */
    if (sossego > 8 && !chegando && it.length && Math.abs(z.ch.v) < 2 && z.ch.t < 236) {
      const tops = it.filter(b => !b.sai).map(b => b.y - b.r).sort((a, b) => a - b), dif = 60 - tops[Math.min(2, tops.length / 3 | 0)];
      if (Math.abs(dif) > 7) { const t = prende(z.ch.t + dif, 108, 232); if (Math.abs(t - z.ch.t) > 3) { z.ch.t = t; sossego = 0; vivo = true; } }
    }
    for (const b of it.filter(b => b.sai && b.y < -26)) solta(b);
    /* chacoalhou demais: fica tonto */
    balanco = balanco * .985 + Math.abs(z.px.v) * d * .02;
    if (preso && balanco > 6) { balanco = 0; humor('tonta', 1800); o.tonto?.(); }
    pinta(); return vivo;
  }
  const mexa = () => { sossego = 0; if (calmo) assenta(); else acorda(quadro); };
  /* sem movimento: resolve a pilha de uma vez e mostra pronta */
  function assenta() {
    for (const n in z) { z[n].x = z[n].t; z[n].v = 0; } z.ch.x = z.ch.t = chao(it.length);
    for (let i = it.length - 1; i >= 0; i--) if (it[i].sai) { it[i].el.remove(); it.splice(i, 1); }
    for (let i = 0; i < 260 && it.length; i++) fisica(); pinta();
  }

  /* ---------- entrar e sair ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  function entra(k, x, y, vy) {
    const el = document.createElementNS(NS, 'g'); el.innerHTML = `<svg x="-32" y="-32" width="64" height="64" viewBox="0 0 64 64">${arteDe(k)}</svg>`; dentro.append(el);
    const b = { k, el, x, y, ox: x, oy: y - vy * H, r: raio(it.length + 1), a: 0, alvo: Math.random() * 26 - 13, vq: vy, bateu: false };
    it.push(b); mexa(); return b;
  }
  /* ponto logo acima da alça: ali o produto troca a página pelo lado de dentro */
  let ctm = null, ctmEm = -1; leituras.push(() => { if (voos.size) { ctm = jel.getScreenCTM(); ctmEm = nQuadro; } });
  const porta = (px = 118, py = -24) => { const m = ctmEm === nQuadro && ctm ? ctm : jel.getScreenCTM(); return m ? { x: m.a * px + m.c * py + m.e, y: m.b * px + m.d * py + m.f, s: raio(it.length + 1) * 2.12 * m.a, esc: m.a } : { x: 0, y: 0, s: 40, esc: 1 }; };
  const abre = () => { chegando++; z.ab.t = 1; humor('quer'); mexa(); };
  /* depois que todo mundo caiu, o fundo levanta e os produtos espiam pela boca */
  let subida; const sossega = ms => { clearTimeout(subida); subida = setTimeout(() => { if (!chegando) { z.ch.t = chao(it.filter(b => !b.sai).length); mexa(); } }, ms); };
  const fecha = () => { sossega(320); chegando = Math.max(0, chegando - 1); if (!chegando) { z.ab.t = 0; if (svg.dataset.h === 'quer') humor('parada'); } };

  function joga(k, de, op = {}) {
    if (voos.has(k) || it.some(b => b.k === k && !b.sai)) return;
    if (calmo || !visivel) { entra(k, 110 + Math.random() * 20, 60, 0); z.ch.t = chao(it.length); mexa(); o.baque?.(k); return; }
    abre();
    const lado = Math.random() * 14 - 7;
    const v = voa({
      k, de, espera: op.espera || 0, giro: op.giro, para: () => porta(118 + lado),
      vendo(x, y, q) { olha(x, y); if (q > .55) z.ch.t = 236; if (q > .8) z.hy.t = 10; },
      fim(vy, vx) {
        voos.delete(k); const m = porta(); entra(k, 118 + lado, -24, prende(vy / m.esc, 260, 900));
        z.sk.v += prende(vx / m.esc * .05, -40, 40); setTimeout(fecha, 190);
      }
    });
    voos.set(k, v);
  }
  function tira(k, para) {
    const v = voos.get(k); if (v) { v.cancela(); voos.delete(k); fecha(); para?.fim?.(); return; }
    const b = it.find(b => b.k === k && !b.sai); if (!b) return para?.fim?.();
    if (calmo || !visivel) { b.el.remove(); it.splice(it.indexOf(b), 1); z.ch.t = chao(it.length); mexa(); para?.fim?.(); return; }
    b.sai = true; b.vs = -260; b.para = para; z.ab.t = 1; z.sq.v += 2.6; z.hy.v -= 200; mexa();
    setTimeout(() => { if (!chegando) z.ab.t = 0; z.ch.t = chao(it.filter(b => !b.sai).length); mexa(); }, 260);
  }
  function solta(b) {
    const p = porta(b.x, b.y); b.el.remove(); it.splice(it.indexOf(b), 1);
    const alvo = b.para?.el?.isConnected && b.para.el.getBoundingClientRect().width ? b.para : null;
    voa({ k: b.k, de: { x: p.x, y: p.y, s: b.r * 2.12 * p.esc }, para: alvo ? () => centro(alvo.el, alvo.enc || 1) : () => ({ x: p.x + 60 * p.esc, y: p.y + 40 * p.esc, s: p.s * .7 }), giro: alvo ? 360 : 120, some: !alvo, fim: () => b.para?.fim?.() });
  }
  function sync(ks, saidas = {}) {
    const tem = new Set([...it.filter(b => !b.sai).map(b => b.k), ...voos.keys()]);
    [...tem].filter(k => !ks.includes(k)).forEach(k => tira(k, saidas[k]));
    ks.filter(k => !tem.has(k)).slice(0, 24).forEach((k, i) => {
      entra(k, 104 + (i * 11) % 30, calmo || !visivel ? 60 : -30 - i * 34, 200); z.ch.t = visivel && !calmo ? 236 : chao(it.length);
      if (!visivel) setTimeout(() => { z.ch.t = chao(it.length); mexa(); }, 50);
    });
    mexa();
  }

  /* ---------- rosto ---------- */
  function humor(h, ms) {
    clearTimeout(tempo); svg.dataset.h = h;
    if (rostoPara !== POSE[h]) { rostoDe = rosto; rostoPara = POSE[h]; z.ro.x = 0; z.ro.v = 0; mexa(); }
    if (!calmo) {
      if (h === 'feliz') { z.py.v -= 190; z.sq.v += 1.6; mexa(); }
      if (h === 'brava') { [0, 70, 140, 210, 280].forEach((t, i) => setTimeout(() => { z.sk.v += i % 2 ? 150 : -150; mexa(); }, t)); z.go.v += 5; }
    }
    if (ms) tempo = setTimeout(() => humor(o.base?.() || 'parada'), ms);
  }
  function olha(cx, cy) {
    if (!visivel) return;
    const r = svg.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
    const x = cx - r.left - r.width / 2, y = cy - r.top - r.height * .62, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 170);
    const mx = x / d * k, my = y / d * k; /* boca anda menos que os olhos e a luz anda mais: dá volume */
    olhar.style.transform = `translate(${mx * 11}px,${my * 8}px)`; falaB.style.transform = `translate(${mx * 6.5}px,${my * 4.5}px)`; luzes.forEach(e => { e.style.transform = `translate(${mx * 2.4}px,${my * 2.6}px)`; });
  }
  function empurra(vx, vy) { if (calmo) return; z.px.v += vx; z.sk.v -= vx * .35; z.py.v += vy; z.sq.v += vy * .006; mexa(); }

  /* ---------- apertar e sacudir ---------- */
  if (o.pega) {
    host.style.cursor = 'grab'; let sx = 0, sy = 0, andou = 0;
    host.addEventListener('pointerdown', e => {
      if (preso || e.button) return; preso = e.pointerId; sx = e.clientX; sy = e.clientY; andou = 0;
      host.setPointerCapture(e.pointerId); host.style.cursor = 'grabbing'; if (!calmo) { z.sq.t = .93; mexa(); }
    });
    host.addEventListener('pointermove', e => {
      if (e.pointerId !== preso || calmo) return; const m = svg.getBoundingClientRect().width / 240, dx = (e.clientX - sx) / m, dy = (e.clientY - sy) / m; andou = Math.max(andou, Math.hypot(dx, dy));
      const mole = v => Math.sign(v) * 62 * (1 - Math.exp(-Math.abs(v) / 62));
      z.px.t = mole(dx); z.py.t = mole(dy) * .5; z.sk.t = -mole(dx) * .22; z.sq.t = prende(1 - mole(dy) / 260, .74, 1.24); mexa();
    });
    const larga = e => {
      if (e.pointerId !== preso) return; preso = null; host.style.cursor = 'grab'; z.px.t = z.py.t = z.sk.t = 0; z.sq.t = 1;
      if (andou < 6) { z.sq.v -= 3.5; z.hy.v += 160; if (e.type === 'pointerup') { humor('feliz', 1100); o.toque?.(); } } mexa();
    };
    host.addEventListener('pointerup', larga); host.addEventListener('pointercancel', larga);
  }

  if (window.IntersectionObserver) new IntersectionObserver(e => { naTela = e.at(-1).isIntersecting; visivel = naTela && !calado; host.classList.toggle('fora', !visivel); }).observe(host);
  humor('parada'); pinta();
  const eu = { host, joga, tira, sync, humor, olha, empurra, porta, abre(v) { z.ab.t = v ? 1 : 0; humor(v ? 'quer' : 'parada'); mexa(); }, chaves: () => it.filter(b => !b.sai).map(b => b.k), voando: () => [...voos.keys()], z, it,
    /* vento da rolagem: entorta aos poucos e volta sozinho quando a página para */
    vento(v) { if (calmo || preso || !visivel) return; z.sk.t = prende(v, -9, 9); z.hy.v += Math.abs(v) * 1.2; mexa(); },
    mudo(v) { calado = v; visivel = naTela && !v; host.classList.toggle('fora', !visivel); } };
  sacolas.push(eu); return eu;
}
{ let px, py, pedido = 0; addEventListener('pointermove', e => { if (e.pointerType === 'touch' || (e.clientX === px && e.clientY === py)) return; /* a página andou embaixo do mouse parado */ px = e.clientX; py = e.clientY; pedido ||= requestAnimationFrame(() => { pedido = 0; sacolas.forEach(s => s.olha(px, py)); }); }, { passive: true }); }

/* ---------- barra de abas: a aba ativa é uma sacolinha com alça ----------
   Duas camadas iguais. A de cima é a versão ativa e fica recortada, então cor e fundo trocam juntos.
   As bordas esquerda e direita têm molas diferentes: a da frente puxa, a de trás chega depois. */
function Abas(host, itens, aoMudar) {
  host.classList.add('abas');
  const miolo = i => `${i.svg || ''}<span>${i.n}</span>`;
  host.innerHTML = `<svg class="aba-alca" aria-hidden="true"><path/></svg><div class="aba-fila">${itens.map(i => i.href ? `<a href="${i.href}" id="${host.id}-${i.id}" data-i="${i.id}">${miolo(i)}</a>` : `<button type="button" id="${host.id}-${i.id}" data-i="${i.id}">${miolo(i)}</button>`).join('')}</div><div class="aba-fila cima" aria-hidden="true">${itens.map(i => `<div data-i="${i.id}">${miolo(i)}</div>`).join('')}</div>`;
  const bts = [...host.querySelectorAll('.aba-fila:not(.cima)>*')], cima = host.querySelector('.cima'), copias = [...cima.children], alca = host.querySelector('.aba-alca path');
  const e = mola(0, 500, 40, .1), d = mola(0, 500, 40, .1), a = mola(0, 210, 9, .1), h = mola(0, 260, 12, .1);
  let at = -1, W = 1, H = 1, arr = null, foi = false;
  const caixa = i => { const b = bts[i]; return [b.offsetLeft, b.offsetLeft + b.offsetWidth]; };
  function pinta() {
    const l = Math.min(e.x, d.x - 12), r = Math.max(d.x, e.x + 12), alvo = Math.abs(d.t - e.t), fino = prende((r - l - alvo) * .07, -3, 7), m = (l + r) / 2, w = 15;
    cima.style.clipPath = `inset(${Math.max(0, fino)}px ${W - r}px ${Math.max(0, fino)}px ${l}px round 18px)`;
    const y = 3 + Math.max(0, fino), px = a.x, py = -15 + h.x;
    alca.setAttribute('d', `M${m - w} ${y}C${m - w - 2 + px} ${y + py} ${m + w + 2 + px} ${y + py} ${m + w} ${y}`);
  }
  function quadro(t) {
    const v = (e.v + d.v) / 2; a.t = prende(-v * .022, -26, 26); let vivo = false;
    for (const s of [e, d, a, h]) vivo = anda(s, t) || vivo; pinta(); return vivo || !!foi;
  }
  function vai(l, r, seco) {
    const ida = l + r > e.t + d.t; e.t = l; d.t = r;
    if (seco || calmo) { for (const s of [e, d]) { s.x = s.t; s.v = 0; } a.x = h.x = 0; return pinta(); }
    [e.k, d.k] = ida ? [330, 760] : [760, 330]; [e.c, d.c] = ida ? [29, 41] : [41, 29]; h.v += 90; acorda(quadro);
  }
  function ir(id, seco, forca) {
    const i = itens.findIndex(x => x.id === id); if (i < 0) return; if (i === at && !seco && !forca) return 0; /* chamada a cada quadro da rolagem: já está lá, não mexe em nada */ const mudou = i !== at, antes = at; at = i;
    bts.forEach((b, j) => { b.classList.toggle('on', j === i); copias[j].classList.toggle('on', j === i); if (j === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    vai(...caixa(i), seco); return mudou ? i - antes : 0;
  }
  bts.forEach((b, i) => b.addEventListener('click', ev => { if (itens[i].href) ev.preventDefault(); if (foi === 'fim') { foi = false; return; } aoMudar(itens[i].id); }));
  /* arrastar o dedo pela barra leva a sacolinha junto */
  host.addEventListener('dragstart', ev => ev.preventDefault());
  host.addEventListener('pointerdown', ev => { if (ev.button) return; arr = { x: ev.clientX, p: ev.pointerId, m: (e.x + d.x) / 2, w: d.x - e.x }; foi = false; });
  host.addEventListener('pointermove', ev => {
    if (!arr || ev.pointerId !== arr.p) return; const dx = ev.clientX - arr.x;
    if (!foi && Math.abs(dx) < 9) return; if (!foi) { foi = 'indo'; host.setPointerCapture(ev.pointerId); }
    const x = prende(ev.clientX - host.getBoundingClientRect().left, arr.w / 2 - 6, W - arr.w / 2 + 6);
    e.k = d.k = 900; e.c = d.c = 52; e.t = x - arr.w / 2; d.t = x + arr.w / 2; if (calmo) { e.x = e.t; d.x = d.t; pinta(); } else acorda(quadro);
    const j = bts.reduce((m, b, i) => { const q = caixa(i), k = Math.abs((q[0] + q[1]) / 2 - x); return k < m[1] ? [i, k] : m; }, [0, 1e9])[0]; arr.j = j;
    copias.forEach((c, i) => c.classList.toggle('on', i === j));
  });
  const larga = ev => { if (!arr || ev.pointerId !== arr.p) return; const j = arr.j; arr = null; if (foi === 'indo') { foi = 'fim'; setTimeout(() => { foi = false; }, 0); if (ev.type === 'pointerup' && itens[j].id !== itens[at].id) aoMudar(itens[j].id); else ir(itens[at].id, false, true); } };
  host.addEventListener('pointerup', larga); host.addEventListener('pointercancel', larga);
  new ResizeObserver(() => { W = host.clientWidth; H = host.clientHeight; if (at >= 0) vai(...caixa(at), true); }).observe(host);
  return {
    ir, bts, copias,
    selo(id, n) { /* número que pula quando muda */
      const i = itens.findIndex(x => x.id === id);
      [bts[i], copias[i]].forEach(b => { let s = b.querySelector('.selo'); if (!s) { s = document.createElement('i'); s.className = 'selo'; b.append(s); } const antes = +s.textContent || 0; if (antes === n) return; s.textContent = n || ''; s.classList.toggle('tem', n > 0); if (!calmo && n) s.animate([{ transform: `translateY(${n > antes ? 7 : -5}px) scale(.8)` }, { transform: 'translateY(-4px) scale(1.18)', offset: .45 }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)' }); });
    }
  };
}
