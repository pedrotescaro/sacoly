/* A página. Três regras de movimento:
   1. só existe um Sacoly, e ele vai junto com a rolagem
   2. o que está pendurado balança com a velocidade da página
   3. o que está em pé pula quando ele aterrissa */
{ 'use strict';
const $ = i => document.getElementById(i), R = Rolagem, corpo = document.body;
Lista.abre();

const noApp = () => corpo.classList.contains('modo-app');
const visivel = r => r.width && r.right > 8 && r.left < innerWidth - 8 && r.bottom > 0 && r.top < innerHeight;

/* título em palavras: cada uma cai no lugar conforme a seção entra, e sobe de volta se a página volta */
document.querySelectorAll('.cai').forEach(h => {
  [...h.childNodes].forEach(n => {
    if (n.nodeType !== 3) { n.classList.add('pal'); return; }
    const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/\s/.test(t)) return f.append(' '); const s = document.createElement('span'); s.className = 'pal'; s.textContent = t; f.append(s); }); n.replaceWith(f);
  });
  const ps = [...h.querySelectorAll('.pal')];
  ps.forEach((p, i) => R.trilha(p, g => { const y = R.lugar(h).y - g.V * .98 + g.V * .2 * (1 - (1 - i / ps.length) ** 1.6); return [{ y, opacity: 0, transform: 'translateY(-.9em) rotate(-7deg)', easing: 'cubic-bezier(.3,.6,.4,1)' }, { y: y + g.V * .15, opacity: 1, transform: 'none' }]; }));
});

/* ---------- o Sacoly que viaja ---------- */
const ORDEM = ['hero', 'esteira', 'papo', 'papo2', 'fone', 'mercado', 'despensa', 'quem', 'sabores', 'geladeira', 'fim'], SEC = { hero: 'inicio', esteira: 'esteira', papo: 'papo', papo2: 'papo', fone: 'como', mercado: 'mercado', despensa: 'despensa', quem: 'quem', sabores: 'sabores', geladeira: 'geladeira', fim: 'fim' };
const viaja = $('viaja'); let perto = 'hero', doca = 'hero', volta = 0;
const anuncia = (id, t) => { const b = $(id); if (b.textContent === t) return; b.textContent = t; anima(b, { transform: ['scale(.94) rotate(-1.500deg)', 'none'], opacity: [.4, 1] }, { duration: 220 }); };
const bolha = t => { if (perto === 'mercado') anuncia('cb', t); else if (perto === 'geladeira') anuncia('gb', t); else if (perto === 'hero') anuncia('hb', t); };
const vi = Sacola($('vi'), {
  pega: true, baque: k => { if (perto !== 'despensa') bolha(CAT[k]?.diz || `${nome(k)}? Guardei.`); },
  toque: () => bolha(['Ei! Faz cócegas.', 'Oi, oi.', 'Tô acordado!', 'Aperta não.'][volta++ % 4]), tonto: () => bolha('Para de sacudir, vou enjoar.')
});


/* o que está dentro dele: a lista da pessoa, mais o que a seção mostra. É conta, não memória: vale igual descendo ou subindo */
let pegos = [], acabando = []; const beta = { dentro: false };
const conteudo = () => [...new Set([...Lista.chaves(), ...(perto === 'mercado' ? pegos : perto === 'despensa' ? acabando : perto === 'fim' && beta.dentro ? ['carta'] : [])])];
const daPrat = k => $('s-' + k)?.querySelector('svg');
const casa = k => { /* de onde o produto sai e para onde ele volta, na seção em que o Sacoly está */
  const e = perto === 'hero' ? daPrat(k) : perto === 'mercado' ? itemDe(k)?.el : perto === 'despensa' ? $('d-' + k)?.querySelector('.nv') : perto === 'papo2' ? papo.linha(k) : null;
  return e && visivel(e.getBoundingClientRect()) ? e : null;
};
function acerta(seco) {
  const q = conteudo(), tem = new Set([...vi.chaves(), ...vi.voando()]), voa = !seco && !calmo && Math.abs(R.vel) < 3.2, saidas = {};
  if (voa) {
    q.filter(k => !tem.has(k)).slice(0, 6).forEach((k, i) => { const c = casa(k); if (c) vi.joga(k, centro(c), { espera: i * .09 }); });
    [...tem].filter(k => !q.includes(k)).forEach(k => { const c = casa(k); if (c) saidas[k] = { el: c, fim: () => { if (perto === 'hero') volta1(k); } }; });
  }
  vi.sync(q, saidas);
}

