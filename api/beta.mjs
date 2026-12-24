/* Lista beta: guarda só o e-mail e a data, um arquivo por pessoa, num armazenamento privado.
   Para ver a lista: painel da Vercel, projeto sacoly, aba Storage, pasta beta. */
import { put } from '@vercel/blob';

const EMAIL = /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;
/* no celular muita gente divide o mesmo endereço de rede, por isso o limite por endereço não é menor */
const JANELA = 10 * 60e3, POR_ENDERECO = 12, NO_TOTAL = 120;
let tentativas = []; /* fica só na memória, some sozinho: serve para segurar robô, não para guardar endereço de ninguém */

const diz = (status, corpo) => Response.json(corpo, { status, headers: { 'cache-control': 'no-store' } });
function demais(ip) {
  const agora = Date.now(); tentativas = tentativas.filter(t => agora - t.em < JANELA);
  if (tentativas.length >= NO_TOTAL || tentativas.filter(t => t.ip === ip).length >= POR_ENDERECO) return true;
  tentativas.push({ ip, em: agora }); return false;
}
const mesmaCasa = req => { const o = req.headers.get('origin'); if (!o) return true; try { return new URL(o).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; } };

export async function POST(req) {
  if (!mesmaCasa(req) || !(req.headers.get('content-type') || '').startsWith('application/json')) return diz(403, { erro: 'origem' });
  let d; try { const t = await req.text(); if (t.length > 1000) return diz(413, { erro: 'grande' }); d = JSON.parse(t); } catch { return diz(400, { erro: 'email' }); }
  if (d?.site) return diz(200, { ok: true }); /* campo que gente não vê: quem preenche é robô */
  const email = typeof d?.email === 'string' ? d.email.trim().toLowerCase() : '';
  if (email.length > 254 || email.indexOf('@') > 64 || !EMAIL.test(email)) return diz(400, { erro: 'email' });
  if (demais((req.headers.get('x-forwarded-for') || '').split(',')[0].trim())) return diz(429, { erro: 'demais' });
  const arquivo = email.replace(/[^a-z0-9@._-]/g, c => '=' + c.charCodeAt(0).toString(16));
  try {
    await put(`beta/${arquivo}.json`, JSON.stringify({ email, quando: new Date().toISOString() }), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false });
  } catch (e) {
    /* e-mail repetido é sucesso, e a resposta é igual para não revelar quem já está na lista */
    if (!/already exists/i.test(e?.message || '')) { console.error('lista beta:', e?.name); return diz(503, { erro: 'guardar' }); }
  }
  return diz(200, { ok: true });
}
