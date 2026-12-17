// VagaCheia — formulário de piloto
// Recebe o formulário de piloto e guarda no Upstash Redis (REST).
// Variáveis de ambiente na Vercel: UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN
// (as mesmas que a integração Upstash da Vercel cria, ou as de um banco gratuito em upstash.com).
// Sem as variáveis, responde 503 e o formulário mostra erro — nada é perdido em silêncio no cliente.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(503).json({ erro: 'sem-banco' });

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

  const r = await fetch(`${url}/lpush/vagacheia:interessados/${encodeURIComponent(JSON.stringify(item))}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return res.status(502).json({ erro: 'banco' });
  return res.status(200).json({ ok: true });
}
