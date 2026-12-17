# VagaCheia — validação pública

Landing de validação do **VagaCheia** (nome provisório, adotado em
2026-12-16): agendamento online anti-falta para barbearias e salões pequenos
(1 a 6 profissionais). O cliente agenda sozinho pelo link do salão, recebe
lembrete automático de WhatsApp e confirma ou remarca com um toque — menos
falta, menos conversa no WhatsApp.

Esta é a versão pública de validação, feita para gerar um link compartilhável
(WhatsApp/Instagram dos salões) e captar testadores para o teste grátis em Rio das Ostras
e região. Ainda não é o produto completo: não há cobrança, login nem agenda
funcionando nesta página — há a proposta, a calculadora do custo das faltas,
os planos previstos e o formulário de interesse no teste.

## O que tem aqui

- `index.html` — página completa (HTML/CSS/JS puro, sem build e sem dependências)
- `api/interesse.js` — função serverless (Vercel) que recebe o formulário de
  teste e guarda cada inscrição no Vercel Blob privado
  `vagacheia:interessados`
- `.env.example` — nomes das variáveis de ambiente necessárias (sem valores)

## Como rodar localmente

Só a página (sem o formulário salvar):

```bash
# qualquer servidor estático serve; por exemplo:
npx serve .
# ou abra o index.html direto no navegador
```

Página + formulário funcionando (igual à produção):

```bash
npm i -g vercel   # uma vez só
vercel dev        # sobe a página e a função /api/interesse
```

Para o formulário salvar localmente, crie um arquivo `.env.local` (não
commitado) com as variáveis do Upstash descritas abaixo.

## Variáveis de ambiente (Upstash)

O formulário guarda as inscrições no [Upstash Redis](https://upstash.com)
(plano gratuito serve para a validação). São necessárias duas variáveis —
os valores ficam só na Vercel / no seu `.env.local`, nunca no repositório:

| Variável | O que é |
| --- | --- |
| `UPSTASH_REDIS_REST_URL` | URL REST do banco Redis no Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | Token REST do mesmo banco |

Sem essas variáveis, a função responde erro (503) e o formulário avisa o
visitante — nenhuma inscrição é fingida como salva.

Para ver quem se inscreveu, no console do Upstash:

```text
LRANGE vagacheia:interessados 0 -1
```

## Como publicar na Vercel

1. Crie um banco gratuito no Upstash (ou use a integração Upstash da Vercel)
   e copie `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
2. Na [Vercel](https://vercel.com): **New Project** → importe este repositório
   (`WesleyBatistaSouza/VagaCheia`). Não precisa configurar build: é site
   estático + função em `api/`.
3. Em **Settings → Environment Variables**, cadastre as duas variáveis acima.
4. Faça o deploy e teste o formulário uma vez, conferindo a inscrição com o
   `LRANGE` no console do Upstash.

## Limites honestos

- Vercel Hobby é para uso pessoal/não comercial: serve para validar e captar
  testadores; para cobrar assinatura, migrar para plano pago ou outra nuvem barata.
- Nenhum depoimento, número de cliente ou cobrança real nesta página.
- Os dados do formulário são usados só para contato sobre o teste.

## Planos previstos (quando lançar)

Solo R$ 39,90/mês · Profissional R$ 59,90/mês · Equipe R$ 89,90/mês —
lembretes de WhatsApp incluídos, 14 dias grátis, sem fidelidade.
