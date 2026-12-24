/* A rolagem do site. Tudo aqui é função da posição da página, então descer e subir são o mesmo caminho.

   Rolagem.leva(y)              rola até y, suave
   Rolagem.trilha(el, f)        prende um movimento à rolagem. f(g) devolve [{ y, transform, opacity... }]
   Rolagem.ouve(f)              f(y, sentido) a cada quadro em que a página andou
   Rolagem.viaja(el, docas)     leva o mascote de doca em doca

   Onde o navegador tem ScrollTimeline, as trilhas rodam fora da linha principal e não tremem no celular.
   Onde não tem, as mesmas trilhas andam por JavaScript. */
const Rolagem = (() => {
  const raiz = document.documentElement, noApp = () => document.body.classList.contains('modo-app');

  /* ---------- a linha do tempo da rolagem, quando o navegador tem ---------- */
  const linha = (() => {
    if (calmo || !window.ScrollTimeline || !window.CSS?.px) return null;
    try { const t = new ScrollTimeline({ source: raiz, axis: 'block' }), a = raiz.animate([{ opacity: 1 }, { opacity: 1 }], { timeline: t, rangeStart: CSS.px(0), rangeEnd: CSS.px(100) }), ok = 'rangeEnd' in a; a.cancel(); return ok ? t : null; } catch { return null; }
  })();

  /* ---------- rolar ----------
     Com a linha do tempo, a página rola sozinha, fora do JavaScript: nada que o site faça consegue segurar a roda ou o dedo.
     O Lenis fica só para o mouse em navegador sem ela, porque lá as trilhas já dependem do JavaScript e os dois precisam andar juntos. */
  const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const lenis = !calmo && fino && !linha && window.Lenis ? new Lenis({ autoRaf: true, lerp: .115, allowNestedScroll: true, prevent: noApp }) : null;
  let ocupada = false, solta, viagemN = 0;
  /* a posição é lida uma vez por quadro, no começo. Perguntar no meio, depois de escrever na tela, obriga o navegador a refazer a conta da página toda */
  let yR = scrollY; addEventListener('scroll', () => { yR = scrollY; }, { passive: true, capture: true });
  function leva(y, o = {}) {
    y = prende(y, 0, raiz.scrollHeight - raiz.clientHeight); ocupada = true; clearTimeout(solta); const n = ++viagemN;
    const fim = () => { if (n !== viagemN) return; viagemN++; ocupada = false; clearTimeout(solta); o.fim?.(); };
    if (calmo || o.seco) { if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(fim); return; }
    const d = Math.abs(y - scrollY), s = prende(.7 + d / 5200, .7, 1.9); if (d < 2) return fim();
    const suave = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
    if (lenis) lenis.scrollTo(y, { duration: s, easing: suave, onComplete: fim, force: true });
    else if (fino) { const a = scrollY, t0 = performance.now(), q = t => { if (n !== viagemN) return; const k = prende((t - t0) / s / 1000, 0, 1); scrollTo({ top: a + (y - a) * suave(k), behavior: 'instant' }); if (k < 1) requestAnimationFrame(q); else fim(); }; requestAnimationFrame(q); }
    else { scrollTo({ top: y, behavior: 'smooth' }); if ('onscrollend' in window) addEventListener('scrollend', fim, { once: true }); }
    solta = setTimeout(fim, s * 1000 + 700);
  }
  /* quem pega na roda ou no dedo no meio do caminho retoma o controle na hora */
  const retoma = () => { if (ocupada) { ocupada = false; viagemN++; clearTimeout(solta); } };
  ['wheel', 'touchstart'].forEach(e => addEventListener(e, retoma, { passive: true }));
  addEventListener('keydown', e => { if (/^(Arrow(Up|Down)|Page|Home|End)/.test(e.key)) retoma(); });

  /* ---------- medidas, sem olhar para transformações em andamento ---------- */
  /* dentro de um palco preso (data-preso) a posição é relativa ao palco */
  function lugar(el) {
    let x = 0, y = 0, e = el, preso = null;
    while (e && e !== document.body) { if (e !== el && e.hasAttribute('data-preso')) { preso = e; break; } x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, preso, sec: preso?.parentElement };
  }
  /* a mesma conta guardada, para quem pergunta a cada quadro. Vale até a próxima medida */
  let guardado = new Map(); const fixo = el => { let l = guardado.get(el); if (!l) guardado.set(el, l = lugar(el)); return l; };
  const g = { M: 1, V: 1, L: 1 };
  /* posição da página em que a seção fica centralizada na tela */
  const meio = s => { const l = lugar(s); return l.y + (l.h - g.V) / 2; };
  let assina = '', antes = [], depois = [];
  function mede(forca) {
    if (noApp()) return; guardado = new Map(); yR = scrollY;
    g.L = raiz.clientWidth; g.V = raiz.clientHeight; antes.forEach(f => f(g)); g.M = Math.max(1, raiz.scrollHeight - g.V);
    const s = [g.L, g.V, g.M, ...document.querySelectorAll('[data-doca]')].map(e => { if (typeof e === 'number') return e; const p = lugar(e); return p.x + ',' + p.y + ',' + p.w; }).join();
    if (s === assina && !forca) return; assina = s; monta(); depois.forEach(f => f(g)); avisa(true);
  }
  let marcada; const remede = () => { clearTimeout(marcada); marcada = setTimeout(mede, 90); };

  /* ---------- trilhas ---------- */
  const trilhas = []; let andando = [];
  function trilha(el, f) { if (el) trilhas.push({ el, f }); }
  function prendeNa(el, q) {
    const ks = q.map(({ y, ...k }) => ({ ...k, offset: y / g.M })); if (ks[0].offset > 0) ks.unshift({ ...ks[0], offset: 0 }); if (ks.at(-1).offset < 1) ks.push({ ...ks.at(-1), offset: 1 });
    if (linha) return el.animate(ks, { timeline: linha, fill: 'both', rangeStart: CSS.px(0), rangeEnd: CSS.px(g.M) });
    const a = el.animate(ks, { duration: 1000, fill: 'both' }); a.pause(); a.currentTime = scrollY / g.M * 1000; return a;
  }
  /* Só anima quem está por perto. Cada trilha vale entre o primeiro e o último ponto dela; longe disso o elemento fica parado na ponta,
     com o mesmo desenho e custo zero. `perto` liga e desliga conforme a página anda, com uma tela de folga dos dois lados */
  function monta() {
    andando.forEach(a => a.cancel()); andando = []; if (calmo) return;
    trilhas.forEach(t => {
      t.a?.cancel(); t.a = null; const q = t.f(g); if (!q) { t.q = null; return; }
      t.q = q.map(k => ({ ...k, y: prende(k.y, 0, g.M) })).sort((a, b) => a.y - b.y); t.lado = 0; const s = lugar(t.el.closest('main>section') || t.el); t.de = s.y - g.V * 2; t.ate = s.y + s.h + g.V;
    });
    vizinhos(yR, true);
  }
  const veste = (el, k) => { for (const c in k) if (c !== 'y' && c !== 'easing') el.style[c] = k[c]; }, despe = (el, k) => { for (const c in k) if (c !== 'y' && c !== 'easing') el.style[c] = ''; };
  let yVz = 0;
  function vizinhos(y, forca) {
    if (!forca && Math.abs(y - yVz) < g.V * .25) return; yVz = y;
    for (const t of trilhas) {
      if (!t.q) continue; const lado = y < t.de ? -1 : y > t.ate ? 1 : 0;
      if (!lado) { if (!t.a) { despe(t.el, t.q[0]); t.a = prendeNa(t.el, t.q); } }
      else if (t.a || t.lado !== lado) { t.a?.cancel(); t.a = null; veste(t.el, lado < 0 ? t.q[0] : t.q.at(-1)); }
      t.lado = lado;
    }
  }

  /* ---------- um quadro por rolagem ---------- */
  const ouvem = []; let yA = scrollY, pedido = 0, sentido = 1;
  function avisa(forca) {
    pedido = 0; const y = yR; if (y === yA && !forca) return; if (y !== yA) sentido = y > yA ? 1 : -1; yA = y;
    vizinhos(y);
    if (!linha) for (const t of trilhas) if (t.a) t.a.currentTime = prende(y / g.M, 0, 1) * 1000;
    ouvem.forEach(f => f(y, sentido)); if (!forca) sopra();
  }
  addEventListener('scroll', () => { pedido ||= requestAnimationFrame(() => avisa()); }, { passive: true });

  /* ---------- vento: o que está pendurado balança com a velocidade da rolagem ---------- */
  let vel = 0, yV = scrollY, soprando = false; const pendurados = [], sopros = [];
  const vista = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => { const p = pendurados.find(p => p.el === e.target); if (p) p.vis = e.isIntersecting; }), { rootMargin: '80px' });
  function pendura(el, o = {}) { if (calmo) return; const p = { el, m: mola(0, o.k || 60 + Math.random() * 50, o.c || 4.6, .02), f: o.f || 1, pano: o.pano, vis: true }; pendurados.push(p); vista?.observe(el); }
  function sopra() { if (calmo || soprando) return; soprando = true; yV = yR; acorda(ventania); }
  function ventania(d) {
    const y = yR, v = d > 0 ? (y - yV) / d / 1000 : 0; yV = y; vel += (prende(v, -6, 6) - vel) * Math.min(1, d * 12);
    if (Math.abs(vel) < .012) vel = 0; let vivo = vel !== 0;
    for (const p of pendurados) {
      if (!p.vis) continue; p.m.t = prende(-vel * 7 * p.f, -20, 20); if (anda(p.m, d)) vivo = true;
      p.el.style.transform = p.pano ? `skewX(${p.m.x * .8}deg) scaleY(${1 + Math.abs(p.m.x) * .014})` : `rotate(${p.m.x}deg)`;
    }
    sopros.forEach(f => f(vel)); soprando = vivo; return vivo;
  }

  /* ---------- a viagem do mascote ---------- */
  const liso3 = p => p * p * (3 - 2 * p), corcova = p => 16 * p * p * (1 - p) * (1 - p);
  /* curva que sai e chega na velocidade certa: grudado na página é -1, preso na tela é 0 */
  const curva = (a, b, ma, mb, p) => { const q = p * p, c = q * p; return (2 * c - 3 * q + 1) * a + (c - 2 * q + p) * ma + (3 * q - 2 * c) * b + (c - q) * mb; };
  function viaja(el, base, nomes, ao) {
    let ds = [], est = { i: 0, p: 0, perto: 0 };
    const parada = (d, y) => {
      let x = d.x, by = d.preso ? d.y - (d.fica ? Math.max(0, y - d.solta) : 0) : d.y - y, r = 0; /* fica: continua no palco um pouco depois de ele se soltar, subindo junto */
      if (d.anda && y > d.ini && y < d.fim) { /* caminhando: um passo a cada tanto de página */
        const n = Math.max(2, Math.round((d.fim - d.ini) / 92)), t = (y - d.ini) / (d.fim - d.ini) * n, ponta = Math.min(1, t, n - t), s = Math.sin(Math.PI * t);
        by -= Math.abs(s) * d.w * .055 * ponta; r = s * 3.4 * ponta;
      }
      return { x, y: by, w: d.w, r, s: d.sombra ?? 1 };
    };
    function onde(y) {
      const u = ds.length - 1;
      for (let i = 0; i <= u; i++) {
        if (i === u || y <= ds[i].fim) return { i, p: 0, perto: i };
        if (y < ds[i + 1].ini) { const p = (y - ds[i].fim) / (ds[i + 1].ini - ds[i].fim); return { i, p, perto: p < .5 ? i : i + 1 }; }
      }
    }
    function pose(y) {
      const e = onde(y); if (!e.p) return parada(ds[e.i], y);
      const A = ds[e.i], B = ds[e.i + 1]; if (calmo) return parada(ds[e.perto], y);
      /* nasce: some junto com a seção de trás e sobe de baixo, já grande */
      if (B.nasce) { if (e.p < .5) return parada(A, y); const b = parada(B, y), t = (e.p - .5) * 2; return { ...b, w: b.w * (.66 + .34 * liso3(t)) }; }
      const a = parada(A, A.fim), b = parada(B, B.ini), D = B.ini - A.fim, p = e.p, h = corcova(p), lado = Math.sign(b.x - a.x) || 1;
      return {
        x: a.x + (b.x - a.x) * liso3(p), y: curva(a.y, b.y, A.preso && !A.fica ? 0 : -D, B.preso ? 0 : -D, p) - h * (B.pulo ?? .07) * g.V,
        w: (a.w + (b.w - a.w) * liso3(p)) * (1 - h * (g.L > 900 ? .12 : .36)), r: (B.giro ? B.giro * liso3(p) : 0) + lado * h * (1 - 2 * p) * 15, s: Math.max(0, 1 - h * 1.7) * (p < .5 ? a.s : b.s)
      };
    }
    const T = p => `translate3d(${(p.x - base / 2).toFixed(2)}px,${(p.y - base * 245 / 240).toFixed(2)}px,0) rotate(${p.r.toFixed(2)}deg) scale(${(p.w / base).toFixed(4)})`;
    const sombra = el.querySelector('.v-sombra');

    depois.push(() => {
      ds = nomes.map(n => {
        const e = document.querySelector(`[data-doca="${n.id}"]`), q = lugar(e), d = { ...n, x: q.x + q.w / 2, y: q.y + q.w * 245 / 240, w: q.w, preso: !!q.preso };
        if (q.preso) { const s = lugar(q.sec); const h = Math.max(0, s.h - q.preso.offsetHeight); d.ini = s.y + h * (n.de ?? 0); d.fim = d.solta = s.y + h * (n.ate ?? 1); d.fim += (n.fica || 0) * g.V; } /* de/ate: pedaço da seção presa em que ele fica nesta doca */
        else { const c = d.y - d.w * .52; d.ini = c - g.V * (n.chega ?? (g.L > 900 ? .7 : .8)); d.fim = c - g.V * (n.sai ?? (g.L > 900 ? .32 : .2)); const m = meio(e.closest('section')); if (!n.nasce && n.id !== 'hero') { d.ini = Math.min(d.ini, m - g.V * .06); d.fim = Math.max(d.fim, m + g.V * .1); } }
        return d;
      });
      ds[0].ini = 0; ds[0].fim = Math.max(20, ds[0].fim); const u = ds.at(-1); u.ini = Math.min(u.ini, g.M - 4); u.fim = g.M + 1;
      /* nenhuma viagem curta demais: divide a falta entre a saída e a chegada */
      for (let i = 0; i < ds.length - 1; i++) { const falta = g.V * .3 - (ds[i + 1].ini - ds[i].fim); if (falta > 0) { ds[i].fim = Math.max(ds[i].ini + 1, ds[i].fim - falta * .5); ds[i + 1].ini = Math.min(ds[i + 1].fim - 1, Math.max(ds[i + 1].ini, ds[i].fim + g.V * .3)); } }
      if (linha) { /* amostra o caminho inteiro e entrega pronto para o navegador */
        const ys = [0]; ds.forEach((d, i) => { if (i) ys.push(d.ini); if (d.anda) for (let y = d.ini; y < d.fim; y += 12) ys.push(y); if (d.fica) ys.push(Math.min(d.solta, g.M)); ys.push(Math.min(d.fim, g.M)); if (ds[i + 1]) for (let k = 1; k < 30; k++) ys.push(d.fim + (ds[i + 1].ini - d.fim) * k / 30); });
        const ps = ys.map(y => [y, pose(y)]);
        andando.push(prendeNa(el, ps.map(([y, p]) => ({ y, transform: T(p) }))), prendeNa(sombra, ps.map(([y, p]) => ({ y, opacity: p.s }))));
      }
    });
    /* sem ScrollTimeline: parado numa doca ele gruda no documento, no ar ele gruda na tela. Assim não treme */
    function coloca(y) {
      const e = onde(y), p = pose(y), d = ds[calmo ? e.perto : e.i], doc = (!e.p || calmo) && !d.preso; if (doc) p.y += y;
      el.style.position = doc ? 'absolute' : 'fixed'; el.style.transform = T(p); sombra.style.opacity = p.s;
    }
    ouvem.unshift(y => { if (!ds.length) return; est = onde(y); if (!linha) coloca(y); ao(est, ds, y); });
    return { get ds() { return ds; }, get est() { return est; }, pose };
  }

  addEventListener('resize', () => { if (raiz.clientWidth !== g.L || raiz.clientHeight !== g.V) remede(); });
  addEventListener('load', remede); document.fonts?.ready.then(remede);
  window.ResizeObserver && new ResizeObserver(remede).observe(document.body);
  return { leva, trilha, ouve: f => ouvem.push(f), sopro: f => sopros.push(f), pendura, viaja, mede, remede, lugar, fixo, meio, antes: f => antes.push(f), g, lenis, linha: !!linha, get ocupada() { return ocupada; }, get vel() { return vel; }, get y() { return yR; }, get vivas() { return trilhas.filter(t => t.a).length; } };
})();
