# Motevolta

Estúdio demonstrativo para organizar campanhas, gerar variações de texto e imagens, comparar versões e fazer revisão humana.

## Acesso de demonstração

| Perfil | Pessoa | E-mail demonstrativo | Permissão principal |
| --- | --- | --- | --- |
| Criador | Lia Monteiro | `lia@motevolta.demo` | Cadastra campanhas, gera e edita materiais, envia para revisão |
| Revisor | Caio Nascimento | `caio@motevolta.demo` | Decide materiais em revisão e registra o motivo |
| Administrador | Nara Albuquerque | `nara@motevolta.demo` | Acesso completo, revisão e painel de equipe/IA |

Os perfis e os dados são exclusivamente demonstrativos. A senha não é pré-preenchida nem versionada neste repositório; informe a credencial de demonstração separadamente. Troque a autenticação antes de usar com equipe ou campanhas reais.

## Componentes

- `dist/index.html`: landing page pública, responsiva e otimizada para apresentação do produto.
- `dist/estudio.html`: entrada do estúdio demonstrativo; mantém o login atual.
- `dist/`: Site estático, responsivo e sem dependências de build.
- `src/worker.js`: API Cloudflare Worker, autenticação assinada, validação de papéis, versionamento, revisão e geração de texto/imagem com Workers AI.
- `src/schema.sql`: estrutura D1 e registros fictícios de campanha, anúncios, materiais e aprendizados.
- Banco D1: `motevolta-prod`.
- Worker: `motevolta-api`.
- Bucket privado R2: `motevolta-creative-images`.
- Modelo de texto: `@cf/zai-org/glm-4.7-flash`, chamado somente pelo Worker.
- Modelo de imagem: `@cf/black-forest-labs/flux-2-klein-4b`, chamado somente pelo Worker; imagens geradas são armazenadas no bucket privado `motevolta-creative-images`.
- A API Cloudflare é a única camada que acessa D1, R2 e Workers AI. O navegador recebe apenas a sessão assinada e as respostas necessárias à tela.

Não existe rota nem integração para publicar em redes sociais ou plataformas de anúncios. As imagens podem ser geradas em formato horizontal 4:3, quadrado 1:1, vertical 4:5 ou Stories/Reels 9:16. Todo material continua como rascunho até passar pela revisão humana.

## Limite e cobrança da IA

O limite compartilhado do estúdio é de **8 chamadas de texto e 24 chamadas de imagem por dia UTC**. Uma chamada de texto gera três rotas; o formato é selecionado antes da geração e aplicado às três imagens. Há formatos horizontal 4:3, quadrado 1:1, vertical de feed 4:5 e Stories/Reels 9:16. O Worker reserva cada unidade no D1 antes de acionar o modelo e bloqueia novas chamadas no servidor ao atingir a cota. Falhas do provedor também consomem a unidade reservada, evitando que tentativas paralelas ultrapassem a cota.

O Worker mantém `AI_DAILY_LIMIT=8` e `AI_IMAGE_DAILY_LIMIT=24`. O app não habilita Workers Paid, créditos pré-pagos no AI Gateway, cartão ou cobrança automática. A cota gratuita da Cloudflare é compartilhada com outros usos de Workers AI da mesma conta; em uma conta com faturamento ativo, uso acima da alocação pode ter cobrança. Confira a [tabela oficial de preços e limites](https://developers.cloudflare.com/workers-ai/platform/pricing/) antes de alterar as cotas. Nenhuma chamada de IA acontece sem ação da equipe.

## Configuração do Worker

O Worker precisa das bindings `DB` (D1), `AI` (Workers AI), `ASSETS` (bucket R2), das variáveis `AI_DAILY_LIMIT` (`8`) e `AI_IMAGE_DAILY_LIMIT` (`24`), além dos secrets `SESSION_SECRET` e `DEMO_PASSWORD_SHA256`.

Para um ambiente Cloudflare já configurado com Wrangler:

```bash
npx wrangler d1 execute motevolta-prod --remote --file=src/schema.sql
npx wrangler secret put SESSION_SECRET
npx wrangler secret put DEMO_PASSWORD_SHA256
npx wrangler deploy
```

Ao atualizar uma base criada antes do campo de formato de imagem, aplique uma única vez a migração `src/migrations/0003_add_creative_image_ratio.sql`. Em uma base nova, `src/schema.sql` já inclui esse campo e a migração não deve ser repetida.

O Worker atende `https://motevolta-api.aresta-mobilidade.workers.dev`. A lista CORS aceita `https://motevolta.netlify.app`, o endereço antigo do Site do ChatGPT e `localhost`/`127.0.0.1` para desenvolvimento. CORS limita quais páginas podem ler respostas no navegador; a API ainda exige sessão assinada e valida o papel em cada ação protegida.

Gere `SESSION_SECRET` com pelo menos 32 bytes aleatórios. `DEMO_PASSWORD_SHA256` deve ser o SHA-256 em hexadecimal da senha demonstrativa definida para os três perfis. Nunca use o hash ou a chave de sessão no Site/browser.

O banco desta demonstração já foi criado e inicializado na conta Cloudflare selecionada pelo proprietário. `src/schema.sql` usa `IF NOT EXISTS`/`INSERT OR IGNORE` para facilitar a preparação de um banco novo.

## Publicação

- Repositório público: [Salmeida-webdev/Motevolta](https://github.com/Salmeida-webdev/Motevolta).
- Site público: `https://motevolta.netlify.app`.
- É um site estático sem etapa de build: publique a pasta `dist`. `netlify.toml` registra esse diretório e `dist/_headers` aplica a política de segurança e cache.
- `dist/_redirects` preserva a entrada antiga `/estudio`, redirecionando para a tela de acesso.
- O repositório não contém os secrets da API; eles permanecem configurados como secrets no Worker da Cloudflare.
- A publicação inicial é manual para manter o controle sobre o deploy. O GitHub funciona como repositório versionado; o deploy automático por cada commit não está ativado.

A política CSP limita scripts ao próprio site, permitindo que scripts injetados pelo selo “Powered by Netlify” sejam bloqueados. O app usa estilos dinâmicos por atributos `style`, então a política permite esses estilos inline sem liberar scripts inline.

## Dados e validação

Os anúncios e resultados pré-carregados são fictícios. Registros inseridos posteriormente pela equipe ficam identificados como informados manualmente. Nenhuma métrica demonstra garantia de desempenho.

Todo material, oferta, prazo, preço, condição e afirmação precisam ser conferidos por uma pessoa antes do uso real. A aprovação humana é obrigatória no fluxo; o administrador ou o perfil revisor pode aprovar, e a IA nunca aprova. Materiais aprovados que forem editados voltam a rascunho e criam uma nova versão.

Desenvolvido por **LMX Soluções Digitais/Segundo Almeida**.
