/* O app dentro do telefone: conversa, lista, nota e preços. Uma sacola só, que fica com a pessoa nas quatro telas. */

const SABOR = { /* nome, casca, polpa, miolo */
  mirtilo: ['Mirtilo', '#1c2a86', '#5b78ff', '#c3cffc'], goiaba: ['Goiaba', '#4f9e3e', '#ff7f8d', '#ffc4c8'], maracuja: ['Maracujá', '#6a1b4d', '#ffbe1a', '#ff9626'],
  limao: ['Limão', '#4c9a2a', '#d8f27a', '#f3fbcf'], uva: ['Uva', '#4a1c9c', '#8b52f5', '#c7a6ff']
};
const fruta = k => { const f = SABOR[k]; return `<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="${f[1]}"/><circle cx="18" cy="18" r="13.500" fill="${f[2]}"/><circle cx="18" cy="18" r="8" fill="${f[3]}"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="18" cy="13" rx="1.300" ry="2.200" fill="${f[1]}" transform="rotate(${a} 18 18)"/>`).join('')}</svg>`; };
const seletor = () => Object.keys(SABOR).map(k => `<button type="button" data-sabor="${k}" aria-label="Sabor ${SABOR[k][0]}">${fruta(k)}</button>`).join('');
function sabor(k, grava = true) {
  if (!SABOR[k]) k = 'mirtilo'; Lista.f = k; document.documentElement.dataset.f = k;
  document.querySelectorAll('[data-sabor]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sabor === k));
  if (grava) Lista.avisa({ sabor: k });
}
/* número que sobe ou desce até o valor */
function rola(el, v, f = brl) {
  const de = el._v ?? 0; el._v = v; cancelAnimationFrame(el._r); if (calmo || de === v) { el.textContent = f(v); return; }
  const t0 = performance.now(), q = t => { const k = Math.min(1, Math.max(0, (t - t0) / 420)), e = 1 - (1 - k) ** 4; el.textContent = f(Math.round(de + (v - de) * e)); if (k < 1) el._r = requestAnimationFrame(q); };
  el._r = requestAnimationFrame(q);
}
const SAI = 'cubic-bezier(.23,1,.32,1)', GAVETA = 'cubic-bezier(.32,.72,0,1)';
const anima = (el, k, o) => !calmo && el && el.animate(k, { easing: SAI, ...o });

const ICO = {
  conversa: '<svg class="ic i-conversa" viewBox="0 0 24 24"><path d="M5 4.500h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4.500 4v-4H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><g class="pt"><path d="M8 10.500h.01"/><path d="M12 10.500h.01"/><path d="M16 10.500h.01"/></g></svg>',
  lista: '<svg class="ic i-lista" viewBox="0 0 24 24"><path d="M4 6h.01M4 12h.01M4 18h.01"/><path class="li" d="M9 6h11"/><path class="li" d="M9 12h11"/><path class="li" d="M9 18h11"/></svg>',
  nota: '<svg class="ic i-nota" viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path class="lz" d="M4 12h16"/></svg>',
  precos: '<svg class="ic i-precos" viewBox="0 0 24 24"><path d="M4 4v14a2 2 0 0 0 2 2h14"/><path class="gr" pathLength="1" d="M8 15l4-5 3 2.500 5-6.500"/></svg>'
};
const CERTO = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.500 4.500L19 7"/></svg>';
const FECHA = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
const DESCE = '<button type="button" class="desce" aria-label="Ver mais"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>';
const NOTA = [['cafe', 'CAFE TRAD 500G', 3090], ['arroz', 'ARROZ T1 5KG', 2750], ['detergente', 'DETERG NEUTRO 500ML', 279]];

function App(host) {
  host.innerHTML = `<div class="app">