/* onda de impacto: quem está em pé pula, primeiro quem está mais perto */
let ultimaOnda = 0;
function onda(sec, forca = 1) {
  if (calmo || !sec || performance.now() - ultimaOnda < 260) return; ultimaOnda = performance.now(); const c = $('vi').getBoundingClientRect(), x = c.left + c.width / 2, y = c.bottom;
  /* mede todo mundo antes de mexer em alguém: medir e mexer alternado faz o navegador refazer a conta a cada produto */
  [...sec.querySelectorAll('[data-treme]')].map(e => [e, e.getBoundingClientRect()]).filter(p => visivel(p[1])).forEach(([e, r]) => {
    const dx = r.left + r.width / 2 - x, d = Math.hypot(dx, r.bottom - y), f = forca * prende(1.15 - d / 1100, .22, 1), h = prende(r.height * .3, 9, 30) * f;
    e.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(${-h}px) rotate(${Math.sign(dx) * 7 * f}deg)`, offset: .38, easing: 'cubic-bezier(.6,0,.8,.5)' }, { transform: 'scale(1.05,.93)', offset: .78, easing: SAI }, { transform: 'none' }], { duration: 430, delay: 30 + d * .42, composite: 'add' });
  });
}
function pousou(n) {
  if (n === 'fone') { app.sac.z.sq.v -= 4; app.sac.empurra(0, 160); app.sac.humor('feliz', 800); return; }
  vi.z.sq.v -= 5; vi.z.hy.v += 260; vi.z.go.v += 5; vi.empurra(0, 40); if (n === 'papo') papo.pousou();
  if (n === 'papo2' && papo.pensa) vi.humor('pensando'); else vi.humor('feliz', 900); onda($(SEC[n]));
  if (n === 'geladeira') bilhetes.forEach((b, i) => { b.m.v += (i % 2 ? 1 : -1) * (150 - i * 14); }), acorda(balancaBilhetes);
}
const falas = { hero: 'hb', mercado: 'cb', despensa: 'dt', geladeira: 'gb' }, falam = d => Object.keys(falas).forEach(f => $(falas[f]).classList.toggle('quieta', f !== d));
function viajou(e, ds) {
  const n = ds[e.perto].id, d = e.p ? '' : ds[e.i].id, dentro = d === 'fone' || (calmo && n === 'fone');
  if (n !== perto) { perto = n; if (n === 'mercado') andou(scrollY, true); acerta(); }
  if (d !== doca) {
    const saiu = doca; doca = d; falam(calmo ? n : d); viaja.classList.toggle('pousada', !!d && !dentro);
    if (saiu === 'fone' && !noApp()) $('fone').classList.remove('vivo');
    if (saiu === 'fone' && !calmo && !noApp() && app.para()) ja.delete(cena); /* saiu antes do fim: a cena recomeça na próxima visita */
    if (pronto || saiu === 'fone') precoDemo(d === 'fone' && CENAS[cena] === 'precos' && !noApp());
    if (saiu === 'fone' || dentro) { viaja.classList.toggle('escondida', dentro); vi.mudo(dentro); corpo.classList.toggle('viajando', !dentro); acerta(true); }
    if (d && pronto) pousou(d); else if (!d && !calmo) { vi.z.sq.v += 3.4; vi.z.hy.v -= 180; vi.humor('quer', 420); vi.empurra(0, 0); }
  }
}
let pronto = false;

/* ---------- balcão ---------- */
$('h-fundo').innerHTML = `<svg class="h-luz" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M58 0H76L104 100H50Z"/><path d="M20 0H31L24 100H-6Z"/></svg><div class="h-prat" id="h-prat">${[['arroz', 'oleo', 'cafe', 'leite', 'papel', 'refri', 'sabao', 'xampu', 'feijao', 'suco', 'macarrao', 'detergente', 'acucar', 'cerveja'], ['suco', 'papel', 'macarrao', 'amaciante', 'feijao', 'leite', 'agua', 'arroz', 'oleo', 'cafe', 'xampu', 'sal', 'refri', 'papel'], ['cafe', 'refri', 'sal', 'arroz', 'detergente', 'suco', 'papel', 'leite', 'cerveja', 'acucar', 'oleo', 'sabao', 'feijao', 'agua']].map(l => `<div>${l.map(k => desenho(k)).join('')}</div>`).join('')}</div>`;
R.trilha($('h-prat'), g => [{ y: 0, transform: 'none' }, { y: g.V, transform: `translateY(${g.V * .34}px)` }]);
$('prat').innerHTML = PRATELEIRA.map(k => `<button type="button" id="s-${k}" aria-pressed="false" aria-label="${nome(k)}"><span class="pr" data-treme>${desenho(k)}</span><span class="tag"><i>${nome(k).replace(' higiênico', '')}</i><b></b></span></button>`).join('');
$('prat').querySelectorAll('.tag').forEach(t => R.pendura(t, { f: .75 }));
R.pendura($('franja'), { pano: true, k: 70, c: 5 });

function pega(k, de, ex) { if (!calmo && de) vi.joga(k, de); Lista.poe([k], {}, ex); }
PRATELEIRA.forEach(k => {
  const b = $('s-' + k); let a = null, moveu = false;
  b.addEventListener('click', () => { if (moveu) { moveu = false; return; } if (Lista.tem(k)) { Lista.tira([k]); bolha(`Tá, sem ${baixo(k)}.`); } else pega(k, centro(daPrat(k))); });
  /* com mouse ou caneta dá para arrastar e soltar; no toque, um toque basta e a página continua rolando */
  b.addEventListener('pointerdown', e => {
    moveu = false; if (e.pointerType === 'touch' || e.button || Lista.tem(k)) return;
    const c = centro(daPrat(k)); a = { x: e.clientX, y: e.clientY, c, el: null, vx: 0, r: 0, ux: e.clientX };
  });
  b.addEventListener('dragstart', e => e.preventDefault());
  b.addEventListener('pointermove', e => {
    if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (!a.el) { if (Math.hypot(dx, dy) < 6) return; b.setPointerCapture(e.pointerId); a.el = document.createElement('div'); a.el.className = 'voo'; a.el.style.width = a.el.style.height = a.c.s + 'px'; a.el.innerHTML = desenho(k); corpo.append(a.el); b.classList.add('longe'); moveu = true; }
    a.r += (prende((e.clientX - a.ux) * 2.4, -28, 28) - a.r) * .25; a.ux = e.clientX;
    const x = a.c.x + dx, y = a.c.y + dy; a.px = x; a.py = y; a.el.style.transform = `translate3d(${x - a.c.s / 2}px,${y - a.c.s / 2}px,0) scale(1.08) rotate(${calmo ? 0 : a.r}deg)`;
    const r = $('vi').getBoundingClientRect(), dentro = x > r.left - 50 && x < r.right + 50 && y > r.top - 90 && y < r.bottom; if (dentro !== a.dentro) { a.dentro = dentro; vi.abre(dentro); if (dentro) bolha('Isso! Solta!'); }
  });
  const larga = e => {
    if (!a) return; const s = a; a = null; if (!s.el) return; s.el.remove(); b.classList.remove('longe'); setTimeout(() => { moveu = false; }, 0);
    const de = { x: s.px, y: s.py, s: s.c.s * 1.08 };
    if (s.dentro && e.type === 'pointerup') { vi.abre(false); pega(k, de); }
    else { b.classList.add('longe'); voa({ k, de, para: () => centro(daPrat(k)), giro: 0, fim: () => b.classList.remove('longe') }); bolha('Quase! Solta em cima de mim.'); }
  };
  b.addEventListener('pointerup', larga); b.addEventListener('pointercancel', larga);
});

$('hf').onsubmit = e => {
  e.preventDefault(); const t = $('hi').value.trim(); if (!t) return $('hi').focus(); $('hi').value = '';
  const p = responde(t); if (p.tipo === 'plano' || ((p.naosei || p.duvida) && Claude.tem)) { $('hi').blur(); return papo.envia(t); } /* pedido grande continua na conversa */
  const r = entende(t); bolha(r.diz);
  if (r.tipo === 'tira') Lista.tira(r.ks);
  if (r.tipo === 'poe') {
    const c = $('hf').getBoundingClientRect();
    if (!calmo) r.ks.filter(k => !Lista.tem(k)).forEach((k, i) => { const s = daPrat(k), v = s && visivel(s.getBoundingClientRect()); vi.joga(k, v ? centro(s) : { x: c.left + 60 + i * 30, y: c.top + c.height / 2, s: 44 }, { espera: i * .16 }); });
    Lista.poe(r.ks, r.qs);
  }
};
$('hz').onclick = () => { Lista.tira(Lista.chaves()); bolha('Ufa, que leveza.'); };
const volta1 = k => { const b = $('s-' + k); if (!b) return; b.classList.remove('longe'); anima(b.querySelector('.pr'), { transform: ['scale(1.14,.82)', 'scale(.95,1.06)', 'none'] }, { duration: 300 }); };

function conta() {
  const n = Lista.l.length, s = Lista.l.filter(i => !preco(i.k)).length;
  $('hl').textContent = n ? `Na sacola: ${junta([...Lista.l.slice(0, n > 5 ? 4 : 5).map(i => (i.q > 1 ? i.q + 'x ' : '') + baixo(i.k)), ...(n > 5 ? [`mais ${n - 4}`] : [])])}.${s ? ` (${s} sem preço)` : ''}` : 'A sacola tá vazia. Toca num produto ou escreve o que acabou.';
  rola($('ht'), Lista.total()); $('hz').hidden = !n;
  PRATELEIRA.forEach(k => { const b = $('s-' + k), t = Lista.tem(k); b.setAttribute('aria-pressed', t); b.querySelector('b').textContent = t ? 'tirar' : (preco(k) / 100).toFixed(2).replace('.', ','); });
}

/* ---------- esteira do caixa: anda para a direita descendo, para a esquerda subindo ---------- */
const TODOS = Object.keys(CAT), NAES = ['x-racao', 'x-granola', 'x-pilha', 'x-fralda', 'x-vela'];
$('nk').textContent = TODOS.length;
{ const f = []; TODOS.forEach((k, i) => { f.push(TODOS[(i * 7) % TODOS.length]); if (i % 6 === 3) f.push(NAES[(i / 6) | 0]); });
  $('fita').innerHTML = f.filter(Boolean).reverse().map(k => `<button type="button" data-k="${k}" aria-label="${nome(k)}"><span class="pr" data-treme>${desenho(k)}</span></button>`).join(''); }
$('fita').querySelectorAll('button').forEach(b => { b.onclick = () => {
  const k = b.dataset.k; if (Lista.tem(k)) { Lista.tira([k]); return; } if (EXTRA[k]) Lista.x[k] = EXTRA[k]; pega(k, centro(b.querySelector('svg')));
}; b.onfocus = () => { if (b.matches(':focus-visible')) b.scrollIntoView({ inline: 'center', block: 'nearest' }); }; });
$('rolos').innerHTML = '<i></i>'.repeat(14);
const faixaE = g => { const l = R.lugar($('esteira')); return [l.y - g.V, l.y + l.h, l]; };
R.trilha($('fita'), g => { const [a, b] = faixaE(g), w = $('fita').offsetWidth, anda = Math.min(w - g.L, g.L * 1.5 + 500), i = -(w - g.L) * .5 - anda / 2; return [{ y: a, transform: `translateX(${i}px)` }, { y: b, transform: `translateX(${i + anda}px)` }]; });
R.trilha($('lona'), g => { const [a, b] = faixaE(g), d = Math.min(g.L * .9, $('fita').offsetWidth - g.L); return [{ y: a, transform: `translateX(${-d / 2}px)` }, { y: b, transform: `translateX(${d / 2}px)` }]; });
[...$('rolos').children].forEach(r => R.trilha(r, g => { const [a, b] = faixaE(g); return [{ y: a, transform: 'rotate(-560deg)' }, { y: b, transform: 'rotate(560deg)' }]; }));

/* ---------- a conversa: a posição da página diz em que ponto ela está, sem relógio ----------
   0 escrevendo   1 mandou, vira balão   2 pensando   3 resposta aberta
   O pedido do roteiro se escreve com a rolagem. Quando a pessoa manda o dela, só o conteúdo muda. */
const ROTEIRO = 'Monta um churrasco pra 6 pessoas', PONTO = [.4, .52, .62];
const papo = (() => {
  const sec = $('papo'), pp = $('pp'), form = $('pf'), cart = $('p-cart'), res = $('p-res'), eu = $('p-eu'), sug = $('p-sug');
  form.innerHTML = campoHTML('pi', 'acabou o café e o leite', 'Juntar a nota de exemplo') + '<span class="cx-g" aria-hidden="true"><span></span><i></i></span>';
  const letras = form.querySelector('.cx-g'), escrito = letras.firstElementChild, rot = form.querySelector('.cx-r'), mais = form.querySelector('.cx-m');
  let fase = 0, letra = -1, meu = false, pensando = false, nota = false, vez = 0;
  sug.innerHTML = ['acabou o café e o leite', 'o que acaba essa semana?', 'quanto subiu o café?', 'bolo de cenoura'].map(t => `<button type="button" data-treme>${t}</button>`).join('') + '<p id="p-ia" hidden>O que eu não souber, o Claude responde. Vai só a sua frase, nunca a lista.</p>';
  sug.querySelectorAll('button').forEach(b => { b.onclick = () => envia(b.textContent); });
  Claude.quando(v => { $('p-ia').hidden = !v; });
  if (calmo) pp.removeAttribute('data-preso');

  const faixa = () => { const l = R.fixo(sec); return [l.y, Math.max(1, l.h - R.fixo(pp).h)]; }, em = q => { const [y, h] = faixa(); return y + h * q; };
  const poe = (ks, qs) => Lista.poe(ks, qs); /* quem faz o produto voar da linha até ele é casa() */
  /* a resposta sempre cabe entre ele e a caixa: aperta as linhas e, se ainda faltar, mostra menos */
  let atual; function desenha(r) {
    atual = r; const cabe = calmo ? 1e6 : $('p-fim').clientHeight - res.offsetTop; cart.classList.remove('justo'); cart.innerHTML = cartao(r);
    for (let m = MAXL; cart.offsetHeight > cabe && m > 2; m--) { cart.classList.add('justo'); cart.innerHTML = cartao(r, m); }
    ligaCartao(cart, r, poe);
  }
  function estado() {
    const aberta = calmo ? !pensando : fase === 3 && !pensando; pp.dataset.f = fase; res.classList.toggle('aberta', aberta); cart.inert = !aberta;
    sug.inert = !calmo && fase > 0; form.classList.toggle('baixo', !calmo && fase > 0);
    $('pi').placeholder = nota ? 'Nota de exemplo junto' : fase && !calmo ? 'Pergunta mais' : 'acabou o café e o leite';
  }
  const diz = t => { const s = document.createElement('span'); s.textContent = t; eu.replaceChildren(s); };
  const pensa = v => { pensando = v; estado(); };
  function vaiFase(f) {
    const antes = fase; fase = f; estado(); if (perto !== 'papo2') return;
    if (f === 2) vi.humor('pensando'); else if (f === 3 && antes === 2 && !pensando) vi.humor('feliz', 900);
  }
  function anda(y) {
    if (calmo) return; const [a, h] = faixa(), p = (y - a) / h, n = meu ? 0 : Math.round(prende((p - .05) / .28, 0, 1) * ROTEIRO.length);
    if (n !== letra) { letra = n; escrito.textContent = ROTEIRO.slice(0, n); if (perto === 'papo' && n && n < ROTEIRO.length) { const c = letras.lastElementChild.getBoundingClientRect(); vi.olha(c.x, c.y); } }
    const f = PONTO.filter(q => p >= q).length; if (f !== fase) vaiFase(f); form.classList.toggle('pronto', !f && n === ROTEIRO.length);
  }
  function envia(t, juntaNota) {
    if (!t && !juntaNota) return false; const v = ++vez, longe = !calmo && fase < 3; meu = true; letra = -1; escrito.textContent = ''; form.classList.remove('pronto');
    diz(t || 'Lê essa nota pra mim'); eu.classList.toggle('nota', !!juntaNota); if (nota) marca(false); R.remede();
    if (fase > 1) anima(eu, { opacity: [0, 1], transform: ['translateY(46px)', 'none'] }, { duration: 420 });
    pensa(true); vi.humor('pensando'); if (matchMedia('(pointer:coarse)').matches) $('pi').blur();
    if (longe) R.leva(em(.8));
    Promise.all([juntaNota ? leNota() : pergunta(t), new Promise(f => setTimeout(f, calmo ? 0 : longe ? 1250 : 760))]).then(([r]) => {
      const faz = () => { if (r.tipo === 'tira') Lista.tira(r.ks); if (r.tipo === 'poe' && !r.desfeito) poe(r.ks, r.qs); };
      if (v !== vez) return faz(); /* já veio outra mensagem: faz o que foi pedido e deixa a tela para a mais nova */
      desenha(r); pensa(false);
      const caro = r.graf && hist(r.graf).at(-1)[1] - hist(r.graf).at(-2)[1] >= 100; vi.humor(caro ? 'brava' : 'feliz', caro ? 1700 : 1000);
      if (r.tipo === 'poe' && !calmo) setTimeout(faz, 620); else faz();
    });
  }
  function marca(v) { nota = v; mais.setAttribute('aria-pressed', v); form.classList.toggle('com-nota', v); rot.textContent = v ? 'Nota de exemplo' : 'Mensagem'; estado(); }
  mais.onclick = () => { marca(!nota); if (nota) vi.humor('quer', 700); };
  ligaCampo(form, t => envia(t, nota)); marca(false);
  diz(ROTEIRO); desenha(responde(ROTEIRO)); planoAntes = null;

  /* a caixa desce e vira barra, o texto vira balão. Tudo preso à rolagem, então volta igual */
  const io = 'cubic-bezier(.65,0,.3,1)', de = () => em(PONTO[0]), ate = q => em(PONTO[0] + q);
  const baixo = () => { const c = R.lugar(form); return { c, barra: parseFloat(getComputedStyle(pp).getPropertyValue('--cb')), desce: pp.offsetHeight - parseFloat(getComputedStyle(pp).paddingBottom) - c.y - c.h }; };
  R.trilha(form, () => [{ y: de(), transform: 'none', easing: io }, { y: ate(.12), transform: `translateY(${baixo().desce}px)` }]);
  R.trilha(form.querySelector('.cx-f'), () => { const b = baixo(); return [{ y: de(), clipPath: 'inset(0 0 0 0 round 32px)', easing: io }, { y: ate(.12), clipPath: `inset(${b.c.h - b.barra}px 0 0 0 round 32px)` }]; });
  R.trilha($('pi'), () => { const b = baixo(), t = $('pi'), lh = 25.65; /* altura da linha quando a caixa vira barra */ return [{ y: de(), transform: 'none', easing: io }, { y: ate(.12), transform: `translate(${66 - t.offsetLeft}px,${b.c.h - b.barra / 2 - t.offsetTop - lh / 2}px)` }]; });
  R.trilha(rot, () => [{ y: de(), opacity: 1 }, { y: ate(.04), opacity: 0 }]);
  R.trilha(letras, () => [{ y: de(), opacity: 1 }, { y: ate(.002), opacity: 0 }]);
  R.trilha($('p-h'), () => [{ y: de(), opacity: 1, transform: 'none' }, { y: ate(.03), opacity: 0, transform: 'translateY(-34px)' }]);
  R.trilha(sug, () => [{ y: em(PONTO[0] - .02), opacity: 1, transform: 'none' }, { y: ate(.04), opacity: 0, transform: 'translateY(30px)' }]);
  R.trilha(eu, () => { const a = R.lugar(letras), b = R.lugar(eu), x = a.x - b.x - 24, y = a.y - b.y - 16; return [{ y: de(), opacity: 0, transform: `translate(${x}px,${y}px)` }, { y: ate(.002), opacity: 1, transform: `translate(${x}px,${y}px)`, easing: 'cubic-bezier(.5,0,.7,.6)' }, { y: ate(.06), opacity: 1, transform: `translate(${x * .06}px,${y * .82}px)`, easing: 'cubic-bezier(.3,.5,.3,1)' }, { y: ate(.13), opacity: 1, transform: 'none' }]; }); /* sai para o lado antes de subir, para não cruzar com ele */
  estado();
  return { envia, anda, faixa, get pensa() { return pensando || fase === 2; }, linha: k => cart.querySelector(`li[data-k="${CSS.escape(k)}"] svg`), pousou() { anima(form.querySelector('.cx-f'), { transform: ['none', 'scale(1.006,.955)', 'none'] }, { duration: 340 }); } };
})();

/* ---------- o app, dentro do telefone ---------- */
const app = App($('app-aqui')); $('ap-sac').dataset.doca = 'fone';
corpo.classList.add('viajando');
R.trilha($('fone'), g => { const l = R.lugar($('como')); return [{ y: l.y - g.V * .95, transform: `translateY(${g.V * .16}px) rotate(7deg) scale(.9)`, easing: 'cubic-bezier(.3,.5,.4,1)' }, { y: l.y - 1, transform: 'none' }]; });

/* ---------- demonstração guiada pela rolagem ---------- */
const CENAS = ['nota', 'precos', 'aviso'], palco = $('palco'), demo = $('como'), legs = [...$('legs').children];
const TELA = ['nota', 'precos', 'conversa']; let cena = -1, tocou = false, pausa; const ja = new Set();
$('props').innerHTML = `<div class="prop" style="width:270px;margin:-230px 0 0 -196px;--r1:-7deg;--r2:18deg"><div class="cupom"><b>MERCADO EXEMPLO</b><span>CAFE TRAD 500G<i></i>30,90</span><span>ARROZ T1 5KG<i></i>27,50</span><span>DETERG NEUTRO<i></i>2,79</span><span><b>TOTAL</b>61,19</span></div></div>
<div class="prop" style="width:290px;height:290px;margin:-200px 0 0 -226px;--r1:-8deg">${desenho('cafe')}</div><div class="prop" style="margin:-262px 0 0 -250px;--r1:-6deg;--r2:-20deg"><div class="preco-g era">26,90</div></div><div class="prop" style="margin:72px 0 0 -270px;--r1:5deg;--r2:26deg"><div class="preco-g novo">30,90</div></div>
<div class="prop" style="width:190px;margin:-250px 0 0 -170px;--r1:-8deg"><div class="folhinha"><i>amanhã</i><b id="fd"></b></div></div><div class="prop" style="width:250px;height:250px;margin:10px 0 0 -214px;--r1:8deg;--r2:-40deg">${desenho('pao')}</div>`;
$('fd').textContent = new Date(Date.now() + 864e5).getDate();
const props = [...$('props').children].map((e, i) => [e, [0, 1, 1, 1, 2, 2][i]]);
const passos = Abas($('passos'), [['nota', 'Nota'], ['precos', 'Preço'], ['aviso', 'Aviso']].map(([id, n]) => ({ id, n })), id => {
  const i = CENAS.indexOf(id); if (calmo) return mostra(i, true);
  tocou = false; mostra(i, true); const l = R.lugar(demo); R.leva(l.y + (l.h - palco.offsetHeight) * ((i + .5) / CENAS.length));
});
function pinta(i) {
  palco.dataset.c = i; legs.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('foi', j < i); l.inert = j !== i; });
  props.forEach(([e, c]) => { e.classList.toggle('on', c === i); e.classList.toggle('depois', c < i); e.classList.toggle('antes', c > i); });
}
/* os preços novos da nota de exemplo só valem enquanto a cena do preço está no telefone. Fora dela o site mostra os de sempre */
function precoDemo(v) { if (v === !!Lista.demo.cafe) return; Lista.demo = v ? Object.fromEntries(NOTA.map(n => [n[0], n[2]])) : {}; Lista.avisa(); }
function mostra(i, pediu) {
  if (i === cena && !pediu) return; cena = i; pinta(i); passos.ir(CENAS[i]); clearTimeout(pausa); if (CENAS[i] !== 'aviso') app.tiraAviso();
  /* saindo da cena do preço, o gráfico só volta ao normal depois que a tela do telefone trocou */
  const acertaPreco = () => { if (CENAS[i] === 'precos') precoDemo(true); else setTimeout(() => { if (CENAS[cena] !== 'precos') precoDemo(false); }, calmo ? 0 : 320); };
  if (pediu) { if (i === 1) acertaPreco(); ja.add(i); app.cena(CENAS[i]); if (i !== 1) acertaPreco(); return; }
  /* rolando: espera a pessoa parar na cena. A animação roda uma vez (o aviso, sempre: ele é a cena); depois, ou se ela já mexeu no app, só troca a tela */
  pausa = setTimeout(() => {
    if (noApp() || doca !== 'fone') { cena = -1; return; } acertaPreco();
    if (!tocou && (CENAS[i] === 'aviso' || !ja.has(i))) { ja.add(i); app.cena(CENAS[i]); }
    else if (app.tela !== TELA[i] && document.activeElement?.id !== 'ap-in') app.vai(TELA[i]);
  }, 250);
}
/* passar por cima do telefone nunca prende a página: as telas dele só rolam por dentro depois que a pessoa toca nele */
$('fone').addEventListener('click', e => { if (e.isTrusted) { tocou = true; $('fone').classList.add('vivo'); } }, true);
$('fone').addEventListener('keydown', e => { if (e.isTrusted) { tocou = true; $('fone').classList.add('vivo'); } }, true);
pinta(0); passos.ir(CENAS[0], true); app.vai(TELA[0]); if (calmo) cena = 0;

/* ---------- corredores do mercado ---------- */
const CORREDOR = [
  ['Hortifruti', ['tomate', 'cenoura', 'maca', 'laranja', 'alface', 'batata', 'cebola', 'limao', 'banana'], ['banana', 'tomate', 'cenoura']],
  ['Padaria', ['x-bolo', 'x-sonho', 'pao', 'x-rosca', 'pao', 'pao'], ['pao']],
  ['Geladeira', ['leite', 'ovos', 'leite', 'queijo', 'ovos', 'queijo'], ['queijo', 'leite', 'ovos']],
  ['Mercearia', ['cafe', 'macarrao', 'oleo', 'acucar', 'feijao', 'sal', 'arroz', 'cafe', 'feijao'], ['arroz', 'cafe', 'feijao']],
  ['Limpeza', ['sabao', 'papel', 'amaciante', 'papel', 'detergente', 'sabao'], ['detergente', 'papel']]
];
{ const n = 6;
  $('mm').insertAdjacentHTML('beforeend', CORREDOR.map(([ar, ks]) => `<div class="cor c-${liso(ar)}" aria-hidden="true"><div class="placa"><b>${ar}</b></div><div class="estante">${[0, 1, 2].map(p => `<div class="prt">${Array.from({ length: n }, (_, i) => { const k = ks[(p * 3 + (i >> 1)) % ks.length]; return `<span class="pr" data-treme data-k="${k}">${desenho(k)}</span>`; }).join('')}</div>`).join('')}</div></div>`).join('') + '<div class="caixa" aria-hidden="true"><div class="placa"><b>Caixa</b></div></div>');
  $('mm').querySelectorAll('.placa').forEach(p => R.pendura(p, { f: .8, k: 34, c: 2.6 }));
  $('m-fundo').innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="left:${4 + i * 15}%"></i>`).join('');
  $('comanda').innerHTML = `<b>Sua lista</b>${CORREDOR.map(c => `<div><span>${c[0]}</span><i></i></div>`).join('')}<div class="ultima" hidden></div><div class="tot"><span>Total</span><i id="mt">R$ 0,00</i></div>`;
  R.pendura($('comanda'), { f: .5 }); }
const cors = [...document.querySelectorAll('.cor')], linhas = [...$('comanda').querySelectorAll('div:not(.tot):not(.ultima)')]; let itens = [];
const itemDe = k => itens.find(i => i.k === k);
let andaM = 0;
R.antes(g => { if (calmo) return; const w = $('mm').offsetWidth; andaM = Math.max(0, w - g.L); $('mercado').style.height = $('mp').offsetHeight + andaM + 'px'; });
const faixaM = () => { const y = R.fixo($('mercado')).y; return [y, y + andaM]; };
R.trilha($('mm'), () => { const [a, b] = faixaM(); return [{ y: a, transform: 'none' }, { y: b, transform: `translateX(${-andaM}px)` }]; });
R.trilha($('m-fundo'), g => { const [a, b] = faixaM(); return [{ y: a, transform: 'none' }, { y: b, transform: `translateX(${-g.L * .7}px)` }]; });
/* o mercado anda de lado, então puxar de lado também anda. Soltar no embalo continua um pouco */
if (!calmo) {
  const mp = $('mp'); let id = null, x0, y0, vx = 0, xa, ta, vale;
  mp.addEventListener('pointerdown', e => { if (e.button || e.target.closest('#viaja,button,a')) return; id = e.pointerId; x0 = xa = e.clientX; y0 = scrollY; ta = e.timeStamp; vx = 0; vale = false; });
  mp.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return; const dx = e.clientX - x0; if (!vale) { if (Math.abs(dx) < 7) return; vale = true; mp.setPointerCapture(id); mp.classList.add('puxa'); }
    const dt = Math.max(1, e.timeStamp - ta); vx = vx * .6 + (e.clientX - xa) / dt * .4; xa = e.clientX; ta = e.timeStamp; const [a, b] = faixaM(); R.leva(prende(y0 - dx, a, b), { seco: true });
  });
  const larga = e => { if (e.pointerId !== id) return; id = null; mp.classList.remove('puxa'); if (!vale || e.timeStamp - ta > 90 || Math.abs(vx) < .15) return; const [a, b] = faixaM(); R.leva(prende(scrollY - vx * 260, a, b)); };
  mp.addEventListener('pointerup', larga); mp.addEventListener('pointercancel', larga);
}
function escolhe() { /* em cada corredor ele pega algo que ainda não está na lista, na altura dele */
  if (calmo) return; const y0 = faixaM()[0], d = R.lugar(document.querySelector('[data-doca=mercado]')), cx = d.x + d.w / 2;
  itens = CORREDOR.map(([, , cand], i) => {
    const k = cand.find(k => !Lista.tem(k)), base = cors[i].offsetLeft, els = k ? [...cors[i].querySelectorAll(`[data-k="${k}"]`)].filter(e => e.offsetParent) : [];
    const pos = e => { let x = 0, n = e; while (n && n !== cors[i]) { x += n.offsetLeft; n = n.offsetParent; } return base + x + e.offsetWidth / 2; };
    const meio = base + cors[i].offsetWidth / 2, el = els.sort((a, b) => Math.abs(pos(a) - meio) - Math.abs(pos(b) - meio) || b.offsetTop - a.offsetTop)[0];
    return el ? { k, el, y: y0 + pos(el) - cx } : { k: null, y: y0 + meio - cx };
  });
}
function andou(y, forca) {
  if (calmo || perto !== 'mercado') return; const q = itens.filter(i => i.k && y >= i.y).map(i => i.k), mudou = q.join() !== pegos.join(); if (!mudou && !forca) return; pegos = q;
  document.querySelectorAll('.prt .fora').forEach(e => { if (!q.some(k => itemDe(k)?.el === e)) e.classList.remove('fora'); }); itens.forEach(i => { if (i.k && q.includes(i.k)) i.el.classList.add('fora'); });
  linhas.forEach((l, i) => { const t = itens[i], ok = t && y >= t.y && t.k; l.classList.toggle('ok', !!ok); if (ok) l.lastChild.textContent = `${nome(t.k)} ${(preco(t.k) / 100).toFixed(2).replace('.', ',')}`; });
  rola($('mt'), q.reduce((s, k) => s + preco(k), 0)); if (!q.length) anuncia('cb', 'Bora?'); if (!forca) acerta();
}

/* ---------- despensa ---------- */
const POTES = ['pao', 'ovos', 'arroz', 'cafe', 'detergente', 'queijo', 'papel', 'banana'];
let base = {}; const mede = () => { base = Object.fromEntries(POTES.map(k => [k, dura(k)])); }; mede();
$('potes').innerHTML = POTES.map(k => `<div class="pote" id="d-${k}"><div class="nv" data-treme>${desenho(k, 'class="oco"')}${desenho(k, 'class="ch"')}</div><div><b>${nome(k).replace(' higiênico', '')}</b><span></span></div></div>`).join('');
function dias() {
  const n = +$('dia').value, fim = [];
  POTES.forEach(k => { const f = Math.max(0, base[k].falta - n), e = $('d-' + k); e.dataset.e = f === 0 ? 'fim' : f === 1 ? 'quase' : 'ok'; e.querySelector('.ch').style.clipPath = `inset(${100 - f / base[k].cada * 100}% 0 0 0)`; e.querySelector('span').textContent = f === 0 ? 'acabou' : f === 1 ? 'mais 1 dia' : `mais ${f} dias`; if (f <= 1) fim.push(k); });
  const d = new Date(Date.now() + n * 864e5).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  $('dl').textContent = n === 0 ? 'Hoje' : n === 1 ? 'Amanhã' : `Daqui a ${n} dias`; $('dia').setAttribute('aria-valuetext', `${$('dl').textContent}, ${d}`);
  $('dia').style.setProperty('--p', n / 12 * 100 + '%'); acabando = fim; $('dt').textContent = fim.length ? `Já guardei ${junta(fim.map(baixo))}.` : 'Por enquanto tem de tudo.'; if (pronto && perto === 'despensa') acerta();
}
$('dia').oninput = dias; Lista.ouvem.push(() => { if (!Lista.demo.cafe) { mede(); dias(); } }); /* guardou uma nota: a despensa enche */
[['pe', -1], ['pd', 1]].forEach(([i, l]) => R.trilha($(i), g => { const y = R.lugar($('arm').querySelector('.armario')).y; const f = Math.min(y - g.V * .42, R.meio($('despensa')) - g.V * .04); return [{ y: f - g.V * .42, transform: 'rotateY(0deg)', easing: 'cubic-bezier(.5,0,.3,1)' }, { y: f, transform: `rotateY(${l * 95}deg)` }]; }));

/* ---------- quem é ele ---------- */
const CARAS = [['feliz', 'Feliz', 'o preço caiu'], ['brava', 'Bravo', 'o café subiu'], ['pensando', 'Pensando', 'você perguntou'], ['quer', 'Com fome', 'chegou produto'], ['tonta', 'Tonto', 'sacudiram ele'], ['sono', 'Com sono', 'despensa cheia']];
$('caras').innerHTML = CARAS.map(c => `<button type="button" data-c="${c[0]}" aria-pressed="false" data-treme><i>${carinha(c[0])}</i><b>${c[1]}</b><span>${c[2]}</span></button>`).join('');
let cv; $('caras').querySelectorAll('button').forEach(b => { b.onclick = () => { $('caras').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); vi.humor(b.dataset.c, 3200); clearTimeout(cv); cv = setTimeout(() => b.setAttribute('aria-pressed', false), 3200); }; });
R.trilha($('bola'), g => { const l = R.lugar($('quem')); return [{ y: l.y - g.V, transform: 'scale(.35)', easing: 'cubic-bezier(.3,.5,.3,1)' }, { y: l.y - g.V * .1, transform: 'none' }]; });

/* ---------- sabores: as frutas entram rolando e saem rolando ---------- */
$('fs').innerHTML = Object.keys(SABOR).map(k => `<button type="button" data-sabor="${k}"><span class="roda" data-treme><span>${fruta(k)}</span></span><b>${SABOR[k][0]}</b></button>`).join(''); $('of').innerHTML = seletor();
[...$('fs').children].forEach((b, i) => R.trilha(b.querySelector('.roda>span'), g => { const y = R.lugar($('fs')).y, l = i < 2.5 ? -1 : 1, d = g.L * .62, w = b.offsetWidth || 100, at = Math.abs(i - 2) * .045 * g.V, f = Math.min(y - g.V * .62, R.meio($('sabores')) - g.V * .16); return [{ y: f - g.V * .44 + at, transform: `translateX(${l * d}px) rotate(${l * d / (Math.PI * w) * 360}deg)`, easing: 'cubic-bezier(.3,.5,.4,1)' }, { y: f + at, transform: 'translateX(0px) rotate(0deg)' }]; }));
$('fs').querySelectorAll('.roda>span').forEach(s => { s.style.display = 'block'; });
const so = Sacola($('os'), { pega: true });
function troca(b) {
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.width / 2, raiz = document.documentElement;
  const muda = () => { sabor(b.dataset.sabor); document.querySelector('meta[name=theme-color]').content = getComputedStyle(raiz).getPropertyValue('--a').trim(); }, ri = () => (b.closest('#ob') ? so : vi).humor('feliz', 1000);
  if (calmo || !document.startViewTransition || Lista.f === b.dataset.sabor) { muda(); return ri(); }
  raiz.classList.add('trocando'); const t = document.startViewTransition(muda), limpa = () => { raiz.classList.remove('trocando'); };
  t.ready.then(() => { ri(); raiz.animate({ clipPath: [`circle(${r.width / 2}px at ${x}px ${y}px)`, `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`] }, { duration: 640, easing: 'cubic-bezier(.77,0,.175,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(() => {});
  t.finished.then(limpa, limpa);
}
document.querySelectorAll('[data-sabor]').forEach(b => { b.onclick = () => troca(b); });
sabor(Lista.f, false); document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--a').trim();

/* ---------- geladeira: bilhetes presos por um ímã ---------- */
const BIL = [['tomate', 'Sem cadastro. Abriu, usou.'], ['limao', 'Sua lista fica só neste navegador. Não vai pra servidor nenhum.'], ['laranja', 'Anotou errado? Fala “tira o café” e pronto.'], ['maca', 'Ele avisa e lembra. Quem compra é você.'], ['cebola', 'Versão de teste: preços, datas e mercado são exemplos.']];
$('bil').innerHTML = BIL.map(b => `<li class="bil">${desenho(b[0])}<div>${b[1]}</div></li>`).join('');
const bilhetes = [...$('bil').children].map((el, i) => ({ el, papel: el.querySelector('div'), m: mola([-2.5, 2, 1.5, -2, 1][i], 46 + i * 5, 2.7, .02), r0: [-2.5, 2, 1.5, -2, 1][i], x: mola(0, 210, 17, .1), y: mola(0, 210, 17, .1) }));
function balancaBilhetes(d) {
  let vivo = false; for (const b of bilhetes) { for (const m of [b.m, b.x, b.y]) if (anda(m, d)) vivo = true; b.papel.style.transform = `rotate(${b.m.x}deg)`; b.el.style.transform = b.x.x || b.y.x ? `translate(${b.x.x}px,${b.y.x}px)` : ''; } return vivo || bilhetes.some(b => b.p);
}
bilhetes.forEach(b => { b.papel.style.transform = `rotate(${b.r0}deg)`; });
if (!calmo) {
  R.sopro(v => { if (perto !== 'geladeira' && perto !== 'fim') return; bilhetes.forEach((b, i) => { b.m.t = b.r0 + prende(-v * (6 + i), -16, 16); }); acorda(balancaBilhetes); });
  bilhetes.forEach(b => {
    b.el.addEventListener('pointerdown', e => { if (b.p || e.button) return; b.p = e.pointerId; b.ix = e.clientX - b.x.x; b.iy = e.clientY - b.y.x; b.ux = e.clientX; b.el.setPointerCapture(e.pointerId); b.el.classList.add('pega'); b.x.k = b.y.k = 700; b.x.c = b.y.c = 46; b.m.v += (e.offsetX > b.el.offsetWidth / 2 ? -1 : 1) * 70; acorda(balancaBilhetes); });
    b.el.addEventListener('pointermove', e => { if (e.pointerId !== b.p) return; b.x.t = e.clientX - b.ix; b.y.t = e.clientY - b.iy; b.m.v += prende((b.ux - e.clientX) * 5, -70, 70); b.ux = e.clientX; acorda(balancaBilhetes); });
    const larga = e => { if (e.pointerId !== b.p) return; b.p = 0; b.el.classList.remove('pega'); const longe = Math.hypot(b.x.x, b.y.x) > 40; b.x.t = b.y.t = 0; b.x.k = b.y.k = 170; b.x.c = b.y.c = 13; if (longe && e.type === 'pointerup') { anuncia('gb', ['Põe no lugar, vai.', 'Esse ímã é bom.', 'Tá querendo mudar as regras?'][volta++ % 3]); vi.humor('feliz', 900); } acorda(balancaBilhetes); };
    b.el.addEventListener('pointerup', larga); b.el.addEventListener('pointercancel', larga);
  });
}

/* ---------- lista beta: o e-mail vira carta e pula na sacola ---------- */
{
  const f = $('bf'), m = $('bm'), i = $('be'), b = $('bb'), caixa = $('beta'), dica = m.textContent; let ocupado = false;
  const diz = (t, ruim) => { m.textContent = t; caixa.classList.toggle('ruim', !!ruim); if (ruim) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); };
  const guarda = v => { try { v ? localStorage.setItem('sacoly-beta', '1') : localStorage.removeItem('sacoly-beta'); } catch { /* navegador sem armazenamento: só não lembra na próxima visita */ } };
  function entrou(email) {
    beta.dentro = true; f.hidden = true; $('bo').hidden = false; diz(email ? `Te aviso em ${email}. ` : 'Te aviso quando o beta abrir. ');
    const o = document.createElement('button'); o.type = 'button'; o.className = 'fio'; o.textContent = 'Usar outro'; m.append(o);
    o.onclick = () => { beta.dentro = false; guarda(false); f.hidden = false; $('bo').hidden = true; i.value = ''; diz(dica); i.focus(); acerta(); };
  }
  i.addEventListener('input', () => { if (caixa.classList.contains('ruim')) diz(dica); });
  f.onsubmit = async e => {
    e.preventDefault(); if (ocupado) return; const email = i.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) { diz(email ? 'Confere o e-mail? Tá faltando um pedaço.' : 'Escreve seu e-mail aqui primeiro.', true); i.focus(); return; }
    ocupado = true; b.disabled = true; b.textContent = 'Enviando'; diz('Guardando seu e-mail.'); vi.humor('pensando', 9000);
    const para = new AbortController(), relogio = setTimeout(() => para.abort(), 12000); let r = null, erro = '';
    try { r = await fetch('api/beta', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, site: $('bs').value }), signal: para.signal }); if (!r.ok) erro = (await r.json().catch(() => ({}))).erro || 'guardar'; } catch { erro = navigator.onLine ? 'guardar' : 'rede'; }
    clearTimeout(relogio); ocupado = false; b.disabled = false; b.textContent = 'Quero entrar';
    if (erro) { vi.humor('parada'); diz({ email: 'Esse e-mail não passou. Confere pra mim?', demais: 'Muitas tentativas seguidas. Espera uns minutos e tenta de novo.', rede: 'Você tá sem internet. Tenta de novo quando voltar.' }[erro] || 'Não consegui guardar agora. Tenta de novo daqui a pouco.', true); i.focus(); return; }
    const c = f.getBoundingClientRect(); guarda(true); entrou(email); anima($('bo'), { transform: ['scale(.96)', 'none'], opacity: [.3, 1] }, { duration: 260 }); $('bo').focus({ preventScroll: true });
    if (!calmo && perto === 'fim') vi.joga('carta', { x: c.left + c.width / 2, y: c.top + c.height / 2, s: 64 }); acerta(); vi.humor('feliz', 2200); setTimeout(() => onda($('fim'), 1.1), 700);
  };
  try { if (localStorage.getItem('sacoly-beta')) entrou(''); } catch { /* idem */ }
}

/* ---------- fim: as compras caem em volta dele conforme a página acaba ---------- */
const CHUVA = [['arroz', 2, 1.1, -8], ['tomate', 11, .8, 14], ['leite', 18, 1.05, 6], ['banana', 27, .9, -16], ['ovos', 37, .85, 3], ['sabao', 60, .9, 7], ['cenoura', 69, .85, 24], ['cafe', 76, 1.1, -7], ['laranja', 85, .75, 0], ['papel', 91, .95, 10]];
$('chuva').innerHTML = CHUVA.map(([k, x, s]) => `<span style="left:${x}%;--s:${s}">${desenho(k)}</span>`).join('');
[...$('chuva').children].forEach((e, i) => { const r = CHUVA[i][3], at = [.1, .3, .02, .22, .36, .28, .06, .18, .33, .12][i]; e.style.transform = `rotate(${r}deg)`; /* espera escondida acima da seção, que corta o que passa da borda */ /* só começam a cair depois que o campo de e-mail passou do meio: ninguém digita com tomate na frente */ R.trilha(e, g => { const D = Math.max(g.V * .3, g.M - R.lugar($('fim')).y), a = g.M - D * (.94 - at); return [{ y: a, transform: `translateY(${-R.lugar($('fim')).h - 150}px) rotate(${r - 200}deg)`, easing: 'cubic-bezier(.45,.1,.75,.7)' }, { y: a + D * .55, transform: `translateY(0px) rotate(${r}deg)` }]; }); });

/* ---------- menu e toldo: recolhem descendo, voltam subindo ---------- */
const MENU = [['inicio', 'Início', '<path d="M4 10h16M5 10l2-5h10l2 5M6 10v9h12v-9M10 19v-5h4v5"/>'], ['papo', 'Como usa', '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 17.500h2"/>'], ['mercado', 'Mercado', '<path d="M3 4h2.500l2.300 11h9.700L20 7.500H6.300M9 19.500h.01M16 19.500h.01"/>'], ['despensa', 'Despensa', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18M9 11v2M15 11v2"/>'], ['quem', 'Quem é', '<circle cx="12" cy="12" r="9"/><path d="M9 10v.01M15 10v.01M8.500 14.500q3.500 3 7 0"/>']];
const guia = Abas($('guia'), MENU.map(([id, n, d]) => ({ id, n, href: '#' + id, svg: `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>` })), id => vaiPara(id));
const DONO = { hero: 'inicio', esteira: 'inicio', papo: 'papo', papo2: 'papo', fone: 'papo', mercado: 'mercado', despensa: 'despensa', quem: 'quem', sabores: 'quem', geladeira: 'quem', fim: 'quem' };
function vaiPara(id) {
  const e = $(id); if (!e) return; const l = R.lugar(e), n = ORDEM.find(o => SEC[o] === id), d = viagem.ds.find(d => d.id === n), solto = d && !d.preso && id !== 'inicio';
  /* para na altura em que o Sacoly já chegou e a seção aparece inteira */
  const y = id === 'inicio' ? 0 : solto ? prende(l.y + Math.min(0, (l.h - R.g.V) / 2), d.ini + 2, Math.max(d.ini + 2, d.fim - 2)) : l.y + 2;
  R.leva(y, { fim: () => { if (id !== 'inicio') { e.tabIndex = -1; e.focus({ preventScroll: true }); } noTopo = false; menu(scrollY); } });
}
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a || a.closest('#guia') || a.hash === '#app' || e.defaultPrevented) return; if ($(a.hash.slice(1))) { e.preventDefault(); vaiPara(a.hash.slice(1)); } });
let yT = 0, some = false, noTopo = false; const toldo = $('topo'), mapa = $('guia');
function menu(y) {
  /* na demo e nos corredores a tela é do palco: o toldo cobriria o telefone e as placas, a não ser em tela alta */
  const largo = innerWidth > 900, [pa, ph] = papo.faixa(), preso = (doca === 'fone' || doca === 'mercado' || (y >= pa && y <= pa + ph + 2)) && (!largo || innerHeight < 980), d = y - yT;
  if (Math.abs(d) > 7) { some = d > 0; yT = y; } if (y < 60) some = false;
  const foge = y > 60 && !noTopo && (some || preso);
  toldo.classList.toggle('recolhe', foge); mapa.classList.toggle('recolhe', largo ? foge : some || preso || y < R.g.V * .5);
  mapa.inert = !largo && mapa.classList.contains('recolhe');
  guia.ir(DONO[perto]);
}
/* mouse encostado na borda de cima chama o menu de volta, em qualquer ponto da página */
addEventListener('pointermove', e => { const t = e.pointerType === 'mouse' && e.clientY < (noTopo ? 112 : 22); if (t !== noTopo) { noTopo = t; menu(scrollY); } }, { passive: true });
addEventListener('wheel', () => { noTopo = false; }, { passive: true });

/* ---------- a página andou ---------- */
const viagem = R.viaja(viaja, 440, [{ id: 'hero', sai: .4 }, { id: 'esteira', chega: .68 }, { id: 'papo', ate: calmo ? 1 : .39, pulo: .12 }, { id: 'papo2', de: .53, pulo: .1 }, { id: 'fone', giro: 360, pulo: .1, sombra: 0, fica: .22 }, { id: 'mercado', anda: true, pulo: .1 }, { id: 'despensa' }, { id: 'quem' }, { id: 'sabores' }, { id: 'geladeira', sai: -.24 }, { id: 'fim', nasce: true }].filter(d => !(calmo && (d.id === 'mercado' || d.id === 'papo2'))), viajou);
R.ouve(y => {
  if (noApp()) return; menu(y); andou(y); papo.anda(y);
  if (!calmo && !R.ocupada) { const l = R.fixo(demo), h = l.h - R.fixo(palco).h; if (y >= l.y - 2 && y <= l.y + h + 2) mostra(prende(Math.floor((y - l.y) / h * CENAS.length), 0, CENAS.length - 1)); else if (cena >= 0 && (y < l.y - R.g.V || y > l.y + h + R.g.V)) { clearTimeout(pausa); cena = -1; } }
});
R.sopro(v => { (doca === 'fone' ? app.sac : vi).vento(-v * 4.6); });

/* ---------- uma lista só, para o site e para o app ---------- */
Lista.ouvem.push(() => {
  /* o lugar no balcão fica vago até o produto voltar para ele */
  if (!calmo && perto === 'hero') PRATELEIRA.filter(k => !Lista.tem(k) && vi.chaves().includes(k) && casa(k)).forEach(k => $('s-' + k).classList.add('longe'));
  acerta(); conta(); R.remede(); if (pronto) { escolhe(); andou(scrollY, true); }
});

/* ---------- app em tela cheia, no endereço #app ---------- */
let onde = 0; const resto = [toldo, mapa, ...document.querySelectorAll('main>section:not(#como),footer')];
function rota() { modo(location.hash === '#app'); }
function modo(eh) {
  if (eh === noApp()) return; if (eh) { onde = scrollY; clearTimeout(pausa); precoDemo(false); app.tiraAviso(); } else cena = -1;
  corpo.classList.toggle('modo-app', eh); resto.forEach(e => { e.inert = eh; });
  if (eh) { app.vai('conversa'); anima($('app-aqui'), { opacity: [0, 1], transform: ['translateY(36px) scale(.97)', 'none'] }, { duration: 380, easing: GAVETA }); if (!Lista.ob) { $('ob').hidden = false; $('oc').focus({ preventScroll: true }); so.empurra(200, -160); } }
  else { $('ob').hidden = true; R.leva(onde, { seco: true }); requestAnimationFrame(() => { R.leva(onde, { seco: true }); R.mede(true); }); }
}
document.querySelectorAll('a[href="#app"]').forEach(a => a.addEventListener('click', () => modo(true)));
$('volta').onclick = () => { const y = onde; if (location.hash === '#app') history.pushState(null, '', location.pathname + location.search); onde = y; modo(false); };
$('oc').onclick = () => { Lista.ob = 1; Lista.avisa(); const a = anima($('ob'), { opacity: [1, 0] }, { duration: 200 }); if (a) a.onfinish = () => { $('ob').hidden = true; }; else $('ob').hidden = true; };
addEventListener('hashchange', rota);

/* se a página for republicada com alguém dentro, devolve o que a pessoa digitava */
const viva = window.claude?.hot;
viva?.snapshot?.(() => ({ p: $('pi').value, h: $('hi').value, a: $('ap-in').value, d: $('dia').value }));
viva?.ready?.(d => { if (!d) return; $('hi').value = d.h || ''; $('pi').value = d.p || ''; $('ap-in').value = d.a || ''; if (d.d) { $('dia').value = d.d; dias(); } });

/* ---------- abertura ---------- */
dias(); Lista.ouvem.forEach(f => f({})); R.mede(true); escolhe(); R.mede(true); guia.ir('inicio', true); falam(calmo ? perto : doca); rota();
const inteira = !calmo && scrollY < 40 && !noApp();
if (inteira) {
  corpo.classList.add('abre');
  const cai = $('vi').animate([{ transform: `translateY(${-innerHeight * 1.1}px) rotate(-9deg)` }, { transform: 'none' }], { duration: 560, delay: 360, easing: 'cubic-bezier(.5,.05,.85,.6)', fill: 'backwards' });
  cai.onfinish = () => { pronto = true; vi.z.sq.v -= 11; vi.z.hy.v += 520; vi.z.go.v += 10; vi.empurra(0, 60); vi.humor('feliz', 900); onda($('inicio'), 1.25);
  /* o primeiro café entra sozinho, para mostrar como é */
  if (!Lista.l.length) setTimeout(() => { if (!Lista.l.length && perto === 'hero' && !noApp()) pega('cafe', centro(daPrat('cafe')), 1); }, 850); };
} else pronto = true;
document.fonts?.ready.then(() => { R.mede(true); escolhe(); });
}
