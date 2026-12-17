// VagaCheia — formulário de piloto
// Recebe o formulário de piloto e guarda cada inscrição como arquivo JSON
// privado no Vercel Blob (store vagacheia-interessados, plano gratuito).
// A Vercel injeta BLOB_READ_WRITE_TOKEN automaticamente ao conectar o store.
// Sem o token, responde 503 e o formulário mostra erro — nada é fingido como salvo.
import { put } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ erro: 'sem-banco' });

  const b = req.body || {};
  const limpo = (v, max) => String(v ?? '').trim().slice(0, max);
  const item = {
    salao: limpo(b.salao, 80),
    responsavel: limpo(b.responsavel, 80),
    whatsapp: limpo(b.whatsapp, 20),
    cidade: limpo(b.cidade, 60),
    profissionais: limpo(b.profissionais, 20),
    agendaHoje: limpo(b.agendaHoje, 40),
    em: new Date().toISOString(),
  };
  const digitos = item.whatsapp.replace(/\D/g, '');
  if (!item.salao || !item.responsavel || digitos.length < 10 || digitos.length > 13) {
    return res.status(400).json({ erro: 'dados' });
  }

  try {
    const nome = `interessados/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.json`;
    await put(nome, JSON.stringify(item), {
      access: 'private',
      contentType: 'application/json',
    });
  } catch {
    return res.status(502).json({ erro: 'banco' });
  }
  return res.status(200).json({ ok: true });
}