<div class="ap-topo"><div class="ap-txt"><h3 id="ap-t"></h3><p id="ap-p"></p></div><div class="ap-sac" id="ap-sac"></div></div>
<div class="ap-folha">
<section class="tela" id="t-conversa" aria-label="Conversa"><div class="rol-c"><div class="rol" id="ap-rol"><div id="ap-dica"></div><div id="ap-log" aria-live="polite"></div></div>${DESCE}</div><div class="sug" id="ap-sug"></div>
<form id="ap-f" class="cx">${campoHTML('ap-in', 'acabou o leite', 'Guardar uma nota')}</form></section>
<section class="tela" id="t-lista" aria-label="Lista"><div class="rol-c"><div class="rol" id="ap-li"></div>${DESCE}</div><div class="pe"><button class="bt" id="ap-fim">Terminei a compra</button></div></section>
<section class="tela" id="t-nota" aria-label="Nota"><div class="mesa"><div class="papel" id="ap-papel"><b>MERCADO EXEMPLO</b>${NOTA.map(n => `<div class="ln-n" data-k="${n[0]}"><span>${n[1]}</span><span>${(n[2] / 100).toFixed(2).replace('.', ',')}</span></div>`).join('')}<div class="ln-n tot"><span>TOTAL</span><span>61,19</span></div><i class="luz"></i></div></div>
<div class="pe"><p id="ap-np">Nota de exemplo.</p><button class="bt" id="ap-ler">Ler a nota</button></div></section>
<section class="tela" id="t-precos" aria-label="Preços"><div class="esc" id="ap-esc"></div><div class="rol-c"><div class="rol" id="ap-gr"></div>${DESCE}</div></section>
</div>
<nav id="ap-abas" aria-label="Telas do app"></nav>
<div class="aviso" id="ap-av" role="status"></div></div>`;
  const $ = i => host.querySelector('#' + i), papel = $('ap-papel'), log = $('ap-log');
  let tela = '', sel = 'cafe', semDica = false, esperas = [], pend = 0;
  const daqui = (f, t) => { pend++; const i = setTimeout(() => { pend--; f(); }, calmo ? 0 : t); esperas.push(i); return i; };
  /* interrompe a cena no ponto em que estiver. Devolve se havia algo por fazer */
  function para() { const havia = pend > 0; esperas.forEach(clearTimeout); esperas = []; pend = 0; return havia; }
  const sac = Sacola($('ap-sac'), { pega: true, base: () => tela === 'precos' && subiu(sel) >= 300 ? 'brava' : 'parada' });
  const subiu = k => { const h = hist(k); return h[h.length - 1][1] - h[h.length - 2][1]; };

  /* tem mais embaixo? mostra uma setinha, em vez de deixar o conteúdo cortado sem aviso */
  host.querySelectorAll('.rol').forEach(r => {
    const ve = () => r.classList.toggle('tem-mais', r.scrollHeight - r.scrollTop - r.clientHeight > 14); let pedido = 0; const marca = () => { pedido ||= requestAnimationFrame(() => { pedido = 0; ve(); }); };
    r.addEventListener('scroll', marca, { passive: true }); new ResizeObserver(marca).observe(r); new MutationObserver(marca).observe(r, { childList: true, subtree: true });
    r.nextElementSibling.onclick = () => r.scrollBy({ top: r.clientHeight * .7, behavior: calmo ? 'auto' : 'smooth' });
  });

  /* ---------- navegação ---------- */
  const ORDEM = ['conversa', 'lista', 'nota', 'precos'];
  const abas = Abas($('ap-abas'), [['conversa', 'Conversa'], ['lista', 'Lista'], ['nota', 'Nota'], ['precos', 'Preços']].map(([id, n]) => ({ id, n, svg: ICO[id] })), t => vai(t));
  function titulo(t, p, lado = 1) {
    const a = $('ap-t'), b = $('ap-p'); b.hidden = !p;
    if (a.textContent === t && b.textContent === p) return; a.textContent = t; b.textContent = p; a._v = undefined;
    anima(a, { opacity: [0, 1], transform: [`translateX(${16 * lado}px)`, 'none'] }, { duration: 260 }); anima(b, { opacity: [0, 1], transform: [`translateX(${22 * lado}px)`, 'none'] }, { duration: 300, delay: 30, fill: 'backwards' });
  }
  function vai(t) {
    const lado = Math.sign(ORDEM.indexOf(t) - ORDEM.indexOf(tela)) || 1, mudou = t !== tela; tela = t; abas.ir(t);
    ORDEM.forEach(x => $('t-' + x).classList.toggle('on', x === t));
    if (mudou) { anima($('t-' + t), { opacity: [0, 1], transform: [`translateX(${28 * lado}px)`, 'none'] }, { duration: 240 }); sac.empurra(-150 * lado, 0); }
    if (t !== 'precos') sac.humor('parada');
    cabeca(lado); if (t === 'nota') limpaNota(); if (t === 'precos') grafico(); if (t === 'lista') lista();
  }
  function cabeca(lado) {
    if (tela === 'conversa') { const h = new Date().getHours(); titulo(h < 12 ? 'Bom dia!' : h < 18 ? 'Boa tarde!' : 'Boa noite!', 'Acabou alguma coisa aí?', lado); }
    if (tela === 'lista') { const n = Lista.l.length, s = Lista.l.filter(i => !preco(i.k)).length; titulo(n ? `${n} ${n > 1 ? 'itens' : 'item'}` : 'Lista vazia', n ? `Uns ${brl(Lista.total())}${s ? `, fora ${s} sem preço` : ''}` : 'Milagre. Aproveita.', lado); }
    if (tela === 'nota') titulo('Guarda a nota', 'Eu leio os preços e lembro por você.', lado);
    if (tela === 'precos') { const d = subiu(sel); titulo(nome(sel), `${brl(preco(sel))}. ${d > 0 ? 'Subiu ' + brl(d) : d < 0 ? 'Caiu ' + brl(-d) : 'Não mudou'} desde a última compra`, lado); }
  }

  /* ---------- conversa ---------- */
  const desce = () => { const r = $('ap-rol'); r.scrollTo({ top: r.scrollHeight, behavior: calmo ? 'auto' : 'smooth' }); };
  function balao(t, eu) {
    const e = document.createElement('div'); e.className = 'msg' + (eu ? ' eu' : ''); if (t) e.textContent = t; log.append(e);
    anima(e, { opacity: [0, 1], transform: [`translateY(12px) scale(.95)`, 'none'] }, { duration: 280 }); desce(); return e;
  }
  function poe(ks, qs, de) { /* o voo começa antes de a lista mudar, senão a origem some da tela */
    const n = ks.filter(k => !Lista.tem(k)); n.forEach((k, i) => { const r = de?.(k); if (r) sac.joga(k, r, { espera: i * .1 }); });
    return Lista.poe(ks, qs);
  }
  function resposta(r, p) {
    const e = balao(r.diz); p.replaceWith(e); /* cada resposta fica embaixo da sua pergunta, mesmo que outra chegue antes */ const daLinha = k => { const s = e.querySelector(`li[data-k="${CSS.escape(k)}"] svg`); return s && tela === 'conversa' && Voa(s) ? centro(s) : null; }; if (!r.l?.length && !r.graf) return;
    e.classList.add('com'); e.innerHTML = cartao(r); ligaCartao(e, r, (ks, qs) => poe(ks, qs, daLinha)); $('ap-rol').scrollTo({ top: Math.max(0, e.offsetTop - 6), behavior: calmo ? 'auto' : 'smooth' });
    if (r.tipo === 'poe') setTimeout(() => { if (!r.desfeito) poe(r.ks, r.qs, daLinha); }, calmo ? 0 : 260);
  }
  const Voa = s => { const r = s.getBoundingClientRect(), q = $('ap-rol').getBoundingClientRect(); return r.bottom > q.top && r.top < q.bottom; }; /* linha fora da vista não solta produto */
  async function manda(t) {
    t = t.trim(); if (!t) return false; host.firstElementChild.classList.add('papeou'); balao(t, true); sac.humor('pensando');
    const p = balao(''); p.classList.add('pts'); p.innerHTML = '<i></i><i></i><i></i>'; desce();
    const [r] = await Promise.all([pergunta(t), new Promise(f => setTimeout(f, calmo ? 40 : 720))]);
    sac.humor('parada'); resposta(r, p); if (r.tipo === 'tira') Lista.tira(r.ks); sugestoes();
  }
  ligaCampo($('ap-f'), t => { manda(t); return !!t; }); $('ap-f').querySelector('.cx-m').onclick = () => vai('nota');
  const ART = { cafe: 'o café', detergente: 'o detergente', leite: 'o leite', ovos: 'os ovos', tomate: 'o tomate', queijo: 'o queijo', papel: 'o papel higiênico', oleo: 'o óleo', banana: 'a banana', cenoura: 'a cenoura', pao: 'o pão', feijao: 'o feijão' };
  const falta = () => { const f = Object.keys(ART).filter(k => !Lista.tem(k)); return f.length ? `Acabou ${ART[f[0]]}` : 'O que falta?'; };
  function sugestoes() {
    const s = [[falta()], ['Compra da semana', 'Monta a compra da semana'], ['Subiu o café?', 'Quanto subiu o café?'], ['Churrasco pra 6', 'Monta um churrasco pra 6']], a = $('ap-sug').dataset;
    if (a.s === s[0][0]) return; a.s = s[0][0]; $('ap-sug').innerHTML = s.map(x => `<button type="button">${x[0]}</button>`).join('');
    $('ap-sug').querySelectorAll('button').forEach((b, i) => { b.onclick = () => manda(s[i][1] || s[i][0]); });
  }
  const perto = () => COM_PRECO.filter(k => !Lista.tem(k) && dura(k).falta <= 4).sort((a, b) => dura(a).falta - dura(b).falta || preco(b) - preco(a))[0];
  function dica() {
    const d = $('ap-dica'), k = semDica ? null : perto(); if (d.dataset.k === (k || '')) return; d.dataset.k = k || ''; if (!k) { d.innerHTML = ''; return; }
    d.innerHTML = `<div class="dica">${desenho(k)}<div><b>${nome(k)} deve acabar ${dia(dura(k).falta)}</b><div class="fila"><button type="button" class="bt mini" id="ap-ds">Coloca na lista</button><button type="button" class="fio" id="ap-dn">Agora não</button></div></div></div>`;
    $('ap-ds').onclick = () => poe([k], {}, () => centro(d.querySelector('svg'))); $('ap-dn').onclick = () => { semDica = true; dica(); };
  }

  /* ---------- lista ---------- */
  function lista() {
    const r = $('ap-li'), antes = new Map([...r.querySelectorAll('[data-k]')].map(e => [e.dataset.k, e.offsetTop])), foco = document.activeElement?.id;
    const cor = [...new Set(Lista.l.map(i => area(i.k)))], mais = COM_PRECO.filter(k => !Lista.tem(k));
    r.innerHTML = (cor.length ? cor.map(a => `<h4 data-k="a-${a}">${a}</h4>` + Lista.l.filter(i => area(i.k) === a).map(i => `<div class="it${i.d ? ' foi' : ''}" data-k="${i.k}"><button type="button" class="it-m" id="m-${i.k}" aria-pressed="${!!i.d}"><span class="ck">${CERTO}</span>${desenho(i.k)}<span class="it-n">${esc(nome(i.k))}${i.q > 1 ? ` <em>${i.q}x</em>` : ''}</span><b>${preco(i.k) ? brl(preco(i.k) * i.q) : ''}</b></button><button type="button" class="it-x" id="x-${i.k}" aria-label="Tirar ${esc(nome(i.k))}">${FECHA}</button></div>`).join('')).join('') : `<p class="nada">Me conta na conversa o que acabou, ou toca num produto aqui embaixo.</p>`)
      + (mais.length ? `<h4 data-k="mais">Colocar também</h4><div class="mais">${mais.map(k => `<button type="button" id="p-${k}">${desenho(k)}${nome(k)}</button>`).join('')}</div>` : '');
    r.querySelectorAll('[data-k]').forEach(e => { const y = antes.get(e.dataset.k), dy = y - e.offsetTop; if (y === undefined) { if (antes.size) anima(e, { opacity: [0, 1], transform: ['translateX(-18px)', 'none'] }, { duration: 260 }); } else if (dy) anima(e, { transform: [`translateY(${dy}px)`, 'none'] }, { duration: 260 }); });
    Lista.l.forEach(({ k }) => {
      $('m-' + k).onclick = () => { const i = Lista.marca(k); sac.empurra(0, i.d ? 90 : -60); if (Lista.l.every(i => i.d)) sac.humor('feliz', 1300); };
      $('x-' + k).onclick = () => Lista.tira([k]);
    });
    mais.forEach(k => { $('p-' + k).onclick = () => { poe([k], {}, () => centro($('p-' + k).querySelector('svg'))); }; });
    if (foco && !document.activeElement?.closest?.('#ap-li')) host.querySelector('#' + CSS.escape(foco))?.focus?.({ preventScroll: true });
    fim();
  }
  const fim = () => { const m = Lista.l.filter(i => i.d).length, b = $('ap-fim'); b.disabled = !m; b.textContent = m ? `Terminei, peguei ${m}` : 'Toca no que já pegou'; };
  $('ap-fim').onclick = () => { Lista.tira(Lista.l.filter(i => i.d).map(i => i.k)); vai('nota'); };

  /* ---------- nota ---------- */
  let lido = false; const lz = papel.querySelector('.luz');
  function limpaNota() { lido = false; papel.querySelectorAll('.ok').forEach(e => e.classList.remove('ok')); $('ap-np').textContent = 'Nota de exemplo.'; $('ap-ler').textContent = 'Ler a nota'; $('ap-ler').disabled = false; anima(papel, { transform: ['translateY(-104%) rotate(-2deg)', 'translateY(0) rotate(-2deg)'] }, { duration: 620, easing: GAVETA }); }
  function le() {
    const b = $('ap-ler'); if (lido) return guardaIr(); b.disabled = true; $('ap-np').textContent = 'Lendo...'; sac.humor('pensando');
    const h = papel.offsetHeight; if (!calmo) lz.animate([{ opacity: 1, transform: 'translateY(-54px)' }, { opacity: 1, transform: `translateY(${h - 54}px)` }], { duration: 1200, easing: 'cubic-bezier(.77,0,.175,1)' });
    papel.querySelectorAll('.ln-n').forEach((e, i) => daqui(() => { e.classList.add('ok'); if (e.dataset.k) sac.empurra(0, 60); }, 470 + i * 150));
    daqui(() => { lido = true; b.disabled = false; b.textContent = 'Tá certo, guardar'; $('ap-np').textContent = '3 itens, R$ 61,19. Bateu com o total.'; sac.humor('feliz', 1200); }, 1300);
  }
  const guarda = () => Lista.guarda(NOTA.map(n => [n[0], n[2]]));
  const guardaIr = () => { guarda(); sel = 'cafe'; vai('precos'); };
  $('ap-ler').onclick = le;

  /* ---------- preços ---------- */
  $('ap-esc').innerHTML = COM_PRECO.map(k => `<button type="button" id="e-${k}" aria-label="${nome(k)}">${desenho(k)}</button>`).join('');
  COM_PRECO.forEach(k => { $('e-' + k).onclick = () => { const l = COM_PRECO.indexOf(k) > COM_PRECO.indexOf(sel) ? 1 : -1; sel = k; grafico(); cabeca(l); }; });
  function grafico() {
    const d = subiu(sel), u = dura(sel);
    COM_PRECO.forEach(k => $('e-' + k).setAttribute('aria-pressed', k === sel));
    $('ap-gr').innerHTML = `${desenhaGraf(sel)}
