# Dados, geração e revisão

## Demonstração

O banco vem com seis campanhas fictícias, oito registros de anúncios, seis materiais em estados diferentes e aprendizados ilustrativos. Os nomes de marcas, ofertas, métricas e períodos servem para demonstrar os fluxos; não representam clientes, campanhas ou resultados reais.

Novos resultados são registrados manualmente como `manual`. O painel separa esses registros das linhas de demonstração. Não há conexão com Meta, TikTok, Google Ads, Instagram ou outra plataforma de anúncios.

## Instrução usada na geração

O Worker envia ao modelo somente o briefing salvo: marca, nome, objetivo, público, oferta, canal, tom e direção complementar opcional. As instruções do servidor pedem três rotas diferentes e determinam que o modelo:

- respeite o briefing e reproduza as condições da oferta;
- não invente preços, prazos, disponibilidade, atributos, resultados, depoimentos, garantias ou estatísticas;
- evite promessas médicas, pressão indevida, estereótipos e linguagem discriminatória;
- escreva em português brasileiro e explique em uma frase o critério de cada rota;
- entregue texto e direção de fotografia/arte, sem texto incorporado à imagem.

A saída é salva como rascunho com uma versão inicial. Depois de salvar as três rotas, o Worker cria uma imagem para cada uma no formato escolhido: horizontal 4:3, quadrado 1:1, feed vertical 4:5 ou Stories/Reels 9:16. A proporção vira dimensão `width`/`height` na chamada multipart do modelo; o original fica no bucket privado R2 e seus metadados ficam no D1. A equipe pode editar, comparar versões, registrar o motivo da alteração e enviar uma versão congelada para revisão. Enquanto está em revisão, o material não pode ser alterado.

## Permissões de revisão

- Criador: cria e edita campanhas/materiais e envia versões para revisão.
- Revisor: aprova ou pede ajuste somente em material que está em revisão.
- Administrador: pode operar todos os fluxos e aprovar.

O Worker valida cada operação. A interface não é a única barreira. Uma aprovação registra a pessoa, a versão, a data e o comentário. Uma edição após aprovação cria outra versão e retorna o estado para rascunho.

## Limite do modelo

`AI_DAILY_LIMIT` é configurado no Worker e limitado por código a no máximo oito chamadas por dia UTC. A reserva é atômica no D1 e global para os três perfis demonstrativos. A unidade conta uma chamada, que retorna três rotas. Se a cota for atingida, o Worker não chama `env.AI.run()`.

O app não habilita plano pago nem cobrança automática. A alocação gratuita da Cloudflare é compartilhada com outros usos da conta. Se a conta tiver faturamento ativo, exceder a alocação gratuita pode gerar cobrança; indisponibilidade ou falta de cota também pode levar a Cloudflare a rejeitar uma chamada. As cotas configuradas pelo Worker evitam chamadas do estúdio sem ação da equipe e limitam seu volume diário.
