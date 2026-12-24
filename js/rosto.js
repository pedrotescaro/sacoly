/* O rosto do Sacoly.
   Um olho só, que muda de forma: cheio, é uma alça de sacola preenchida; feliz, ele esvazia e vira a própria alça.
   Cada humor é uma lista de números. Entre dois humores o rosto passa por todos os meios-termos, sem trocar de desenho.

   olho:  largura, altura acima, altura abaixo, base redonda, oco, traço do oco, pálpebra, giro, vira (y), ombro, x, y
   boca:  largura, curva, lábio de cima, lábio de baixo, onda, x, y, língua                                          */
const olhoBase = [18.5, 35, 27, .86, 0, 12, 0, -6, 1, .56, 34, 160];
const muda = (o, m) => o.map((v, i) => m[i] ?? v);
const HUMOR = {
  parada:   { e: olhoBase, b: [9, 5.4, 8, 8, 0, 120, 192, 0], l: 1 },
  feliz:    { e: [21, 25, 13, .86, 1, 12, 0, -4, 1, .56, 35, 161], b: [15, 9, 3, 26, 0, 120, 187, 1], l: 0 },
  quer:     { e: muda(olhoBase, { 0: 20, 1: 40, 2: 27, 10: 37, 11: 153 }), b: [13, 11, -7, 27, 0, 120, 192, 1], l: 1.15 },
  brava:    { e: [18.5, 25, 26, .86, 0, 12, .46, 0, 1, .84, 33, 163], b: [10, 6, -7, -7, 0, 120, 204, 0], l: .55 },
  pensando: { e: muda(olhoBase, { 10: 35, 11: 157 }), d: muda(olhoBase, { 1: 21, 2: 27, 6: -.12, 7: -2, 9: .86, 10: 35, 11: 157 }), b: [9, 5, -1, -1, 3, 131, 197, 0], l: .8 },
  tonta:    { e: [20, 30, 27, 1, 0, 12, 0, 6, 1, .56, 36, 160], d: [15, 21, 18, 1, 0, 12, 0, -8, 1, .56, 35, 163], b: [16, 6, 0, 0, 15, 120, 204, 0], l: 1 },
  sono:     { e: [20, 17, 9, .86, 1, 10, 0, 4, -1, .56, 35, 170], b: [5, 3, 4, 4, 0, 120, 197, 0], l: 0 }
};
/* tudo numa lista só, para interpolar de uma vez: olho esquerdo, olho direito, boca, luz */
const POSE = Object.fromEntries(Object.entries(HUMOR).map(([h, p]) => [h, [...p.e, ...(p.d || p.e), ...p.b, p.l]]));

function formaOlho(p, i, dir) {
  const [w, h, b, r, vao, g, lid, rot, sy, ta, x, y] = p.slice(i, i + 12), oco = prende(vao, 0, 1), R = w * r, m = (a, c) => a + (c - a) * oco, k = w * ta;
  const cx = 120 - x * dir, a = rot * dir * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const P = (X, Y) => { Y = (Y + lid * X * dir * prende((b - Y) / (h + b), 0, 1)) * sy; return (cx + X * c - Y * s).toFixed(2) + ' ' + (y + X * s + Y * c).toFixed(2); };
  const yc = m(b - R, b), y1 = m(b - R * .45, b + g * .66), x2 = m(w - R * .55, w - g), y2 = m(b, b + g * .66), xe = m(w - R, w - g), xi = m((w - R) * .33, w - g), yi = m(b, -h + g * .2), ya = -h + w * (1 - ta) * 1.02;
  return `M${P(-w, yc)}C${P(-w, ya)} ${P(-k, -h)} ${P(0, -h)}C${P(k, -h)} ${P(w, ya)} ${P(w, yc)}C${P(w, y1)} ${P(x2, y2)} ${P(xe, b)}C${P(xi, yi)} ${P(-xi, yi)} ${P(-xe, b)}C${P(-x2, y2)} ${P(-w, y1)} ${P(-w, yc)}Z`;
}
function formaBoca(p) {
  const [w, c, a, f, s, x, y] = p.slice(24), q = (X, Y) => (x + X).toFixed(2) + ' ' + (y + Y).toFixed(2);
  return `M${q(-w, 0)}C${q(-c, a - s)} ${q(c, a + s)} ${q(w, 0)}C${q(c, f + s)} ${q(-c, f - s)} ${q(-w, 0)}Z`;
}
/* a luz fica no mesmo canto dos dois olhos, como numa janela de verdade */
const luzDe = (p, i, dir) => { const w = p[i], h = p[i + 1], l = Math.max(0, p[32]); return { cx: 120 - p[i + 10] * dir + w * .3, cy: p[i + 11] - h * .47, rx: w * .27 * l, ry: w * .4 * l }; };
const linguaDe = p => ({ cx: p[29], cy: p[30] + p[27] * .86, rx: Math.max(0, p[24] * .8 * p[31]), ry: Math.max(0, p[27] * .3 * p[31]) });

let nRosto = 0;
/* devolve o desenho pronto e, quando for para mexer, o SVG acha as peças pelas classes */
function rostoSVG(p) {
  const id = 'boca' + nRosto++, at = o => Object.entries(o).map(([k, v]) => `${k}="${v.toFixed(2)}"`).join(' ');
  const olho = (i, d) => `<g class="olho"><path class="nanq" d="${formaOlho(p, i, d)}"/><ellipse class="brilho" ${at(luzDe(p, i, d))}/></g>`;
  return `<g class="rosto"><g class="olhar">${olho(0, 1)}${olho(12, -1)}</g><g class="fala-b"><clipPath id="${id}"><path class="boca-c" d="${formaBoca(p)}"/></clipPath><path class="boca" d="${formaBoca(p)}"/><g clip-path="url(#${id})"><ellipse class="lingua" ${at(linguaDe(p))}/></g></g></g>`;
}
function pintaRosto(svg) {
  const nq = svg.querySelectorAll('.nanq'), lz = svg.querySelectorAll('.brilho'), bo = svg.querySelectorAll('.boca,.boca-c'), li = svg.querySelector('.lingua');
  const por = (e, o) => { for (const k in o) e.setAttribute(k, o[k].toFixed(2)); };
  return p => {
    [[0, 1], [12, -1]].forEach(([i, d], n) => { nq[n].setAttribute('d', formaOlho(p, i, d)); por(lz[n], luzDe(p, i, d)); });
    const b = formaBoca(p); bo.forEach(e => e.setAttribute('d', b)); por(li, linguaDe(p));
  };
}
/* a mesma cara, parada, para os botões */
const carinha = h => `<svg class="cara" viewBox="14 22 212 232" data-h="${h}" aria-hidden="true"><path class="alca" d="M76 98C64 22 160 22 152 98"/><path class="pele" d="M44 106Q43 95 55 95H185Q197 95 196 106C202 140 212 172 214 204 216 232 198 245 172 245H68C42 245 24 232 26 204 28 172 38 140 44 106Z"/>${rostoSVG(POSE[h])}</svg>`;
