// VagaCheia — agendamentos da barbearia de demonstração
// POST: cria agendamento (com trava de horário duplicado por profissional)
// GET: lista os agendamentos salvos (para a página pública marcar horários
// ocupados e para o painel demonstrativo mostrar a agenda)
// Dados guardados como JSON privado no Vercel Blob (store já conectado).
import { put, list, get } from '@vercel/blob';

const SERVICOS = ['Corte', 'Corte + Barba', 'Barba', 'Sobrancelha'];
const PROFISSIONAIS = ['Rafa', 'Diego', 'Qualquer um'];

async function lerTodos() {
  const { blobs } = await list({ prefix: 'agendamentos/', limit: 200 });
  const itens = [];
  for (const b of blobs) {
    try {
      const r = await get(b.pathname, { access: 'private' });
      if (r && r.stream) itens.push(JSON.parse(await new Response(r.stream).text()));
    } catch { /* ignora arquivo ilegível */ }
  }
  return itens.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
}

export default async function handler(req, res) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ erro: 'sem-banco' });

  if (req.method === 'GET') {
    try {
      return res.status(200).json({ agendamentos: await lerTodos() });
    } catch {
      return res.status(502).json({ erro: 'banco' });
    }
  }

  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });

  const b = req.body || {};
  const limpo = (v, max) => String(v ?? '').trim().slice(0, max);
  const item = {
    servico: limpo(b.servico, 30),
    profissional: limpo(b.profissional, 30),
    data: limpo(b.data, 10),
    hora: limpo(b.hora, 5),
    nome: limpo(b.nome, 80),
    whatsapp: limpo(b.whatsapp, 20),
    demo: true,
    em: new Date().toISOString(),
  };
  const digitos = item.whatsapp.replace(/\D/g, '');
  if (!SERVICOS.includes(item.servico) || !PROFISSIONAIS.includes(item.profissional) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.data) || !/^\d{2}:\d{2}$/.test(item.hora) ||
      !item.nome || digitos.length < 10 || digitos.length > 13) {
    return res.status(400).json({ erro: 'dados' });
  }

  try {
    if (item.profissional !== 'Qualquer um') {
      const existentes = await lerTodos();
      const conflito = existentes.some(a =>
        a.profissional === item.profissional && a.data === item.data && a.hora === item.hora);
      if (conflito) return res.status(409).json({ erro: 'ocupado' });
    }
    const nome = `agendamentos/${item.data}-${item.hora.replace(':', '')}-${Date.now()}.json`;
    await put(nome, JSON.stringify(item), { access: 'private', contentType: 'application/json' });
  } catch {
    return res.status(502).json({ erro: 'banco' });
  }
  return res.status(200).json({ ok: true, agendamento: item });
}
