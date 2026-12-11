PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL CHECK (role IN ('creator', 'reviewer', 'admin')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  objective TEXT NOT NULL,
  audience TEXT NOT NULL,
  offer TEXT NOT NULL,
  channel TEXT NOT NULL,
  tone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed')),
  image_index INTEGER NOT NULL DEFAULT 0,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ad_results (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  channel TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end TEXT NOT NULL,
  spend REAL NOT NULL DEFAULT 0,
  impressions INTEGER NOT NULL DEFAULT 0,
  clicks INTEGER NOT NULL DEFAULT 0,
  conversions INTEGER NOT NULL DEFAULT 0,
  revenue REAL NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('demo', 'manual')),
  notes TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS creatives (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  concept TEXT NOT NULL,
  headline TEXT NOT NULL DEFAULT '',
  opening TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  cta TEXT NOT NULL DEFAULT '',
  visual_brief TEXT NOT NULL DEFAULT '',
  rationale TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'review', 'approved', 'discarded')),
  current_version INTEGER NOT NULL DEFAULT 1,
  image_ratio TEXT NOT NULL DEFAULT '4:3' CHECK (image_ratio IN ('4:3', '1:1', '4:5', '9:16')),
  reviewer_comment TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id),
  last_editor TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS creative_versions (
  id TEXT PRIMARY KEY,
  creative_id TEXT NOT NULL REFERENCES creatives(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  concept TEXT NOT NULL,
  headline TEXT NOT NULL,
  opening TEXT NOT NULL,
  body TEXT NOT NULL,
  cta TEXT NOT NULL,
  visual_brief TEXT NOT NULL,
  rationale TEXT NOT NULL,
  change_note TEXT NOT NULL,
  editor_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (creative_id, version_number)
);

CREATE TABLE IF NOT EXISTS review_events (
  id TEXT PRIMARY KEY,
  creative_id TEXT NOT NULL REFERENCES creatives(id) ON DELETE CASCADE,
  from_status TEXT NOT NULL,
  to_status TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  actor_id TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS learnings (
  id TEXT PRIMARY KEY,
  campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  insight TEXT NOT NULL,
  evidence TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_usage (
  usage_day TEXT PRIMARY KEY,
  used_count INTEGER NOT NULL DEFAULT 0,
  model TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS ai_image_usage (
  usage_day TEXT PRIMARY KEY,
  used_count INTEGER NOT NULL DEFAULT 0,
  model TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS creative_images (
  id TEXT PRIMARY KEY,
  creative_id TEXT NOT NULL REFERENCES creatives(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL DEFAULT 'image/png',
  model TEXT NOT NULL,
  created_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (creative_id, version_number)
);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip_hash TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_campaigns_status ON campaigns(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_results_campaign ON ad_results(campaign_id, period_end DESC);
CREATE INDEX IF NOT EXISTS idx_creatives_status ON creatives(status, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_creatives_campaign ON creatives(campaign_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_versions_creative ON creative_versions(creative_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_images_creative_version ON creative_images(creative_id, version_number DESC);
CREATE INDEX IF NOT EXISTS idx_learnings_created ON learnings(created_at DESC);

INSERT OR IGNORE INTO users (id, name, email, role) VALUES
  ('demo-criador', 'Lia Monteiro', 'lia@motevolta.demo', 'creator'),
  ('demo-revisor', 'Caio Nascimento', 'caio@motevolta.demo', 'reviewer'),
  ('demo-admin', 'Nara Albuquerque', 'nara@motevolta.demo', 'admin');

INSERT OR IGNORE INTO campaigns (id, name, brand, objective, audience, offer, channel, tone, status, image_index, created_by) VALUES
  ('camp-cafe', 'Uma pausa com intenção', 'Café Baluarte', 'Levar mais pessoas à loja durante a manhã', 'Pessoas de 24 a 39 anos que trabalham ou estudam perto do centro e valorizam cafés de origem e pequenos rituais', 'Espresso duplo + pão na chapa por R$ 21, de segunda a sexta até 10h', 'Instagram', 'Próximo, sensorial e contemporâneo', 'active', 0, 'demo-admin'),
  ('camp-orvalho', 'Pele em dias de sol', 'Orvalho Botânica', 'Apresentar a linha de cuidado diário e gerar visitas à página', 'Pessoas de 25 a 42 anos interessadas em skincare simples, fórmulas vegetais e rotina possível', 'Kit Brisa com 15% de desconto na primeira compra', 'Instagram + TikTok', 'Calmo, informado e sem promessas milagrosas', 'active', 1, 'demo-admin'),
  ('camp-vertice', 'Cidade em movimento', 'Vértice Corrida', 'Aumentar experimentação do tênis de treino urbano', 'Corredores iniciantes e intermediários de 20 a 38 anos que alternam rua, parque e academia', 'Avaliação de pisada gratuita na compra do modelo Vértice 03', 'TikTok', 'Energético, direto e inclusivo', 'active', 2, 'demo-admin'),
  ('camp-brotas', 'Feito sem pressa', 'Brotas Padaria Viva', 'Aumentar pedidos de fim de tarde e visitas à loja', 'Moradores do bairro que preferem fermentação natural e produtos feitos no dia', 'Focaccia + bebida da casa por R$ 24, das 16h às 19h', 'Instagram + WhatsApp', 'Artesanal, acolhedor e leve', 'active', 3, 'demo-admin'),
  ('camp-salina', 'O tempo que faltava', 'Salina Refúgio', 'Gerar consultas de disponibilidade para baixa temporada', 'Casais e pequenos grupos de 28 a 50 anos que procuram pausas perto do litoral', 'Na reserva de três noites, a quarta tem 20% de desconto', 'Meta Ads', 'Sensorial, sereno e sem exageros', 'active', 4, 'demo-admin'),
  ('camp-lume', 'Casa com a sua cadência', 'Lume Casa', 'Apresentar a nova coleção de objetos e luminárias', 'Pessoas de 27 a 45 anos que renovam a casa aos poucos e valorizam design autoral', 'Frete grátis na primeira compra acima de R$ 250', 'Pinterest + Instagram', 'Expressivo, inteligente e humano', 'active', 5, 'demo-admin');

INSERT OR IGNORE INTO ad_results (id, campaign_id, title, channel, period_start, period_end, spend, impressions, clicks, conversions, revenue, source, notes, created_by) VALUES
  ('result-cafe-a', 'camp-cafe', 'Ritual de terça', 'Instagram', '2026-11-01', '2026-11-14', 1250, 42000, 1023, 138, 5106, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-orvalho-a', 'camp-orvalho', 'Rotina curta de manhã', 'Instagram', '2026-11-01', '2026-11-14', 2100, 60300, 811, 103, 8645, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-vertice-a', 'camp-vertice', 'A cidade como pista', 'TikTok', '2026-11-03', '2026-11-16', 1800, 82400, 1820, 96, 13440, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-brotas-a', 'camp-brotas', 'A focaccia acabou de sair', 'Instagram', '2026-11-02', '2026-11-15', 950, 28100, 874, 122, 4209, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-salina-a', 'camp-salina', 'Uma manhã sem agenda', 'Meta Ads', '2026-11-01', '2026-11-16', 1680, 36800, 642, 21, 15600, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-lume-a', 'camp-lume', 'Luz para desacelerar', 'Instagram', '2026-11-04', '2026-11-17', 1370, 35500, 1090, 84, 7280, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-cafe-b', 'camp-cafe', 'Uma pausa antes da próxima aba', 'Instagram', '2026-11-15', '2026-11-28', 1090, 38600, 1168, 151, 5738, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin'),
  ('result-salina-b', 'camp-salina', 'O mar começa na janela', 'Meta Ads', '2026-11-17', '2026-11-30', 1490, 40200, 775, 28, 20300, 'demo', 'Exemplo fictício para demonstrar leitura de resultado.', 'demo-admin');

INSERT OR IGNORE INTO creatives (id, campaign_id, concept, headline, opening, body, cta, visual_brief, rationale, status, current_version, reviewer_comment, created_by, last_editor, created_at, updated_at) VALUES
  ('creative-cafe-approved', 'camp-cafe', 'Pequeno intervalo, grande mudança de ritmo', 'Antes da próxima aba, uma pausa de verdade.', 'O dia começa mais leve quando o café não precisa ser levado para viagem.', 'Espresso duplo, pão na chapa e alguns minutos sem pressa. De segunda a sexta, até as 10h, o ritual fica por R$ 21 no Café Baluarte.', 'Passe no Baluarte pela manhã', 'Fotografia documental de mesa perto da janela: xícara artesanal, luz natural atravessando o vapor e pão recém-tostado. Enquadramento próximo, cores de madeira e marfim. Sem lettering sobre a imagem.', 'Parte do hábito de quem já trabalha perto da loja e transforma a oferta em um convite para fazer uma pausa concreta.', 'approved', 2, 'Aprovado para a demonstração. Validar valor e disponibilidade antes de qualquer uso real.', 'demo-criador', 'demo-revisor', '2026-11-19 10:30:00', '2026-11-22 16:10:00'),
  ('creative-orvalho-review', 'camp-orvalho', 'Menos etapas, mais constância', 'Uma rotina que cabe na vida real.', 'Nem todo dia pede dez passos. Quase todo dia cabe um cuidado possível.', 'Conheça o Kit Brisa: três gestos de cuidado diário com fórmulas de origem vegetal. Na primeira compra, aproveite 15% de desconto.', 'Conheça o Kit Brisa', 'Still editorial de frascos translúcidos sobre pedra clara, folhas cítricas e luz lateral de manhã. Mostrar textura real dos produtos, sem alegações de efeito clínico ou lettering.', 'Responde à busca por simplicidade sem prometer resultados médicos; a oferta aparece como incentivo secundário.', 'review', 1, '', 'demo-criador', 'demo-criador', '2026-11-29 09:20:00', '2026-12-01 11:40:00'),
  ('creative-vertice-approved', 'camp-vertice', 'O ritmo é seu', 'Sua cidade. Seu começo. Seu ritmo.', 'Você não precisa correr como ninguém para começar a correr.', 'Da primeira volta ao treino de terça, o Vértice 03 acompanha a rotina como ela é. Na compra, a avaliação de pisada é por nossa conta.', 'Agende sua avaliação', 'Plano baixo em movimento mostrando tênis colorido tocando calçada ao amanhecer; rua real com arquitetura local e movimento sem pose atlética de catálogo. Recorte vertical 9:16.', 'Retira a comparação de performance e inclui iniciantes, mantendo o benefício funcional informado pela campanha.', 'approved', 1, 'Boa aderência ao público iniciante. Confirmar agenda da avaliação.', 'demo-criador', 'demo-revisor', '2026-11-24 14:00:00', '2026-11-25 10:15:00'),
  ('creative-brotas-draft', 'camp-brotas', 'O cheiro chega antes do convite', 'A tarde avisa quando a focaccia sai.', 'Tem um momento em que o bairro inteiro parece passar pela padaria.', 'Hoje, das 16h às 19h, junte uma focaccia feita aqui a uma bebida da casa por R$ 24. Preparado no dia, para comer no caminho ou ficar mais um pouco.', 'Escolha sua combinação', 'Cena espontânea na bancada de madeira, mãos finalizando focaccia recém-saída do forno, luz quente de fim de tarde e balcão em uso. Texturas e ambiente reais, sem estética de banco de imagens.', 'Transforma horário e frescor em narrativa de proximidade, sem acrescentar ingredientes ou benefícios não informados.', 'draft', 1, '', 'demo-criador', 'demo-criador', '2026-12-02 15:10:00', '2026-12-02 15:10:00'),
  ('creative-salina-discarded', 'camp-salina', 'Dias com margem para respirar', 'Quatro noites para desacelerar de verdade.', 'O melhor da viagem às vezes acontece quando o relógio deixa de mandar.', 'Reserve três noites no Salina Refúgio e a quarta tem 20% de desconto na baixa temporada. Um convite para aproveitar o litoral com mais tempo.', 'Consulte datas disponíveis', 'Imagem de manhã em um refúgio litorâneo com piscina e vegetação tropical. Mostrar a paisagem a partir de um espaço habitável, evitando promessas de exclusividade, privacidade total ou disponibilidade garantida.', 'A primeira versão soava genérica e podia sugerir disponibilidade irrestrita; reescrever o benefício com a condição da oferta em evidência.', 'discarded', 1, 'Rever a formulação para explicitar as datas de baixa temporada na primeira leitura.', 'demo-criador', 'demo-revisor', '2026-11-30 12:00:00', '2026-12-01 17:00:00'),
  ('creative-lume-approved', 'camp-lume', 'Uma luz que acompanha o fim do dia', 'A casa também pode baixar o volume.', 'Nem toda mudança precisa começar com uma reforma.', 'Objetos e luminárias autorais para deixar o cotidiano com mais a sua cara. Na primeira compra acima de R$ 250, o frete fica por nossa conta.', 'Veja a coleção Lume', 'Editorial de interiores com luminária acesa ao entardecer, detalhes de cerâmica e tecido, sombras longas e recorte vertical. Misturar uma cor forte nos objetos com fundo sóbrio, sem textos ou marcas inseridos.', 'Reduz a barreira da transformação total e comunica o benefício de frete com seu limite de compra.', 'approved', 1, 'Aprovado para uso demonstrativo.', 'demo-criador', 'demo-revisor', '2026-11-27 08:45:00', '2026-11-28 13:25:00');

INSERT OR IGNORE INTO creative_versions (id, creative_id, version_number, concept, headline, opening, body, cta, visual_brief, rationale, change_note, editor_id, created_at) VALUES
  ('version-cafe-1', 'creative-cafe-approved', 1, 'Pequeno intervalo, grande mudança de ritmo', 'Seu café merece mais que cinco minutos.', 'Tem manhã que pede mais do que cafeína: pede pausa.', 'Espresso duplo e pão na chapa por R$ 21, de segunda a sexta, até as 10h. Um começo de dia que pode esperar um pouco.', 'Faça uma pausa no Baluarte', 'Fotografia documental de mesa perto da janela, xícara artesanal e pão tostado. Luz natural e cenário de café em funcionamento.', 'A primeira rota prioriza ritual, mas ainda não conecta o convite ao cotidiano de quem trabalha no centro.', 'Versão inicial gerada para avaliação.', 'demo-criador', '2026-11-19 10:30:00'),
  ('version-cafe-2', 'creative-cafe-approved', 2, 'Pequeno intervalo, grande mudança de ritmo', 'Antes da próxima aba, uma pausa de verdade.', 'O dia começa mais leve quando o café não precisa ser levado para viagem.', 'Espresso duplo, pão na chapa e alguns minutos sem pressa. De segunda a sexta, até as 10h, o ritual fica por R$ 21 no Café Baluarte.', 'Passe no Baluarte pela manhã', 'Fotografia documental de mesa perto da janela: xícara artesanal, luz natural atravessando o vapor e pão recém-tostado. Enquadramento próximo, cores de madeira e marfim. Sem lettering sobre a imagem.', 'Parte do hábito de quem já trabalha perto da loja e transforma a oferta em um convite para fazer uma pausa concreta.', 'Aproxima a abertura de uma rotina de trabalho e deixa preço, horário e local no mesmo bloco.', 'demo-criador', '2026-11-21 15:40:00'),
  ('version-orvalho-1', 'creative-orvalho-review', 1, 'Menos etapas, mais constância', 'Uma rotina que cabe na vida real.', 'Nem todo dia pede dez passos. Quase todo dia cabe um cuidado possível.', 'Conheça o Kit Brisa: três gestos de cuidado diário com fórmulas de origem vegetal. Na primeira compra, aproveite 15% de desconto.', 'Conheça o Kit Brisa', 'Still editorial de frascos translúcidos sobre pedra clara, folhas cítricas e luz lateral de manhã. Mostrar textura real dos produtos, sem alegações de efeito clínico ou lettering.', 'Responde à busca por simplicidade sem prometer resultados médicos; a oferta aparece como incentivo secundário.', 'Variação criada a partir do objetivo, público, oferta e tom da campanha.', 'demo-criador', '2026-11-29 09:20:00'),
  ('version-vertice-1', 'creative-vertice-approved', 1, 'O ritmo é seu', 'Sua cidade. Seu começo. Seu ritmo.', 'Você não precisa correr como ninguém para começar a correr.', 'Da primeira volta ao treino de terça, o Vértice 03 acompanha a rotina como ela é. Na compra, a avaliação de pisada é por nossa conta.', 'Agende sua avaliação', 'Plano baixo em movimento mostrando tênis colorido tocando calçada ao amanhecer; rua real com arquitetura local e movimento sem pose atlética de catálogo. Recorte vertical 9:16.', 'Retira a comparação de performance e inclui iniciantes, mantendo o benefício funcional informado pela campanha.', 'Variação criada a partir do objetivo, público, oferta e tom da campanha.', 'demo-criador', '2026-11-24 14:00:00'),
  ('version-brotas-1', 'creative-brotas-draft', 1, 'O cheiro chega antes do convite', 'A tarde avisa quando a focaccia sai.', 'Tem um momento em que o bairro inteiro parece passar pela padaria.', 'Hoje, das 16h às 19h, junte uma focaccia feita aqui a uma bebida da casa por R$ 24. Preparado no dia, para comer no caminho ou ficar mais um pouco.', 'Escolha sua combinação', 'Cena espontânea na bancada de madeira, mãos finalizando focaccia recém-saída do forno, luz quente de fim de tarde e balcão em uso. Texturas e ambiente reais, sem estética de banco de imagens.', 'Transforma horário e frescor em narrativa de proximidade, sem acrescentar ingredientes ou benefícios não informados.', 'Variação criada a partir do objetivo, público, oferta e tom da campanha.', 'demo-criador', '2026-12-02 15:10:00'),
  ('version-salina-1', 'creative-salina-discarded', 1, 'Dias com margem para respirar', 'Quatro noites para desacelerar de verdade.', 'O melhor da viagem às vezes acontece quando o relógio deixa de mandar.', 'Reserve três noites no Salina Refúgio e a quarta tem 20% de desconto na baixa temporada. Um convite para aproveitar o litoral com mais tempo.', 'Consulte datas disponíveis', 'Imagem de manhã em um refúgio litorâneo com piscina e vegetação tropical. Mostrar a paisagem a partir de um espaço habitável, evitando promessas de exclusividade, privacidade total ou disponibilidade garantida.', 'A primeira versão soava genérica e podia sugerir disponibilidade irrestrita; reescrever o benefício com a condição da oferta em evidência.', 'Versão inicial enviada para revisão e descartada com comentário do revisor.', 'demo-criador', '2026-11-30 12:00:00'),
  ('version-lume-1', 'creative-lume-approved', 1, 'Uma luz que acompanha o fim do dia', 'A casa também pode baixar o volume.', 'Nem toda mudança precisa começar com uma reforma.', 'Objetos e luminárias autorais para deixar o cotidiano com mais a sua cara. Na primeira compra acima de R$ 250, o frete fica por nossa conta.', 'Veja a coleção Lume', 'Editorial de interiores com luminária acesa ao entardecer, detalhes de cerâmica e tecido, sombras longas e recorte vertical. Misturar uma cor forte nos objetos com fundo sóbrio, sem textos ou marcas inseridos.', 'Reduz a barreira da transformação total e comunica o benefício de frete com seu limite de compra.', 'Variação criada a partir do objetivo, público, oferta e tom da campanha.', 'demo-criador', '2026-11-27 08:45:00');

INSERT OR IGNORE INTO review_events (id, creative_id, from_status, to_status, comment, actor_id, created_at) VALUES
  ('event-cafe-review', 'creative-cafe-approved', 'review', 'approved', 'Aprovado para a demonstração. Validar valor e disponibilidade antes de qualquer uso real.', 'demo-revisor', '2026-11-22 16:10:00'),
  ('event-orvalho-review', 'creative-orvalho-review', 'draft', 'review', '', 'demo-criador', '2026-12-01 11:40:00'),
  ('event-vertice-review', 'creative-vertice-approved', 'review', 'approved', 'Boa aderência ao público iniciante. Confirmar agenda da avaliação.', 'demo-revisor', '2026-11-25 10:15:00'),
  ('event-salina-discard', 'creative-salina-discarded', 'review', 'discarded', 'Rever a formulação para explicitar as datas de baixa temporada na primeira leitura.', 'demo-revisor', '2026-12-01 17:00:00'),
  ('event-lume-approved', 'creative-lume-approved', 'review', 'approved', 'Aprovado para uso demonstrativo.', 'demo-admin', '2026-11-28 13:25:00');

INSERT OR IGNORE INTO learnings (id, campaign_id, title, insight, evidence, created_by, created_at) VALUES
  ('learn-cafe', 'camp-cafe', 'A pausa concreta superou o café genérico', 'A rota que mostra o ritual completo teve mais cliques que a peça focada apenas na bebida.', 'Sinal fictício: 2,8% CTR contra 2,1% na comparação da demonstração.', 'demo-admin', '2026-11-29 09:00:00'),
  ('learn-orvalho', 'camp-orvalho', 'Clareza de rotina antes de promessa', 'Explicar quantos passos e quando usar ajudou a campanha a sair de claims vagos.', 'Sinal fictício: a peça com rotina curta concentrou a maior parte dos salvamentos.', 'demo-admin', '2026-11-30 10:30:00'),
  ('learn-vertice', 'camp-vertice', 'Mostrar o primeiro passo ampliou identificação', 'A linguagem que acolhe quem está começando gerou mais visitas ao produto do que comparações de ritmo.', 'Sinal fictício: 96 conversões e ROAS de 7,47x neste recorte de demonstração.', 'demo-admin', '2026-12-01 12:15:00'),
  ('learn-salina', 'camp-salina', 'A janela e o horário contam a história', 'O criativo de manhã trouxe mais consultas de datas do que a foto ampla da hospedagem.', 'Sinal fictício: 28 conversões e ROAS de 13,62x no exemplo de demonstração.', 'demo-admin', '2026-12-02 11:00:00');
