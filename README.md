# Casa Firme – Materiais de Construção

Loja de material de construção com catálogo, orçamento pelo WhatsApp e painel do lojista.

**No ar:** https://casa-firme-tau.vercel.app

> Loja fictícia, criada como demonstração. Produtos, preços e depoimentos são exemplos.

## O que tem

- Busca e departamentos
- Orçamento com vários produtos, quantidade e escolha entre entrega ou retirada, enviado pelo WhatsApp
- Painel `/admin`: produtos, preços, estoque, ofertas, fotos e dados da loja
- Login com sessão assinada, limite de tentativas e bloqueio de outra origem

## Tecnologias

Next.js 16 (App Router), React, TypeScript e Tailwind CSS v4. Hospedado na Vercel.

## Como rodar

```bash
npm ci
npm run dev
```

### Variáveis de ambiente

Crie um `.env.local`. Em produção, o painel só abre com `ADMIN_USER`, `ADMIN_PASSWORD` e `SESSION_SECRET` configurados; sem elas, o login fica bloqueado. Com `KV_REST_API_URL` e `KV_REST_API_TOKEN` (Upstash Redis), os dados ficam salvos; sem eles, ficam em arquivos locais.

Antes de publicar: `npx tsc --noEmit`, `npm run lint` e `npm run build`.

---

Feito por [Thiago Jardim](https://www.thiagojardim.dev).