<div class="prox"><b>Acaba ${dia(u.falta)}</b><p>Na sua casa dura uns ${u.cada} dias. Eu aviso antes.</p>${Lista.tem(sel) ? '<p class="ja">Já tá na lista.</p>' : '<button type="button" class="bt" id="ap-pl">Coloca na lista</button>'}</div>`;
    const b = $('ap-pl'); if (b) b.onclick = () => poe([sel], {}, () => centro($('e-' + sel).querySelector('svg')));
    if (d >= 300) sac.humor('brava'); else if (d < 0) sac.humor('feliz', 1200); else sac.humor('parada');
  }

  /* ---------- aviso ---------- */
  let some; const av = $('ap-av'), tiraAviso = () => { av.classList.remove('on'); clearTimeout(some); };
  function avisa(k) {
    av.innerHTML = k ? `<span class="av-i">${desenho(k)}</span><p><b>Sacoly</b>${nome(k)} deve acabar ${dia(dura(k).falta)}. Coloco na lista?</p><button type="button" class="bt mini">Coloca</button>` : '<p><b>Sacoly</b>Tudo que tá acabando já tá na lista.</p>';
    av.classList.add('on'); sac.empurra(260, 0);
    const b = av.querySelector('button'); if (b) b.onclick = () => { poe([k], {}, () => centro(av.querySelector('svg'))); tiraAviso(); };
    clearTimeout(some); some = setTimeout(tiraAviso, 14000);
  }

  /* ---------- a lista mudou, venha de onde vier ---------- */
  Lista.ouvem.push(() => {
    abas.selo('lista', Lista.l.filter(i => !i.d).length); sac.sync(Lista.chaves());
    if (tela === 'lista') { lista(); cabeca(1); } if (tela === 'precos') { grafico(); cabeca(1); } dica(); sugestoes();
  });

  /* ---------- cenas que o site pede ---------- */
  const CENA = {
    nota() { vai('nota'); daqui(() => { if (!lido) le(); }, 900); },
    precos() { sel = 'cafe'; vai('precos'); },
    aviso() { vai('conversa'); semDica = true; dica(); daqui(() => avisa(perto()), 420); }
  };
  sugestoes(); dica(); balao('Me conta o que acabou que eu anoto.'); vai('conversa');
  return { para() { const h = para(); if (h) tiraAviso(); return h; }, cena(n) { para(); tiraAviso(); if (tela === 'nota') limpaNota(); CENA[n](); }, vai, tiraAviso, sac, get tela() { return tela; } };
}
