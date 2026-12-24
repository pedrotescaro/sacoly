/* Catálogo, lista e entendimento de frases do Sacoly.
   Preços em centavos. h = compras anteriores: [dias atrás, preço]. Tudo aqui é exemplo. */

const brl = c => 'R$\u00a0' + (c / 100).toFixed(2).replace('.', ',');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
/* tira acento sem mudar o tamanho do texto, para os índices continuarem valendo */
const liso = s => [...s.toLowerCase()].map(c => c.normalize('NFD')[0]).join('');

/* ---------- desenhos, sempre em 64 x 64, luz vindo da esquerda ---------- */
const moldes = {
  pacote: (a, b, c) => `<path d="M12 10q20 6 40 0l3 46q-23 8-46 0z" fill="${a}"/><path d="M45 11l7-1 3 46-9 3z" fill="${b}"/><path d="M12 10 16 4h32l4 6q-20 6-40 0z" fill="${b}"/><path d="M11 25q21 5 42 0l1 18q-22 6-44 0z" fill="${c}"/>`,
  garrafa: (a, b, c) => `<path d="M26 3h12v8H26z" fill="${c}"/><path d="M27 11h10c0 9 8 10 8 19v26a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V30c0-9 8-10 8-19z" fill="${a}"/><path d="M37 11c0 9 8 10 8 19v26a5 5 0 0 1-5 5h-4V28c0-7-3-9-3-17z" fill="${b}"/><path d="M19 34h26v14H19z" fill="#fff"/><path d="M25 41h14" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  frasco: (a, b, c) => `<path d="M25 4h14v11H25z" fill="${c}"/><path d="M16 24c0-6 4-9 9-9h14c5 0 9 3 9 9v31a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z" fill="${a}"/><path d="M38 15h1c5 0 9 3 9 9v31a6 6 0 0 1-6 6h-4z" fill="${b}"/><path d="M22 30h20v18H22z" rx="4" fill="#fff"/><circle cx="32" cy="39" r="5" fill="${c}"/>`,
  fruta: (a, b) => `<circle cx="32" cy="36" r="23" fill="${a}"/><path d="M53 27A23 23 0 1 1 13 49c15 8 38 1 40-22z" fill="${b}"/><ellipse cx="23" cy="27" rx="6" ry="4" fill="#fff" opacity=".45" transform="rotate(-30 23 27)"/><path d="M32 15q0-7 5-11" fill="none" stroke="#6b4423" stroke-width="4" stroke-linecap="round"/><path d="M35 12q9-9 17-3-6 9-17 3z" fill="#4ba84a"/>`,
  bandeja: (a, b) => `<path d="M11 31c1-13 13-19 23-14 10-4 20 3 19 14z" fill="${a}"/><path d="M36 18c9-3 18 4 17 13H38c4-4 3-9-2-13z" fill="${b}"/><path d="M19 27q5-6 11-5" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".7"/><path d="M4 30h56l-6 23a4 4 0 0 1-4 3H14a4 4 0 0 1-4-3z" fill="#fff"/><path d="M46 30h14l-6 23a4 4 0 0 1-4 3h-9z" fill="#dbe3f0"/>`
};

const ARTE = {
  carta: '<rect x="6" y="14" width="52" height="37" rx="5" fill="var(--pop)"/><path d="M52 14h1a5 5 0 0 1 5 5v27a5 5 0 0 1-5 5H20c18-4 31-17 32-37z" fill="var(--pop2)"/><path d="M7 17l22 18q3 2.500 6 0l22-18" fill="none" stroke="var(--ink)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
  cafe: '<path d="M14 14h36l4 44a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4z" fill="#7a4526"/><path d="M14 14 18 4h28l4 10z" fill="#57301a"/><path d="M42 14h8l4 44a4 4 0 0 1-4 4h-6z" fill="#63371e"/><circle cx="31" cy="38" r="12" fill="#ffe3b8"/><path d="M31 29c-7 4-7 14 0 18 7-4 7-14 0-18zm0 0c4 6-4 12 0 18" fill="#7a4526" stroke="#ffe3b8" stroke-width="1.600"/>',
  leite: '<path d="M14 24 22 10h20l8 14v34a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4z" fill="#f7faff"/><path d="M42 10l8 14v34a4 4 0 0 1-4 4h-5V24z" fill="#cddcf2"/><path d="M22 3h20v8H22z" fill="#1fb7c9"/><path d="M14 38q9-7 18 0t18 0v14H14z" fill="#1fb7c9"/><path d="M41 41q5 0 9-3v14h-9z" fill="#1597a8"/>',
  ovos: '<ellipse cx="20" cy="30" rx="11" ry="15" fill="#f3c9a0"/><ellipse cx="44" cy="30" rx="11" ry="15" fill="#e9b484"/><ellipse cx="32" cy="27" rx="12" ry="17" fill="#ffdfc0"/><ellipse cx="28" cy="20" rx="3" ry="5" fill="#fff" opacity=".6"/><path d="M5 34q7 7 13.500 0 7 7 13.500 0 7 7 13.500 0 7 7 13.500 0l-4 22a5 5 0 0 1-5 4H14a5 5 0 0 1-5-4z" fill="#8f9bb3"/><path d="M9 50h46" stroke="#76829b" stroke-width="3"/>',
  arroz: moldes.pacote('#fff', '#dde2ec', '#ef5148') + '<path d="M24 33l6-3M32 38l6-3M36 31l5 2M23 39l5 1" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>',
  feijao: moldes.pacote('#8d3c2b', '#6d2b1e', '#ffd34d') + '<g fill="#8d3c2b"><ellipse cx="25" cy="33" rx="5" ry="3.300" transform="rotate(-24 25 33)"/><ellipse cx="37" cy="35" rx="5" ry="3.300" transform="rotate(18 37 35)"/><ellipse cx="29" cy="40" rx="4.600" ry="3" transform="rotate(8 29 40)"/></g>',
  banana: '<path d="M20 6c-6 24 6 46 34 48 4 0 5-4 2-6C38 42 30 28 29 7z" fill="#e8a90c"/><path d="M14 8C2 32 14 58 42 60c5 0 6-4 3-6C28 48 20 32 24 9z" fill="#ffd23e"/><path d="M13 9 16 2h12l2 7q-9 5-17 0z" fill="#7b5a1a"/>',
  detergente: '<path d="M27 3h10v10H27z" fill="#fff"/><path d="M23 3h14v5H23z" fill="#ff6f91"/><path d="M26 13h12c0 7 10 8 10 18v27a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V31c0-10 10-11 10-18z" fill="#38c793"/><path d="M42 20c4 3 6 6 6 11v27a4 4 0 0 1-4 4h-5V31z" fill="#25a578"/><path d="M16 36h32v16H16z" fill="#fff"/><circle cx="27" cy="44" r="4" fill="#38c793"/><circle cx="37" cy="43" r="3" fill="#ff6f91"/>',
  pao: '<path d="M5 41C3 27 19 16 34 13s27 5 26 18-14 22-31 24S7 53 5 41z" fill="#e79c45"/><path d="M5 41c7 7 21 7 34 2s20-7 21-12c1 13-14 22-31 24S7 53 5 41z" fill="#c67a2b"/><path d="M17 27q8 2 9 10M30 21q8 3 9 11M43 18q7 4 7 10" fill="none" stroke="#ffdda8" stroke-width="4.500" stroke-linecap="round"/>',
  tomate: '<circle cx="32" cy="38" r="22" fill="#f2492f"/><path d="M53 30A22 22 0 1 1 13 49c14 8 38 2 40-19z" fill="#cf3120"/><ellipse cx="21" cy="32" rx="5" ry="3.500" fill="#fff" opacity=".5" transform="rotate(-35 21 32)"/><path d="M30 20 17 15l8 8-7 8 12-4 5 8 3-9 12 1-9-7 5-8-11 5V6h-5z" fill="#3b9a45"/>',
  queijo: '<path d="M5 33 42 13q16 5 17 20z" fill="#ffe07a"/><path d="M5 33h54v20a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z" fill="#ffc636"/><path d="M46 33h13v20a3 3 0 0 1-3 3H46z" fill="#efac1c"/><g fill="#e09a12"><ellipse cx="17" cy="44" rx="6" ry="5"/><ellipse cx="35" cy="48" rx="4.500" ry="4"/><circle cx="33" cy="38" r="3"/><ellipse cx="41" cy="25" rx="5" ry="3" fill="#f2c74a"/></g>',
  papel: '<path d="M11 19v31c0 6 9 11 21 11s21-5 21-11V19z" fill="#fff"/><path d="M38 60c9-1 15-5 15-10V19H38z" fill="#d6dff0"/><ellipse cx="32" cy="18" rx="21" ry="10" fill="#eef3fc"/><ellipse cx="32" cy="18" rx="8" ry="4" fill="#a9794c"/><path d="M17 36q5 2 9 2M17 47q5 2 9 2M31 39h3M31 50h3" stroke="#c4d0e6" stroke-width="2.500" stroke-linecap="round"/>',
  oleo: '<path d="M25 3h14v9H25z" fill="#e5482f"/><path d="M26 12h12c0 8 9 9 9 19v25a5 5 0 0 1-5 5H22a5 5 0 0 1-5-5V31c0-10 9-11 9-19z" fill="#ffc83d"/><path d="M38 12c0 8 9 9 9 19v25a5 5 0 0 1-5 5h-5V29c0-7-4-9-4-17z" fill="#eda61c"/><path d="M17 34h30v16H17z" fill="#fff8e2"/><path d="M32 36c4 5 5 7 5 9a5 5 0 0 1-10 0c0-2 1-4 5-9z" fill="#5fae3f"/>',
  cenoura: '<path d="M37 24C46 6 56 4 61 8c-1 6-10 14-20 20z" fill="#4ba84a"/><path d="M33 22C31 8 38 1 45 2c4 7-1 17-6 24z" fill="#5fc05a"/><path d="M26 22c8-7 20 0 19 10C40 46 20 58 5 60 6 46 14 32 26 22z" fill="#ff8b2e"/><path d="M45 32C40 46 20 58 5 60c12-7 26-17 32-33 5 0 8 2 8 5z" fill="#e46d14"/><path d="M22 34l6 5M15 44l5 4M31 28l4 4" stroke="#e46d14" stroke-width="3" stroke-linecap="round"/>',
  sabao: '<path d="M10 14h34v46H10z" fill="#8a4be8"/><path d="M44 14l10-5v46l-10 5z" fill="#6a2fc4"/><path d="M10 14l10-5h34l-10 5z" fill="#a878f2"/><circle cx="27" cy="35" r="12" fill="#fff"/><circle cx="23" cy="37" r="4" fill="#8fe0f0"/><circle cx="31" cy="33" r="5.500" fill="#c9f1f8"/><path d="M16 53h22" stroke="#ffd23e" stroke-width="4" stroke-linecap="round"/>',
  maca: moldes.fruta('#e8413d', '#c22a30'),
  laranja: moldes.fruta('#ff9a26', '#e57a0c'),
  limao: moldes.fruta('#8fce3a', '#6baa22'),
  cebola: moldes.fruta('#c56a9a', '#9c4577'),
  batata: '<path d="M8 38c-2-14 12-24 26-23 16 0 24 10 22 23S42 57 28 56 9 49 8 38z" fill="#dba963"/><path d="M8 38c9 8 32 9 48-2 1 13-13 21-28 20S9 49 8 38z" fill="#bd8841"/><path d="M22 30h.1M36 26h.1M44 36h.1M28 42h.1" stroke="#8f6227" stroke-width="4" stroke-linecap="round"/>',
  alface: '<path d="M32 60C14 58 4 44 8 30c-2-10 8-17 15-14 4-9 16-9 19 0 9-2 17 6 14 15 4 14-6 27-24 29z" fill="#6cc24a"/><path d="M32 60c18-2 28-15 24-29-2 9-9 9-12 3 0 12-6 18-12 26z" fill="#4ea233"/><path d="M32 58V30M32 44l-9-9M32 40l8-8" fill="none" stroke="#d6f2b8" stroke-width="3.500" stroke-linecap="round"/>',
  carne: moldes.bandeja('#e5534b', '#bf3a37'),
  frango: moldes.bandeja('#f7c08f', '#e3a06a'),
  peixe: moldes.bandeja('#ff9d7a', '#e97d58'),
  macarrao: moldes.pacote('#ffd257', '#eab02c', '#2f63d8') + '<path d="M20 31q12 4 24 0M20 37q12 4 24 0" fill="none" stroke="#ffd257" stroke-width="3" stroke-linecap="round"/>',
  acucar: moldes.pacote('#fff', '#dde2ec', '#ff8fb0') + '<path d="M26 32h9v8h-9z" fill="#fff"/>',
  sal: moldes.pacote('#eaf2ff', '#c9d8f0', '#1fb7c9'),
  refri: moldes.garrafa('#7a3320', '#5b2214', '#e5332a'),
  suco: moldes.garrafa('#ff9c33', '#e87f14', '#3fa046'),
  cerveja: moldes.garrafa('#a45a1c', '#7f420f', '#ffc53a'),
  agua: moldes.garrafa('#a9dcf7', '#7fc3e8', '#2f63d8'),
  linguica: '<path d="M4 34h56l-6 20a4 4 0 0 1-4 3H14a4 4 0 0 1-4-3z" fill="#fff"/><path d="M45 34h15l-6 20a4 4 0 0 1-4 3h-9z" fill="#dbe3f0"/><path d="M12 33c-1-13 9-22 20-22s21 9 20 22" fill="none" stroke="#a83226" stroke-width="13" stroke-linecap="round"/><path d="M12 31c0-11 9-19 20-19 4 0 8 1 11 3" fill="none" stroke="#d8523d" stroke-width="8" stroke-linecap="round"/><path d="M17 25q3-6 8-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
  carvao: '<path d="M12 12h40l3 45q-23 8-46 0z" fill="#39415c"/><path d="M44 12h8l3 45-9 3z" fill="#262c42"/><path d="M12 12 16 5h32l4 7q-20 5-40 0z" fill="#262c42"/><path d="M32 21c10 9 13 14 13 20a13 13 0 0 1-26 0c0-5 3-9 7-12 0 3 1 5 3 6 0-6 1-10 3-14z" fill="#ff8b2e"/><path d="M32 35c5 4 7 7 7 10a7 7 0 0 1-14 0c0-3 2-6 7-10z" fill="#ffd257"/>',
  farinha: moldes.pacote('#fff4dc', '#ecd9ae', '#c98a3c') + '<path d="M32 28v13M32 33q-6 0-6-5 6 0 6 5zM32 33q6 0 6-5-6 0-6 5zM32 40q-6 0-6-5 6 0 6 5zM32 40q6 0 6-5-6 0-6 5z" fill="#fff4dc" stroke="#fff4dc" stroke-width="1.600" stroke-linejoin="round"/>',
  chocolate: '<path d="M14 6h36v30H14z" fill="#6b3a22"/><path d="M14 6h36v30H14z" fill="none"/><path d="M26 6v26M38 6v26M14 18h36" stroke="#4c2715" stroke-width="3.500"/><path d="M17 9h5M29 9h5" stroke="#96593a" stroke-width="3" stroke-linecap="round"/><path d="M11 28l6 4 6-4 6 4 6-4 6 4 6-4 6 4v26a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4z" fill="#e8413d"/><path d="M44 30l3-2 6 4v26a4 4 0 0 1-4 4h-5z" fill="#c22a30"/><path d="M19 46h20" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
  xampu: moldes.frasco('#ff8fb0', '#e86d92', '#5a2ea6'),
  amaciante: moldes.frasco('#7bb7ff', '#5695e6', '#ffffff'),
  sabonete: '<path d="M8 26q24-8 48 0l3 22q-27 9-54 0z" fill="#ffc3d4"/><path d="M8 26q24-8 48 0-24 8-48 0z" fill="#ffdfe8"/><path d="M5 48q27 9 54 0l-1-7q-26 8-52 0z" fill="#ee98b2"/><circle cx="48" cy="14" r="6" fill="#dff3fb"/><circle cx="38" cy="9" r="3.500" fill="#dff3fb"/>'
};
/* produto que ele não conhece: embrulho de papel com a inicial */
const EXTRA = { 'x-racao': 'Ração', 'x-vela': 'Vela', 'x-granola': 'Granola', 'x-pilha': 'Pilha', 'x-fralda': 'Fralda', 'x-bolo': 'Bolo', 'x-sonho': 'Sonho', 'x-rosca': 'Rosca' };
const arteDe = k => ARTE[k] || (k.startsWith('x-')
  ? `<path d="M13 12h38l4 46a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z" fill="#d6a56c"/><path d="M44 12h7l4 46a4 4 0 0 1-4 4h-5z" fill="#b98548"/><path d="M13 12l4 5 5-5 5 5 5-5 5 5 5-5 5 5 4-5V6H13z" fill="#e6bd8a"/><circle cx="31" cy="38" r="13" fill="#fff"/><text x="31" y="44.500" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="800" font-size="18" fill="#7a4d1c">${esc((Lista.x[k] || EXTRA[k] || '?')[0].toUpperCase())}</text>`
  : ARTE.maca);
const desenho = (k, x = '') => `<svg viewBox="0 0 64 64" aria-hidden="true" ${x}>${arteDe(k)}</svg>`;

/* n nome, re como as pessoas falam (texto já sem acento), ar corredor, diz o que o Sacoly solta quando entra */
const CAT = {
  cafe: { n: 'Café', re: /\bcafes?\b/, ar: 'Mercearia', h: [[41, 2490], [26, 2590], [11, 2690]], diz: 'Café! Agora sim eu acordei.' },
  banana: { n: 'Banana', re: /\bbananas?\b/, ar: 'Hortifruti', h: [[17, 649], [10, 699], [3, 699]], diz: 'Banana vai por cima, hein.' },
  leite: { n: 'Leite', re: /(?<!creme de |doce de )\bleites?\b(?! condensado| em po| de coco)/, ar: 'Geladeira', h: [[20, 519], [13, 529], [6, 549]], diz: 'Leite. Um clássico.' },
  pao: { n: 'Pão', re: /\bpa(?:o|es|ozinho)\b(?! de queijo| de forma)/, ar: 'Padaria', h: [[5, 890], [3, 890], [1, 920]], diz: 'Hmm, tá quentinho.' },
  ovos: { n: 'Ovos', re: /\bovos?\b/, ar: 'Geladeira', h: [[40, 1390], [26, 1450], [12, 1490]], diz: 'Devagar com os ovos!' },
  tomate: { n: 'Tomate', re: /\btomates?\b/, ar: 'Hortifruti', h: [[23, 799], [14, 949], [5, 899]], diz: 'Tomate caiu de preço. Aproveita.' },
  arroz: { n: 'Arroz', re: /\barroz\b/, ar: 'Mercearia', h: [[87, 2590], [57, 2650], [27, 2690]], diz: 'Ufa. Esse pesa.' },
  papel: { n: 'Papel higiênico', re: /\bpape(?:l|is)\b(?! toalha| aluminio| manteiga| filme)(?: higienicos?)?/, ar: 'Limpeza', h: [[75, 2190], [47, 2290], [19, 2390]], diz: 'Esse não pode faltar nunca.' },
  queijo: { n: 'Queijo', re: /(?<!pao de )\bqueijos?\b/, ar: 'Geladeira', h: [[33, 1890], [20, 1990], [7, 1990]], diz: 'Queijo? Já gostei da lista.' },
  detergente: { n: 'Detergente', re: /\bdeterg(?:ente)?s?\b/, ar: 'Limpeza', h: [[100, 249], [65, 259], [30, 259]], diz: 'A louça agradece.' },
  cenoura: { n: 'Cenoura', re: /\bcenouras?\b/, ar: 'Hortifruti', h: [[30, 499], [18, 549], [6, 529]], diz: 'Cenoura. Bolo ou salada?' },
  oleo: { n: 'Óleo', re: /\boleos?\b/, ar: 'Mercearia', h: [[82, 799], [54, 829], [26, 849]], diz: 'Tampa bem fechada, por favor.' },
  feijao: { n: 'Feijão', re: /\bfeij(?:ao|oes)\b/, ar: 'Mercearia', h: [[52, 849], [31, 899], [10, 899]], diz: 'Feijão na pressão.' },
  sabao: { n: 'Sabão em pó', re: /\bsabao(?: em po)?\b/, ar: 'Limpeza' },
  maca: { n: 'Maçã', re: /\bmacas?\b/, ar: 'Hortifruti' }, laranja: { n: 'Laranja', re: /\blaranjas?\b/, ar: 'Hortifruti' },
  limao: { n: 'Limão', re: /\blim(?:ao|oes)\b/, ar: 'Hortifruti' }, cebola: { n: 'Cebola', re: /\bcebolas?\b/, ar: 'Hortifruti' },
  batata: { n: 'Batata', re: /\bbatatas?\b/, ar: 'Hortifruti' }, alface: { n: 'Alface', re: /\balfaces?\b/, ar: 'Hortifruti' },
  carne: { n: 'Carne', re: /\bcarnes?\b/, ar: 'Açougue' }, frango: { n: 'Frango', re: /\bfrangos?\b/, ar: 'Açougue' },
  peixe: { n: 'Peixe', re: /\bpeixes?\b/, ar: 'Açougue' }, macarrao: { n: 'Macarrão', re: /\bmacarr(?:ao|oes)\b|\bespaguete\b/, ar: 'Mercearia' },
  acucar: { n: 'Açúcar', re: /\bacucar\b/, ar: 'Mercearia' }, sal: { n: 'Sal', re: /\bsal\b/, ar: 'Mercearia' },
  refri: { n: 'Refrigerante', re: /\brefri(?:gerante)?s?\b/, ar: 'Bebidas' }, suco: { n: 'Suco', re: /\bsucos?\b/, ar: 'Bebidas' },
  cerveja: { n: 'Cerveja', re: /\bcervejas?\b/, ar: 'Bebidas' }, agua: { n: 'Água', re: /\baguas?\b(?! sanitaria)/, ar: 'Bebidas' },
  xampu: { n: 'Xampu', re: /\b(?:xampu|shampoo)s?\b/, ar: 'Higiene' }, amaciante: { n: 'Amaciante', re: /\bamaciantes?\b/, ar: 'Limpeza' },
  sabonete: { n: 'Sabonete', re: /\bsabonetes?\b/, ar: 'Higiene' },
  linguica: { n: 'Linguiça', re: /\blinguicas?\b/, ar: 'Açougue' }, carvao: { n: 'Carvão', re: /\bcarvao\b/, ar: 'Mercearia' },
  farinha: { n: 'Farinha de trigo', re: /\bfarinhas?\b(?! de rosca| de mandioca| lactea)(?: de trigo)?/, ar: 'Mercearia' }, chocolate: { n: 'Chocolate', re: /\bchocolates?\b/, ar: 'Mercearia' }
};
const PRATELEIRA = ['cafe', 'banana', 'leite', 'pao', 'ovos', 'tomate', 'arroz', 'queijo', 'cenoura', 'papel', 'oleo', 'detergente'];
const COM_PRECO = Object.keys(CAT).filter(k => CAT[k].h);

/* ---------- a lista, uma só para o site e para o app ---------- */
const Lista = {
  /* ex = item de demonstração: aparece, mas não é salvo. demo = preços de demonstração, idem */
  l: [], x: {}, f: 'mirtilo', novas: {}, demo: {}, ob: 0, ouvem: [],
  chave: 'sacoly-1',
  abre() {
    try {
      const d = JSON.parse(localStorage.getItem(this.chave));
      if (d && Array.isArray(d.l)) {
        this.x = d.x || {}; this.f = d.f || 'mirtilo'; this.novas = Object.fromEntries(Object.entries(d.novas || {}).map(([k, n]) => [k, Array.isArray(n) ? n : [n, Date.now()]])); this.ob = d.ob || 0;
        this.l = d.l.filter(i => CAT[i.k] || this.x[i.k]);
      }
    } catch { /* sem armazenamento: segue só na memória */ }
  },
  avisa(o = {}) {
    try { localStorage.setItem(this.chave, JSON.stringify({ l: this.l.filter(i => !i.ex), x: Object.fromEntries(this.l.filter(i => this.x[i.k]).map(i => [i.k, this.x[i.k]])), f: this.f, novas: this.novas, ob: this.ob })); } catch { /* idem */ }
    this.ouvem.forEach(f => f(o));
  },
  tem(k) { return this.l.some(i => i.k === k); },
  meu(k) { return this.l.some(i => i.k === k && !i.ex && !i.d); }, /* pedido pela pessoa e ainda por comprar: exemplo e riscado não contam */
  quantos(k) { return this.l.find(i => i.k === k)?.q || 0; },
  guarda(ps) { ps.forEach(([k, v]) => { this.novas[k] = [v, Date.now()]; }); this.tira(ps.map(p => p[0])); }, /* leu a nota: preço de hoje, e o que foi comprado sai da lista */
  chaves() { return this.l.map(i => i.k); },
  poe(ks, qs = {}, ex = 0) {
    const n = ks.filter(k => !this.tem(k));
    n.forEach(k => { if (!CAT[k] && EXTRA[k]) this.x[k] ??= EXTRA[k]; }); /* nome de produto embrulhado também é salvo */
    n.forEach(k => this.l.push({ k, q: qs[k] || 1, d: 0, ex }));
    if (!ex) this.l.forEach(i => { if (ks.includes(i.k)) i.ex = i.d = 0; }); /* pediu de novo: volta a valer, mesmo riscado */
    ks.filter(k => !n.includes(k) && qs[k]).forEach(k => { this.l.find(i => i.k === k).q = qs[k]; });
    this.avisa(); return n;
  },
  tira(ks) { this.l = this.l.filter(i => !ks.includes(i.k)); this.avisa(); },
  marca(k) { const i = this.l.find(i => i.k === k); if (i) { i.d = i.d ? 0 : 1; i.ex = 0; } this.avisa({ marca: k }); return i; },
  total() { return this.l.reduce((s, i) => s + (preco(i.k) || 0) * i.q, 0); }
};
const nome = k => CAT[k]?.n || Lista.x[k] || EXTRA[k] || 'Produto';
const baixo = k => nome(k).toLowerCase();
/* preço de nota envelhece: guardado há 3 dias, aparece como "há 3 dias", e as compras de antes recuam junto */
const hist = k => {
  const h = CAT[k]?.h, d = Lista.demo[k], n = Lista.novas[k]; if (!h) return h; if (d) return [...h, [0, d]]; if (!n) return h;
  const [v, t] = Array.isArray(n) ? n : [n, Date.now()], ha = Math.max(0, Math.floor((Date.now() - t) / 864e5)); return [...h.map(([q, p]) => [q + ha, p]), [ha, v]];
};
const preco = k => hist(k)?.at(-1)[1];
const area = k => CAT[k]?.ar || 'Outros';
/* mediana dos intervalos entre compras = quanto dura; falta = quantos dias ainda tem */
const dura = k => {
  const d = hist(k).map(x => x[0]), g = d.slice(1).map((x, i) => d[i] - x).sort((a, b) => a - b), m = g.length >> 1;
  const e = g.length % 2 ? g[m] : Math.round((g[m - 1] + g[m]) / 2);
  return { cada: e, falta: Math.max(0, e - d.at(-1)) };
};
const dia = n => {
  if (n < 1) return 'hoje'; if (n === 1) return 'amanhã';
  const d = new Date(Date.now() + n * 864e5);
  if (n > 6) return 'dia ' + d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  const s = d.toLocaleDateString('pt-BR', { weekday: 'long' }).replace('-feira', '');
  return (/s[áa]bado|domingo/.test(s) ? 'no ' : 'na ') + s;
};
const junta = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a.at(-1);

/* ---------- entende a frase e responde. Não mexe na lista: quem chama decide ---------- */
const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, doze: 12, quinze: 15, vinte: 20, trinta: 30 };
const VERBO = /\b(?:acab(?:ou|aram|ando|ei)|falt(?:a|ou|am|ando)|coloc(?:a|ar|que)|bot(?:a|ar)|poe|adicion(?:a|ar|e)|anot(?:a|ar|e)|compr(?:a|ar|e)|precis(?:o|a|amos)|quero|to sem|estou sem|sem)\b/g;
const SOBRA = /\b(?:oi+|ola|opa|bom dia|boa tarde|boa noite|obrigad[oa]|valeu|sacoly|o|a|os|as|um|uma|uns|umas|de|do|da|dos|das|no|na|meu|minha|meus|minhas|tambem|ai|la|ja|em casa|aqui|hoje|agora|por favor|pfv|pf|pra mim|para mim|lista|sacola|que|eu|mais|pacotes?|caixas?|garrafas?|litros?|quilos?|kg|duzias?|unidades?|latas?|\d+|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez)\b/g;

function entende(txt) {
  const cru = txt.trim().toLowerCase(), s = liso(cru), ks = [], qs = {};
  const acha = (t) => Object.keys(CAT).map(k => [k, t.match(CAT[k].re)]).filter(x => x[1]).sort((a, b) => a[1].index - b[1].index);
  acha(s).forEach(([k, m]) => {
    ks.push(k);
    const q = s.slice(0, m.index).match(/(\d+|um|uma|dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|doze|quinze|vinte|trinta) (?:(?:pacote|caixa|garrafa|litro|quilo|kg|unidade|lata|rolo|duzia|saco)s? (?:de )?)?$/);
    if (q) qs[k] = Math.min(99, (NUM[q[1]] || +q[1] || 1) + (/\bmais $/.test(s.slice(0, q.index)) ? Lista.quantos(k) : 0)); /* "mais 2 leites" soma com o que já tinha */
  });
  const r = (tipo, diz, o = {}) => ({ tipo, diz, ks: [], qs, ...o });
  const nomes = junta(ks.map(baixo));
  const precos = ks.filter(preco), sem = ks.filter(k => !preco(k));

  if (/\b(?:limpa|esvazia|apaga|zera)\w*\b|\b(?:tira|remove|cancela)\w* tudo\b/.test(s) && !ks.length) return r('tira', Lista.l.length ? 'Pronto, esvaziei tudo.' : 'Já tô vazio.', { ks: Lista.chaves() });
  if (/quanto|\bprecos?\b|\bcusta|\bcaro/.test(s) && ks.length)
    return r('diz', [...precos.map(k => { const u = hist(k).at(-1); return `${nome(k)}: ${brl(u[1])}, ${u[0] ? `há ${u[0]} ${u[0] > 1 ? 'dias' : 'dia'}` : 'hoje'}.`; }), sem.length ? `Ainda não vi o preço de ${junta(sem.map(baixo))}.` : ''].join(' ').trim());
  if (/quando|\bdura/.test(s) && ks.length)
    return r('diz', [...precos.map(k => `${nome(k)} deve acabar ${dia(dura(k).falta)}.`), sem.length ? `De ${junta(sem.map(baixo))} eu ainda não sei. Preciso de umas compras.` : ''].join(' ').trim());
  if (/\b(?:tira|tirar|remove|remover|cancela|nao precisa|nao quero|ja tem|ainda tem|achei|comprei|ja comprei)\b/.test(s) && ks.length) {
    const t = ks.filter(k => Lista.tem(k));
    return t.length ? r('tira', `Beleza, sem ${junta(t.map(baixo))}.`, { ks: t }) : r('diz', `${nome(ks[0])} nem tava na lista.`);
  }
  const verbo = s.match(VERBO);
  if (!ks.length) {
    if (/o que (?:falta|tem|ta)|\blista\b|ver a sacola|o que eu preciso/.test(s)) return r('diz', Lista.l.length ? `Por enquanto: ${junta(Lista.l.map(i => baixo(i.k)))}.` : 'Nada por enquanto. Milagre.');
    if (/quem (?:e|eh) (?:voce|vc)|seu nome|o que (?:voce|vc) faz/.test(s)) return r('diz', 'Sou o Sacoly, a sacola que lembra do mercado por você.');
    if (/\b(?:obrigad[oa]|valeu|brigad[oa]|tmj)\b/.test(s)) return r('diz', 'Tamo junto. Se acabar mais alguma coisa, grita.');
    if (/^(?:oi+|ola|opa|eai|e ai|bom dia|boa tarde|boa noite|salve)\b/.test(s)) return r('diz', 'Oi! Acabou alguma coisa aí?');
    if (/^(?:sim|nao|ok(?:ay)?|legal|beleza|blz|k{2,}|(?:ha|he|rs)+s*|tchau|ate mais|tudo bem|hm+|nada|teste|aham|show|top|para|ta bom)$/.test(s.replace(/[!.\s]+$/, ''))) return r('diz', 'Beleza. Acabando alguma coisa, é só falar.');
    if (/\?|^(?:como|por ?que|quem|onde|qual|quais|o que|quantos?|quantas?|voce|vc)\b/.test(s)) return r('diz', 'Essa eu não sei. Eu entendo de lista, preço e do que tá acabando.', { naosei: 1 });
  }
  /* o que sobrou da frase e ele não conhece vira item também */
  if (!ks.length || verbo || /,| e /.test(s)) {
    let i = 0;
    for (const parte of s.split(/(,| e | mais |\+|;)/)) {
      const ori = cru.slice(i, i + parte.length); i += parte.length;
      if (/^(,| e | mais |\+|;)$/.test(parte) || acha(parte).length) continue;
      let limpo = ori; const lis = liso(ori);
      const furos = [...lis.matchAll(VERBO), ...lis.matchAll(SOBRA)].map(m => [m.index, m[0].length]);
      furos.forEach(([a, n]) => { limpo = limpo.slice(0, a) + ' '.repeat(n) + limpo.slice(a + n); });
      /* devolve o "de" do meio: "pão de forma" */
      const f = limpo.search(/\S/); if (f < 0) continue;
      limpo = ori.slice(f, limpo.trimEnd().length).replace(/[^\p{L}\p{N} -]/gu, '').trim().slice(0, 24);
      if (limpo.length < 2 || limpo.split(/\s+/).length > 4) continue;
      const k = 'x-' + liso(limpo).replace(/[^a-z0-9]+/g, '-');
      Lista.x[k] = limpo[0].toUpperCase() + limpo.slice(1); if (!ks.includes(k)) ks.push(k);
    }
  }
  if (!ks.length) return r('diz', 'Não peguei. Fala assim: acabou o café e o pão.', { naosei: 1 });
  const novos = ks.filter(k => !Lista.meu(k));
  if (!novos.length) {
    const outra = ks.filter(k => qs[k] && qs[k] !== Lista.quantos(k)); if (!outra.length) return r('diz', `Já tinha anotado ${junta(ks.map(baixo))}.`);
    return r('poe', `Ajustei: ${junta(outra.map(k => `${qs[k]}x ${baixo(k)}`))}.`, { ks: outra });
  }
  return r('poe', novos.length === 1 ? (CAT[novos[0]]?.diz || `${nome(novos[0])}, anotado.`) : `Anotei ${junta(novos.map(baixo))}.`, { ks: novos, duvida: !verbo && ks.every(k => !CAT[k]) });
}
