# PDR · Plataforma A SALA (Pibonate)

**Documento de requisitos de produto e desenho técnico**

| Campo | Valor |
| --- | --- |
| Versão | 1.2 (rascunho para validação; inclui automação de criação e postagem; produto renomeado para A SALA) |
| Data | 10/12/2026 |
| Autor | Head de Desenvolvimento |
| Base | Conversa "proposta Pibonate e Sala de Guerra" (9 e 10/12/2026), proposta consolidada, storyboard e locução do vídeo, Plano_de_Implementacao_v2.pdf (conforme resumido na conversa) |
| Status | Aguardando validação comercial e do cliente |
| Nome do produto | **A SALA** (definido em 10/12/2026, substitui o nome de trabalho "Sala de Guerra"). O nome exibido continua configurável |

---

## 1. Resumo executivo

A proposta vende duas frentes que precisam funcionar como uma operação só:

1. **Canal**: um programa próprio, semanal, que mostra o que avançou (investimentos, resultados e quem produz), feito por jornalistas.
2. **Monitoramento**: coleta contínua de imprensa e redes, classificação por IA (tema, sentimento, local), resposta com fatos em até 24 horas e um painel que mapeia temas sensíveis e aponta o que pode virar crise.

A frase que resume o produto, e que guia todas as decisões deste documento, é a da locução: **"Pautar a imprensa, em vez de reagir a ela."**

O sistema descrito aqui é a plataforma que sustenta as duas frentes: coleta, classifica, alerta, organiza a resposta com revisão humana obrigatória, guarda as evidências positivas que alimentam o programa e mostra tudo numa sala física com quatro telas e numa aplicação web para a equipe.

Três decisões de direção, tomadas como Head de Desenvolvimento:

- **Comprar a coleta de redes sociais e construir o resto.** Coletar redes por conta própria esbarra em termos de uso das plataformas e consome um orçamento que o projeto não tem. Imprensa (portais, RSS, sitemaps) coletamos nós mesmos.
- **Criação e postagem automatizadas, com aprovação humana como porta de entrada.** A IA cria textos, cards e cortes de vídeo; o sistema agenda e posta sozinho nos canais oficiais do cliente pelas APIs das plataformas. O que é automático é o trabalho, não a decisão: nada vai ao ar sem aprovação registrada (prévia, por peça, ou por modelo aprovado com antecedência). O sistema não usa perfis falsos nem contas que não sejam oficiais e identificadas.
- **O painel "aponta", não "prevê".** O índice de risco é explicável (mostra por que subiu) e é tratado como sinal para a equipe, não como previsão. Isso mantém o produto alinhado ao que a narração promete.

---

## 2. Contexto e objetivos

### 2.1 Problema

"Uma notícia negativa leva minutos para viralizar." Hoje a identificação depende de alguém ver a notícia, a resposta demora e não há base organizada de fatos positivos para contrapor. A comunicação reage à pauta em vez de propor a pauta.

### 2.2 Objetivos do produto

| # | Objetivo | Como medimos | Meta proposta |
| --- | --- | --- | --- |
| O1 | Identificar rápido | Tempo entre a publicação e o alerta na plataforma | Mediana ≤ 15 min em imprensa; ≤ 30 min em redes (depende do provedor) |
| O2 | Responder com fatos | Tempo entre o alerta e a resposta publicada | 100% em até 24 h; casos críticos em até 4 h |
| O3 | Dar ênfase ao positivo | Pautas positivas cadastradas e usadas no programa | ≥ 1 programa por semana com ≥ 3 evidências rastreáveis |
| O4 | Antecipar | Temas sinalizados pelo radar antes de chegarem à grande imprensa | Acompanhado por relatório mensal; sem meta numérica na fase 1 |
| O5 | Provar valor ao cliente | Relatório semanal entregue | 1 por semana, gerado pelo sistema |

As metas de O1 e O2 são propostas internas e precisam ser confirmadas antes de entrarem no contrato. A única promessa já feita ao cliente é a resposta em até 24 horas.

### 2.3 Fora do escopo do sistema

- Produção audiovisual do programa (gravação, edição, vídeo institucional). O sistema organiza a pauta e as evidências; a produção é feita pela equipe com as ferramentas dela.
- Os decks e o vídeo da proposta. São materiais comerciais; aqui servem só como fonte de requisitos (seção 12).
- Impulsionamento pago, compra de mídia e gestão de anúncios.
- Qualquer automação que publique como se fosse uma pessoa, crie ou opere perfis não oficiais, ou publique conteúdo que não passou por aprovação (individual ou por modelo aprovado).

---

## 3. Leitura do material de origem (análise do Head de Dev)

O que a conversa deixa definido e o que isso exige do sistema:

| Fonte | O que diz | Consequência para o sistema |
| --- | --- | --- |
| Fases do canal | Fase 1 com 2 pessoas (Leonardo Simonini e Tiago Pinheiro) nos meses 1 a 6; fase 2 com equipe completa nos meses 7 a 24 | O sistema precisa servir bem a 2 pessoas que fazem tudo e a uma equipe de até 12. Papéis acumuláveis por usuário desde o início |
| Fases do monitoramento | F1 de 2 semanas (R$ 8 mil), F2 de 3 semanas (R$ 18 mil), F3 mensal a definir | O cronograma de entrega do software segue essas janelas. F1 e F2 somam 5 semanas e R$ 26 mil: o escopo construído nesse período tem de ser enxuto |
| Locução, fala 3 | "Robôs monitoram imprensa e redes, e a IA classifica cada menção por tema e sentimento" | Coleta contínua e classificação automática de cada menção |
| Locução, fala 4 | "A IA prepara a minuta, o jornalista confere os dados, e a resposta sai em até 24 horas, com fatos" | Fluxo de resposta com minuta por IA, checagem humana, prazo controlado e fatos com fonte |
| Locução, fala 5 | Programa semanal sobre investimentos, resultados e quem produz | Banco de pautas e evidências positivas ligado ao calendário do programa |
| Locução, fala 6 | "O painel mapeia os temas sensíveis e aponta o que pode virar crise" | Radar de temas com índice de risco explicável |
| Cenas 2, 6 e 7 do vídeo | Mesa oval, poucos profissionais, 4 telas: noticiário, dashboard, mapa de Minas com pinos, feed de rede social | Modo "sala" com 4 telas definidas, para TVs na parede |
| Deck completo e PDF do monitoramento | Retirado "ou automação" de "não usa perfis falsos ou automação", porque o monitoramento prevê respostas automatizadas | Há automação na coleta, na criação e na postagem, sempre em contas oficiais e com aprovação registrada. Nunca em nome de pessoas (RN-01, RN-02, M11) |
| Pedido de 10/12 | "E automações para criar e postar" | Módulo M11: criação de peças por IA, agendamento e postagem automática nas redes oficiais, respostas a comentários por biblioteca aprovada |
| Análise da página externa | Riscos: nome e tom ("Sala de Guerra", "Acesso restrito", "robôs") e link público | Produto renomeado para A SALA; tudo atrás de login com MFA; nada de páginas públicas com dados do cliente |
| Pergunta 7 | Painel central e manutenção da plataforma sem responsável | Este PDR cria o papel de engenharia da plataforma (seção 9) |

### 3.1 Alertas que levo para a mesa comercial

1. **O orçamento das fases 1 e 2 do monitoramento não paga a plataforma completa.** R$ 26 mil em 5 semanas cabem num MVP com coleta de imprensa, provedor de redes, classificação, caixa de casos, fluxo de resposta e as quatro telas. Radar de risco completo, relatórios automáticos e integrações com o programa entram na fase 3, que precisa de preço.
2. **A fase 3 tem custo recorrente de terceiros.** Provedor de social listening, chamadas de modelo de IA, hospedagem e armazenamento. Esse custo precisa estar dentro do valor mensal da fase 3, que ainda está "a definir".
3. **A automação de criação e postagem aumenta o escopo.** Para caber nas 5 semanas, a fase 2 entrega só Instagram e Facebook, legenda e card, com aprovação por peça. Cortes de vídeo, outras redes, aprovação por modelo e respostas a comentários vão para a fase 3 (pendência P16).
4. **O prazo de 24 horas depende do cliente.** A plataforma mede o tempo de cada etapa; se a aprovação do cliente atrasar, o relatório mostra onde. Isso precisa estar nas condições do contrato.

---

## 4. Usuários e papéis

O sistema trabalha com papéis, não com cargos. Uma pessoa pode ter vários papéis, o que resolve a fase 1 do canal, em que duas pessoas absorvem todas as demandas.

| Papel | O que faz no sistema | Fase 1 (2 pessoas) | Fase 2 (equipe completa) |
| --- | --- | --- | --- |
| Coordenação editorial | Define temas monitorados, prioriza casos, aprova minutas internamente, fecha a pauta do programa | Leonardo Simonini | Editor-chefe |
| Jornalista / redator | Confere dados, ajusta a minuta, anexa fontes, escreve roteiros | Leonardo Simonini e Tiago Pinheiro | Repórteres e redatores |
| Analista de monitoramento | Faz a triagem da caixa de entrada, corrige classificações, abre casos | Tiago Pinheiro (função a confirmar, P1) | Analistas dedicados |
| Social media | Revisa peças criadas pela IA, monta a grade de postagem, acompanha a fila automática e a repercussão | Acumulado | Dedicado |
| Produção do programa | Usa o banco de pautas positivas e o calendário | Acumulado | Produtor, editor de vídeo |
| Aprovador do cliente | Aprova ou devolve respostas e pautas, com registro | Secretaria (nome a definir, P2) | Idem |
| Leitor do cliente | Vê painéis e relatórios, sem editar | Gabinete | Idem |
| Engenharia da plataforma | Fontes, integrações, qualidade da IA, disponibilidade | Equipe de desenvolvimento | Idem |
| Administrador | Usuários, papéis, configurações, auditoria | Equipe de desenvolvimento | Idem |

A extração da página externa lista nove papéis de operação e três sob demanda. Na validação, cada um deles deve ser associado a um ou mais papéis da tabela acima (pendência P6).

---

## 5. Visão do produto

### 5.1 Fluxo principal

```mermaid
flowchart LR
    A[Coleta<br/>imprensa e redes] --> B[Classificação por IA<br/>tema, sentimento, local, risco]
    B --> C{Relevante?}
    C -- não --> D[Arquivo pesquisável]
    C -- sim --> E[Alerta e caixa de entrada]
    E --> F[Caso]
    F --> G[Minuta por IA<br/>com fatos do banco]
    G --> H[Checagem pelo jornalista]
    H --> I[Aprovação do cliente]
    I --> J[Postagem automática agendada<br/>em canais oficiais]
    J --> K[Monitoramento da repercussão]
    K --> L[Relatório]
    M[Banco de pautas positivas] --> G
    M --> N[Programa semanal]
    M --> P[Criação automática de peças<br/>textos, cards, cortes]
    N --> P
    P --> I
    B --> O[Radar de temas<br/>e índice de risco]
    O --> M
```

### 5.2 Módulos

| Código | Módulo | Resumo |
| --- | --- | --- |
| M1 | Coleta | Conectores de imprensa (RSS, sitemap, páginas) e de redes (via provedor licenciado) |
| M2 | Classificação | IA atribui tema, sentimento, município, entidades, relevância e risco a cada menção |
| M3 | Alertas e caixa de entrada | Regras de alerta, notificações, triagem |
| M4 | Casos e resposta | Do alerta à resposta publicada, com prazos, minuta, checagem e aprovação |
| M5 | Banco de fatos e pautas positivas | Investimentos, resultados, pessoas e obras, com fonte e validade |
| M6 | Programa semanal | Pauta, calendário, roteiro e métricas do programa |
| M7 | Painéis e Sala | Painel web e modo sala com 4 telas |
| M8 | Radar de temas | Temas sensíveis, tendência e índice de risco explicável |
| M9 | Relatórios | Semanal e mensal, exportáveis em PDF |
| M10 | Administração e auditoria | Usuários, papéis, MFA, trilha de auditoria, configurações |
| M11 | Automação de criação e postagem | IA cria textos, cards e cortes; grade de conteúdo; postagem automática agendada nas redes oficiais; respostas a comentários por biblioteca aprovada |

---

## 6. Requisitos funcionais

Prioridade: **P0** entra no MVP (fases 1 e 2 do monitoramento), **P1** entra na fase 3, **P2** fica no backlog.

### M1 · Coleta

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-101 | Cadastrar fontes de imprensa (portal, RSS, sitemap, URL de editoria) com peso, alcance estimado e região | P0 |
| RF-102 | Coletar fontes de imprensa em intervalos configuráveis por fonte (padrão 5 min para fontes prioritárias, 30 min para as demais) | P0 |
| RF-103 | Receber menções de redes sociais por um provedor licenciado de social listening, via API ou webhook | P0 |
| RF-104 | Cadastrar termos monitorados: nomes, órgãos, programas, obras, municípios, hashtags, com termos de exclusão | P0 |
| RF-105 | Eliminar duplicatas (mesma matéria replicada, mesmo post coletado duas vezes) e agrupar republicações | P0 |
| RF-106 | Guardar o texto, a URL, a data de publicação, a data de coleta e uma captura da página como evidência | P0 |
| RF-107 | Mostrar a saúde de cada fonte (última coleta, erros, volume) e alertar a engenharia se uma fonte parar | P0 |
| RF-108 | Transcrever trechos de rádio, TV e vídeos online quando houver fonte disponível | P2 |
| RF-109 | Permitir inclusão manual de menção (ex.: algo recebido por mensagem) com a mesma classificação | P0 |

### M2 · Classificação

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-201 | Classificar cada menção por tema, a partir de uma taxonomia editável (ex.: saúde, segurança, obras, agricultura, educação) | P0 |
| RF-202 | Classificar o sentimento em relação ao cliente: positivo, neutro, negativo, com grau de confiança | P0 |
| RF-203 | Identificar município e região de Minas Gerais citados, para o mapa | P0 |
| RF-204 | Extrair entidades: pessoas, órgãos, programas, valores, datas | P1 |
| RF-205 | Calcular relevância (alcance da fonte, engajamento, citação direta) | P0 |
| RF-206 | Permitir correção humana de qualquer classificação, com registro de quem corrigiu | P0 |
| RF-207 | Usar as correções humanas como exemplos para melhorar a classificação e medir a taxa de acerto semanalmente | P1 |
| RF-208 | Resumir a menção em até duas linhas | P0 |

### M3 · Alertas e caixa de entrada

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-301 | Regras de alerta por combinação de tema, sentimento, fonte, município, relevância e volume | P0 |
| RF-302 | Níveis de severidade: S1 crítico, S2 alto, S3 médio, S4 informativo | P0 |
| RF-303 | Notificar por e-mail, notificação no navegador e um mensageiro corporativo (canal a definir, P7) | P0 |
| RF-304 | Escalar automaticamente um S1 sem dono em 15 minutos para a coordenação | P0 |
| RF-305 | Caixa de entrada com filtros, ordenação por risco e ações rápidas: abrir caso, descartar, marcar como positivo | P0 |
| RF-306 | Agrupar menções sobre o mesmo assunto num único item da caixa | P1 |
| RF-307 | Silenciar regras em horários configurados, exceto S1 | P1 |

### M4 · Casos e resposta

Estados de um caso:

```mermaid
stateDiagram-v2
    [*] --> Novo
    Novo --> Triagem
    Triagem --> Descartado
    Triagem --> EmAnalise
    EmAnalise --> Minuta
    Minuta --> Checagem
    Checagem --> Minuta: dados não conferem
    Checagem --> AprovacaoCliente
    AprovacaoCliente --> Minuta: devolvido
    AprovacaoCliente --> ProntoParaPublicar
    ProntoParaPublicar --> Publicado
    Publicado --> Acompanhamento
    Acompanhamento --> Encerrado
    EmAnalise --> Encerrado: sem resposta (justificado)
    Descartado --> [*]
    Encerrado --> [*]
```

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-401 | Abrir caso a partir de uma ou mais menções, com dono, severidade e prazo | P0 |
| RF-402 | Contar o prazo de 24 h a partir do alerta, com relógio visível e alerta em 50%, 75% e 90% | P0 |
| RF-403 | Gerar minuta por IA usando a menção, o histórico do tema e os fatos do banco (M5). Cada afirmação da minuta aponta a fonte do fato | P0 |
| RF-404 | Oferecer formatos de resposta: nota oficial, resposta à imprensa, post para rede, roteiro curto de vídeo | P0 (nota e post); P1 (demais) |
| RF-405 | Checagem: o jornalista marca cada fato como conferido; a minuta só avança com todos conferidos | P0 |
| RF-406 | Aprovação do cliente pela própria plataforma (web e celular), com comentário e registro de data e hora | P0 |
| RF-407 | Guardar todas as versões da minuta e mostrar a diferença entre elas | P0 |
| RF-408 | Enviar a resposta aprovada para a fila de postagem do M11 (imediata ou agendada) ou registrar publicação feita fora do sistema (ex.: nota enviada a um jornal). Guarda canal, link, horário e quem aprovou | P0 |
| RF-409 | Acompanhar a repercussão por 72 h depois da resposta, ligando novas menções ao caso | P1 |
| RF-410 | Encerrar o caso com motivo e lição aprendida | P0 |
| RF-411 | Modelos de resposta aprovados previamente para situações recorrentes | P1 |

### M5 · Banco de fatos e pautas positivas

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-501 | Cadastrar fatos: investimento, resultado, obra, programa, pessoa que produz. Cada fato tem fonte, data, município e validade | P0 |
| RF-502 | Buscar fatos por tema, município e período, inclusive por busca semântica | P0 |
| RF-503 | Marcar menções positivas como candidatas a pauta | P0 |
| RF-504 | Avisar quando um fato vencer ou precisar de atualização | P1 |
| RF-505 | Importar fatos de planilhas e de portais de transparência | P1 |
| RF-506 | Sugerir pautas positivas para municípios ou temas em que o radar mostra risco crescente | P1 |

### M6 · Programa semanal

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-601 | Calendário de episódios com status: pauta, roteiro, gravação, edição, aprovação, publicado | P1 |
| RF-602 | Montar a pauta do episódio a partir do banco de fatos e das sugestões do radar | P1 |
| RF-603 | Gerar rascunho de roteiro por IA a partir das pautas escolhidas, com revisão do jornalista | P1 |
| RF-604 | Registrar links de publicação e métricas de audiência por episódio | P1 |
| RF-605 | Aprovação do cliente do roteiro e do corte final | P1 |

O canal começa no mês 1 do contrato. Até o M6 estar pronto, o programa usa o banco de fatos (M5, P0) e um quadro simples de tarefas.

### M7 · Painéis e Sala

O modo sala replica o que o vídeo mostra: uma mesa oval, poucos profissionais e quatro telas.

| Tela | Conteúdo | Atualização |
| --- | --- | --- |
| T1 · Noticiário | Últimas menções relevantes em lista rolante, com fonte, horário, tema e sentimento | Tempo real |
| T2 · Dashboard | Volume por hora, sentimento, temas em alta, casos abertos e relógios de prazo | Tempo real |
| T3 · Mapa de Minas Gerais | Municípios com pinos que pulsam onde surgem menções, coloridos por sentimento | Tempo real |
| T4 · Redes | Feed das menções de redes sociais, sem logos de terceiros, com engajamento | Tempo real |

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-701 | Modo sala em tela cheia, sem cursor e sem menus, com uma URL por tela | P0 |
| RF-702 | Cada TV abre a sua tela com um dispositivo cadastrado (token de dispositivo revogável), sem login de pessoa | P0 |
| RF-703 | Atualização em até 10 s após a classificação da menção | P0 |
| RF-704 | Modo discreto: esconder nomes de pessoas e textos completos quando houver visitante na sala | P1 |
| RF-705 | Painel web para a equipe com os mesmos dados, filtros e detalhe de cada item | P0 |
| RF-706 | Visão do cliente: painel resumido, só leitura | P0 |
| RF-707 | Funcionamento em celular para caixa de entrada, caso e aprovação | P0 |

### M8 · Radar de temas e índice de risco

O índice de risco vai de 0 a 100 e é calculado por tema e por município. Ele combina sinais simples e explicáveis:

| Sinal | O que mede |
| --- | --- |
| Velocidade | Menções na última hora em relação à média dos últimos 14 dias |
| Sentimento | Proporção de negativas e mudança em relação à semana anterior |
| Alcance | Peso das fontes e engajamento nas redes |
| Sensibilidade | Peso do tema na taxonomia (definido pela coordenação) |
| Difusão | Número de fontes e municípios diferentes falando do mesmo assunto |
| Salto de canal | Assunto que nasce nas redes e começa a aparecer em portais |

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-801 | Mapa de temas sensíveis com tendência (subindo, estável, caindo) | P0 (versão simples) |
| RF-802 | Índice de risco por tema e município, com a explicação de quais sinais o elevaram | P1 |
| RF-803 | Alerta de "pode virar crise" quando o índice cruzar um limite definido pela coordenação | P1 |
| RF-804 | Calendário de eventos sensíveis (votações, datas, inaugurações) que soma peso ao risco | P1 |
| RF-805 | Revisão mensal: quais alertas viraram crise e quais não viraram, para calibrar os pesos | P1 |

O texto da interface nunca usa "previsão". Usa "sinal de risco" e "pode virar crise", como na narração.

### M9 · Relatórios

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-901 | Relatório semanal: volume, sentimento, temas, casos, tempos de resposta por etapa, pautas positivas usadas | P0 (versão simples) |
| RF-902 | Relatório mensal com tendências, radar e lições aprendidas | P1 |
| RF-903 | Exportar em PDF com a identidade visual do cliente | P1 |
| RF-904 | Exportar dados em CSV | P0 |

### M10 · Administração e auditoria

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-1001 | Login com e-mail e MFA obrigatório; SSO do cliente quando disponível | P0 |
| RF-1002 | Papéis acumuláveis por usuário (seção 4) | P0 |
| RF-1003 | Trilha de auditoria de tudo que altera dado: classificação, minuta, aprovação, publicação, configuração | P0 |
| RF-1004 | Configurar nome exibido do produto, logo e cores | P0 |
| RF-1005 | Cadastro de taxonomia de temas, regras de alerta, fontes e termos | P0 |

### M11 · Automação de criação e postagem

**Criação**

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-1101 | Gerar, a partir de um fato, pauta ou caso, um pacote de peças por canal: legenda de Instagram e Facebook, post de X e Threads, texto de LinkedIn, mensagem de WhatsApp e nota curta para imprensa | P0 (Instagram, Facebook, nota); P1 (demais) |
| RF-1102 | Gerar cards de imagem a partir de modelos visuais do cliente (número em destaque, antes e depois, obra entregue, citação), preenchidos com os dados do fato | P0 |
| RF-1103 | Gerar carrossel com 3 a 7 cards a partir de uma pauta | P1 |
| RF-1104 | Cortar o episódio do programa semanal em vídeos curtos (Reels, Shorts, TikTok) com legenda automática, a partir da transcrição e de trechos marcados pelo editor | P1 |
| RF-1105 | Aplicar o guia de estilo do cliente (tom, termos proibidos, hashtags, assinatura) em toda peça; avisar quando a peça fugir dele | P0 |
| RF-1106 | Toda peça cita o fato de origem; números só vêm do banco de fatos (RN-03) | P0 |
| RF-1107 | Gerar variações (2 ou 3) de título e legenda para a equipe escolher | P1 |
| RF-1108 | Pauta automática diária: o sistema sugere as peças do dia a partir de fatos novos, datas e do radar de risco (RF-506) | P1 |

**Postagem**

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-1110 | Conectar as contas oficiais do cliente por login autorizado nas APIs oficiais: Instagram e Facebook (Meta), YouTube, LinkedIn, X, TikTok. Tokens guardados no cofre, renovação automática e aviso antes de expirar | P0 (Meta); P1 (demais) |
| RF-1111 | Grade de conteúdo (calendário) com arrastar e soltar, por canal, com status: rascunho, em revisão, aprovado, agendado, postado, falhou | P0 |
| RF-1112 | Postagem automática no horário agendado, com nova tentativa em caso de falha e alerta para o social media se falhar de vez | P0 |
| RF-1113 | Postagem imediata de resposta aprovada (casos S1 e S2) | P0 |
| RF-1114 | Sugerir horário de postagem com base no desempenho dos posts anteriores da conta | P2 |
| RF-1115 | Botão de pausa geral: interrompe toda a fila em um clique (crise, luto oficial, período eleitoral) | P0 |
| RF-1116 | Apagar ou editar post já publicado pela plataforma, com registro | P1 |
| RF-1117 | Coletar métricas de cada post (alcance, engajamento, comentários) e levar para os relatórios | P1 |

**Aprovação e níveis de automação**

Cada tipo de peça tem um nível de automação, definido pela coordenação junto com o cliente:

| Nível | Como funciona | Uso típico |
| --- | --- | --- |
| A0 · Manual | O sistema cria; a pessoa copia e posta | Notas à imprensa, temas delicados |
| A1 · Aprovação por peça | O sistema cria; jornalista e cliente aprovam; o sistema posta no horário | Padrão para respostas e posts sobre casos |
| A2 · Aprovação por modelo | O cliente aprova um modelo (ex.: "card de obra entregue"). Peças desse modelo, preenchidas só com fatos já validados, são postadas após revisão do social media, sem nova aprovação do cliente | Pauta positiva de rotina |
| A3 · Resposta a comentários | Respostas curtas a comentários nas contas oficiais, escolhidas de uma biblioteca aprovada (ex.: link para o serviço, canal de atendimento). Só em comentários classificados como dúvida ou neutros; comentário negativo ou de imprensa vai para a caixa de entrada | Atendimento de rotina nas redes |

| ID | Requisito | Prioridade |
| --- | --- | --- |
| RF-1120 | Configurar o nível de automação por tipo de peça e por canal | P0 |
| RF-1121 | Biblioteca de respostas a comentários aprovada pelo cliente, com versões e validade | P1 |
| RF-1122 | Limites de segurança: máximo de posts por dia por conta, máximo de respostas automáticas por hora, intervalo mínimo entre posts | P0 |
| RF-1123 | Bloqueio automático de A2 e A3 quando o radar estiver em alerta de crise para o tema, ou quando o botão de pausa estiver ativo | P1 |
| RF-1124 | Toda postagem automática registra qual aprovação a autorizou (peça ou modelo) | P0 |

---

## 7. Regras de negócio

| ID | Regra |
| --- | --- |
| RN-01 | O sistema posta automaticamente apenas em contas oficiais e identificadas do cliente, e apenas conteúdo com aprovação registrada (por peça ou por modelo, RF-1124) |
| RN-02 | O sistema não cria, opera nem simula perfis de pessoas em redes sociais, e não comenta em perfis de terceiros |
| RN-03 | Toda afirmação numa minuta tem fonte registrada no banco de fatos ou é marcada como "a confirmar", e minutas com itens a confirmar não vão para aprovação |
| RN-04 | Toda resposta passa por checagem do jornalista e aprovação do cliente. Exceções só com registro de quem autorizou e por quê |
| RN-05 | O prazo de 24 h conta a partir do alerta. O relatório separa o tempo da equipe e o tempo da aprovação do cliente |
| RN-06 | Coleta de redes só por provedor licenciado ou API oficial, respeitando os termos de cada plataforma |
| RN-07 | Dados pessoais de autores de posts são usados apenas para análise de alcance e não são exportados em massa (seção 8.4) |
| RN-08 | Em período eleitoral, as regras de publicidade institucional vigentes se sobrepõem a qualquer fluxo do sistema; a coordenação pode bloquear formatos de resposta |
| RN-09 | Nenhuma tela ou link com dados do cliente fica acessível sem autenticação |
| RN-10 | Peças geradas por IA com imagem de pessoas reais não são criadas; imagens de pessoas vêm só do acervo do cliente, com autorização de uso |
| RN-11 | Quando a lei ou a regra da plataforma exigir, a peça informa que foi produzida com apoio de IA |

---

## 8. Requisitos não funcionais

### 8.1 Desempenho e disponibilidade

| Item | Meta |
| --- | --- |
| Coleta para alerta (imprensa) | Mediana ≤ 15 min; p95 ≤ 30 min |
| Coleta para alerta (redes) | Limitada pela latência do provedor; meta ≤ 30 min |
| Classificação de uma menção | p95 ≤ 60 s |
| Geração de minuta | p95 ≤ 90 s |
| Atualização das telas da sala | ≤ 10 s |
| Disponibilidade | 99,5% ao mês, todos os dias |
| Volume previsto | Até 20 mil menções por dia sem degradação |

### 8.2 Segurança

- MFA obrigatório para todos; sessões curtas para aprovadores no celular.
- Criptografia em trânsito e em repouso.
- Segredos (chaves de API, provedor de redes) só no cofre da plataforma de hospedagem, nunca no código.
- Tokens de dispositivo para as TVs, revogáveis a qualquer momento.
- Teste de invasão antes de liberar acesso ao cliente.
- Backups diários com restauração testada mensalmente.

### 8.3 Auditoria e evidência

- Toda menção guarda captura da página no momento da coleta, para o caso de a matéria ser alterada ou apagada.
- Toda resposta guarda a versão aprovada, quem aprovou e quando.

### 8.4 LGPD

- Base legal: interesse público e legítimo interesse, a validar com o jurídico do cliente (pendência P8).
- Coleta só de conteúdo público.
- Retenção: menções sem caso associado por 12 meses; casos e respostas pelo prazo do contrato mais 5 anos, salvo orientação jurídica diferente.
- Atendimento a pedidos de titulares por um fluxo do administrador.
- Registro das operações de tratamento e relatório de impacto antes da fase 3.

### 8.5 IA

- Modelos de IA chamados por API, sem treinamento com dados do cliente no fornecedor.
- Toda saída de IA aparece marcada como "gerada por IA" até ser revisada.
- Conjunto de teste fixo (200 menções rotuladas pela equipe) para medir classificação a cada mudança de modelo ou de instrução.
- Meta de acerto de sentimento ≥ 85% e de tema ≥ 80% no conjunto de teste ao fim da fase 2.

### 8.6 Usabilidade

- Interface em português, pensada para jornalistas, sem jargão técnico.
- Fluxo de aprovação do cliente em no máximo dois toques no celular.
- Telas da sala legíveis a 4 metros.

---

## 9. Arquitetura proposta

### 9.1 Escolhas

O repositório `tim_analitics` já usa TanStack Start, React, Tailwind, componentes shadcn/ui e implantação em Cloudflare Workers. A equipe já conhece esse conjunto, então a plataforma reaproveita a mesma base.

| Camada | Escolha | Motivo |
| --- | --- | --- |
| Web e API | TanStack Start em Cloudflare Workers | Mesmo conjunto do repositório; rápido para entregar em 5 semanas |
| Tarefas agendadas | Cron Triggers do Cloudflare | Coleta de imprensa a cada 5 a 30 min |
| Filas | Cloudflare Queues | Separar coleta, classificação e alertas, e reprocessar falhas |
| Banco de dados | PostgreSQL gerenciado com pgvector | Consultas analíticas, busca semântica no banco de fatos, filtros por período |
| Arquivos | Cloudflare R2 | Capturas de página, anexos e PDFs de relatório |
| Tempo real | Durable Objects com WebSocket | Atualizar as telas da sala e os painéis |
| IA | API da Anthropic: Claude Haiku 5.5 para classificar em volume e Claude Opus 5.5 para minutas e roteiros | Custo baixo na classificação; qualidade de texto na minuta |
| Coleta de redes | Provedor licenciado de social listening (a escolher, P9) | Termos de uso e prazo |
| Postagem | APIs oficiais: Meta Graph API (Instagram e Facebook), YouTube Data API, LinkedIn, X, TikTok Content Posting API; fila própria com agendamento por Durable Object | Única forma permitida de postar automaticamente em contas oficiais |
| Cards e cortes | Modelos visuais em HTML renderizados em imagem no servidor; cortes de vídeo por FFmpeg em worker de mídia | Peças fiéis à identidade do cliente, sem imagem inventada |
| Mapa | Malha municipal do IBGE para Minas Gerais, renderizada no navegador | Sem dependência de serviço pago de mapas |
| Autenticação | Provedor com MFA e SSO | Requisito RF-1001 |
| Observabilidade | Logs e métricas da plataforma, alerta de fonte parada | RF-107 |

### 9.2 Diagrama

```mermaid
flowchart TB
    subgraph Coleta
        CR[Cron: imprensa<br/>RSS, sitemap, páginas]
        WH[Webhook: provedor de redes]
        MAN[Inclusão manual]
    end
    CR --> Q1[(Fila: menções brutas)]
    WH --> Q1
    MAN --> Q1
    Q1 --> DEDUP[Deduplicação e captura]
    DEDUP --> R2[(R2: evidências)]
    DEDUP --> Q2[(Fila: classificar)]
    Q2 --> CLS[Classificador<br/>Claude Haiku 5.5]
    CLS --> DB[(PostgreSQL + pgvector)]
    CLS --> RULES[Motor de alertas]
    RULES --> NOTIF[E-mail, navegador, mensageiro]
    RULES --> DO[Durable Object: tempo real]
    DO --> SALA[Sala: 4 telas]
    DO --> WEB[Aplicação web e celular]
    WEB --> API[API]
    API --> DB
    API --> MIN[Minutas e roteiros<br/>Claude Opus 5.5]
    MIN --> DB
    RISK[Job do radar de risco<br/>a cada 15 min] --> DB
    REP[Job de relatórios] --> R2
    API --> CRIA[Criação de peças<br/>textos, cards, cortes]
    CRIA --> R2
    CRIA --> DB
    DB --> AG[Agendador de postagens]
    AG --> Q3[(Fila: postar)]
    Q3 --> PUB[Conectores das APIs oficiais<br/>Meta, YouTube, LinkedIn, X, TikTok]
    PUB --> MET[Coleta de métricas dos posts]
    MET --> DB
```

### 9.3 Modelo de dados (entidades principais)

| Entidade | Campos principais |
| --- | --- |
| Fonte | tipo, nome, URL, peso, região, intervalo, status |
| TermoMonitorado | termo, tipo, exclusões, ativo |
| Mencao | fonte, URL, título, texto, autor público, publicada_em, coletada_em, captura, hash, grupo |
| Classificacao | menção, tema, sentimento, confiança, municípios, entidades, relevância, risco, origem (IA ou humano), versão do modelo |
| Tema | nome, sensibilidade, tema pai |
| Municipio | código IBGE, nome, região |
| RegraAlerta | condições, severidade, destinatários, horário |
| Alerta | regra, menções, severidade, criado_em, reconhecido_por |
| Caso | menções, dono, severidade, estado, prazo, tempos por etapa |
| Minuta | caso, formato, versão, texto, fatos citados, gerada_por, revisada_por |
| Aprovacao | minuta, aprovador, decisão, comentário, data |
| Publicacao | caso, canal, link, publicada_por, data |
| Fato | tipo, descrição, valor, município, fonte, data, validade, embedding |
| Episodio | data, status, pautas, roteiro, links, métricas |
| ContaSocial | rede, conta oficial, token (referência ao cofre), expira_em, limites |
| ModeloPeca | tipo, canal, layout, nível de automação, aprovado_por, validade |
| Peca | origem (fato, pauta, caso, episódio), canal, texto, mídias, modelo, status, aprovação |
| Postagem | peça, conta, agendada_para, postada_em, link, tentativas, erro, métricas |
| RespostaBiblioteca | texto, situação de uso, aprovado_por, validade |
| IndiceRisco | tema ou município, janela, valor, sinais |
| Usuario, Papel, Dispositivo | identidade, papéis, tokens das TVs |
| Auditoria | quem, o quê, quando, antes, depois |

### 9.4 Custos recorrentes a orçar para a fase 3

| Item | Observação |
| --- | --- |
| Provedor de social listening | Maior custo variável; depende do volume e das redes cobertas |
| API de IA | Proporcional ao volume de menções, minutas e peças criadas |
| APIs de redes | Meta, YouTube, LinkedIn e TikTok não cobram pela postagem; a API do X tem plano pago |
| Processamento de vídeo | Cortes automáticos do programa; custo baixo e proporcional aos episódios |
| Hospedagem, banco e armazenamento | Baixo no volume previsto |
| Autenticação com SSO | Depende do provedor |
| TVs e computadores da sala | Investimento único, fora do software |

Os valores dependem da cotação do provedor de redes e do volume real medido na fase 1. A recomendação é fechar o preço da fase 3 só depois de duas semanas de operação com números reais.

---

## 10. Plano de entrega

O calendário do monitoramento (semanas) e o do canal (meses) seguem separados, como no deck consolidado. O software acompanha as fases do monitoramento.

### Fase 1 · 2 semanas · R$ 8 mil · "Enxergar"

Objetivo: a equipe vê tudo o que sai sobre o cliente, classificado, em um painel.

| Semana | Entregas |
| --- | --- |
| 1 | Taxonomia de temas e termos validados com a coordenação; cadastro de fontes de imprensa de Minas; coleta de imprensa funcionando; contratação ou teste do provedor de redes; login com MFA |
| 2 | Classificação por IA (tema, sentimento, município, resumo); caixa de entrada com correção humana; painel web simples; alertas por e-mail; primeiro relatório semanal em versão simples |

Critério de aceite: 7 dias seguidos de coleta sem fonte prioritária parada; classificação com acerto ≥ 75% no conjunto de teste; equipe usando a caixa de entrada diariamente.

### Fase 2 · 3 semanas · R$ 18 mil · "Responder"

Objetivo: do alerta à resposta publicada dentro da plataforma, e a sala montada.

| Semana | Entregas |
| --- | --- |
| 3 | Casos com estados, donos e relógio de 24 h; banco de fatos; regras de alerta com severidade e escalonamento |
| 4 | Minuta por IA com fatos citados; checagem; aprovação do cliente pelo celular; conexão das contas oficiais da Meta; criação automática de legenda e card (Instagram, Facebook, nota); grade de conteúdo; postagem automática agendada (nível A1); botão de pausa geral |
| 5 | Modo sala com as 4 telas e mapa de Minas; tema em alta (versão simples do radar); relatório semanal com tempos por etapa; teste de segurança; treinamento |

Critério de aceite: um caso simulado e um caso real percorridos de ponta a ponta dentro de 24 h, terminando com postagem automática; 10 peças de pauta positiva criadas, aprovadas e postadas pela grade sem intervenção manual; as 4 telas rodando na sala por 48 h sem intervenção; acerto de classificação ≥ 85% em sentimento e ≥ 80% em tema.

### Fase 3 · mensal · valor a definir · "Antecipar"

Entregas contínuas, em ciclos de duas semanas, priorizadas com a coordenação:

- Índice de risco explicável, alerta de "pode virar crise" e calendário de eventos sensíveis.
- Módulo do programa semanal (calendário, pauta, roteiro por IA, métricas).
- Automação ampliada: cortes automáticos do programa para Reels, Shorts e TikTok; carrosséis; YouTube, LinkedIn, X, TikTok e WhatsApp; aprovação por modelo (A2); respostas a comentários por biblioteca (A3); pauta automática diária; métricas por post.
- Relatório mensal em PDF com identidade do cliente.
- Acompanhamento de repercussão, agrupamento de menções, modelos de resposta.
- Calibração mensal do radar e da classificação.
- Sustentação: disponibilidade, fontes, atualizações de segurança.

### Relação com o canal

| Período do canal | O que a plataforma oferece |
| --- | --- |
| Meses 1 a 6 (2 pessoas) | Papéis acumulados, caixa de entrada única, banco de fatos, minutas e peças criadas por IA e postagem automática: é o que permite a duas pessoas manter redes ativas todos os dias |
| Meses 7 a 24 (equipe completa) | Distribuição de casos por pessoa, módulo do programa, relatórios por responsável |

---

## 11. Equipe de desenvolvimento e responsabilidades

Resolve a pendência "painel central e manutenção da plataforma sem responsável".

| Papel | Dedicação | Responsabilidade |
| --- | --- | --- |
| Head de Desenvolvimento | Parcial | Arquitetura, decisões técnicas, segurança, relação com a coordenação editorial |
| Engenheiro(a) full stack | Integral nas fases 1 e 2 | Aplicação web, sala, fluxo de casos, integrações |
| Engenheiro(a) de dados e IA | Parcial | Coleta, classificação, conjunto de teste, radar de risco |
| Designer de produto | Parcial nas fases 1 e 2 | Telas da sala, aplicação, identidade configurável |
| Engenharia da plataforma (sustentação) | Parcial na fase 3 | Responsável nomeado pelo painel central e pela manutenção |

Cerimônias: alinhamento diário de 15 minutos com a coordenação editorial durante as fases 1 e 2; demonstração ao fim de cada semana; revisão mensal de qualidade da IA na fase 3.

---

## 12. Rastreabilidade: o que foi prometido e onde está no sistema

| Promessa (locução e proposta) | Requisitos |
| --- | --- |
| "Uma notícia negativa leva minutos para viralizar" | O1, RF-102, RF-103, RF-301 a RF-304 |
| "Na Sala de Guerra, ela é identificada rapidamente" (locução atual; ajustar para "Na Sala…", ver P17) | RF-701 a RF-703, meta de coleta para alerta |
| "Robôs monitoram imprensa e redes, e a IA classifica cada menção por tema e sentimento" | M1, RF-201, RF-202 |
| "A IA prepara a minuta, o jornalista confere os dados, e a resposta sai em até 24 horas, com fatos" | RF-402 a RF-408, RN-03, RN-04, RN-05 |
| "Toda semana, um programa próprio mostra o que avançou" | M5, M6 |
| "O painel mapeia os temas sensíveis e aponta o que pode virar crise, para a pauta chegar antes" | M8, RF-506 |
| "Pautar a imprensa, em vez de reagir a ela" | M5 e M8 juntos: risco que sobe gera sugestão de pauta positiva |
| Mesa oval com 4 telas (cenas 2 e 7) | T1 a T4, RF-701 |
| Mapa de Minas pulsando o local da notícia (cena 6) | T3, RF-203 |
| Feed de rede social sem logo | T4 |
| Não usa perfis falsos | RN-01, RN-02 |
| Respostas automatizadas (PDF do monitoramento) e automações para criar e postar | M11, níveis A1 a A3, RF-1124 |

---

## 13. Riscos

| Risco | Probabilidade | Impacto | Mitigação |
| --- | --- | --- | --- |
| Orçamento de R$ 26 mil insuficiente para o escopo esperado pelo cliente | Alta | Alto | Escopo P0 fechado neste documento; o restante vai para a fase 3 com preço |
| Custo e cobertura do provedor de redes | Média | Alto | Cotar dois provedores na semana 1; começar por redes de maior volume em Minas |
| Mudança de regras de API das redes | Média | Médio | Provedor licenciado assume a coleta; contrato com cláusula de cobertura |
| Classificação errada gera alarme falso ou perde crise | Média | Alto | Correção humana, conjunto de teste, revisão semanal, limites ajustáveis |
| Minuta com dado incorreto | Média | Alto | RN-03 e RN-04: fato sem fonte bloqueia a aprovação |
| Aprovação do cliente atrasa e estoura as 24 h | Alta | Alto | Aprovação pelo celular, escalonamento, relatório separando tempos, cláusula contratual |
| Materiais antigos com o nome "Sala de Guerra" circularem | Média | Médio | Atualizar decks, vídeo e página externa para A SALA (P17); nada público; modo discreto na sala |
| Vazamento de dados ou de estratégia | Baixa | Alto | MFA, auditoria, tokens de dispositivo, teste de segurança, sem links públicos |
| Equipe de 2 pessoas sobrecarregada nos meses 1 a 6 | Alta | Médio | Alertas por severidade, silêncio fora de horário exceto S1, minutas por IA |
| Questionamento eleitoral ou jurídico do uso | Baixa | Alto | RN-08, parecer jurídico antes da fase 3 |
| Post automático errado ou fora de hora (ex.: post positivo durante uma tragédia) | Média | Alto | Aprovação registrada, botão de pausa geral, bloqueio de A2 e A3 em alerta de crise, limites por dia |
| Token de conta expirado ou acesso revogado, fila para de postar | Média | Médio | Renovação automática, aviso 7 dias antes, alerta imediato de falha |
| Atraso na liberação de acesso às APIs (revisão de app da Meta e de outras plataformas) | Alta | Médio | Pedir acesso na semana 1; usar as contas do cliente como testadoras do app enquanto a revisão corre; nível A0 como plano B |
| Conta oficial restringida pela plataforma por comportamento automatizado | Baixa | Alto | Só APIs oficiais, limites de volume, nada de resposta automática em massa |
| Escopo de automação pressiona o orçamento das fases 1 e 2 | Alta | Médio | Na fase 2 só Meta, card e legenda no nível A1; o restante vai para a fase 3 |

---

## 14. Pendências e perguntas para validação

| # | Pendência | Quem decide | Impacto se não decidir |
| --- | --- | --- | --- |
| P1 | Função do Tiago Pinheiro (vinda da conversa) | Comercial | Papéis iniciais e quem faz triagem na fase 1 |
| P2 | Nome do aprovador do cliente (capa ainda com "[nome do secretário]") | Cliente | Fluxo de aprovação não funciona sem aprovador |
| P3 | Divergência de R$ 25 mil contra R$ 18 mil na fase 2 do canal (deck de 11 slides antigo) | Comercial | Não afeta o sistema; afeta o contrato. Recomendo retirar o deck antigo de circulação |
| P4 | Valor da fase 3 do monitoramento | Comercial, com custos da seção 9.4 | Sem ele, não há sustentação nem radar completo |
| P5 | ~~Nome exibido do produto~~ Resolvido: **A SALA** | — | — |
| P6 | Mapear os nove papéis e os três sob demanda da página externa para os papéis da seção 4 | Coordenação | Permissões da fase 2 do canal |
| P7 | Mensageiro corporativo para alertas | Cliente | Alertas ficam só no e-mail e no navegador |
| P8 | Base legal LGPD e regras eleitorais aplicáveis | Jurídico do cliente | Bloqueia a fase 3 |
| P9 | Escolha do provedor de social listening | Head de Dev e comercial | Bloqueia RF-103 na semana 1 |
| P10 | Lista inicial de fontes, termos e temas sensíveis | Coordenação e cliente | Bloqueia a semana 1 |
| P11 | Local da sala, TVs e rede | Cliente | Bloqueia a semana 5 |
| P12 | Meta de tempo de resposta para casos críticos (proposta: 4 h) | Comercial e cliente | Hoje só existe a promessa de 24 h |
| P13 | Quais contas oficiais serão conectadas e quem do cliente autoriza o acesso (administrador das páginas) | Cliente | Sem isso não há postagem automática; tudo fica no nível A0 |
| P14 | Nível de automação de cada tipo de peça (A0 a A3) e se o cliente aceita aprovação por modelo | Coordenação e cliente | Sem A2, toda peça depende da aprovação do cliente, o que limita o volume |
| P15 | Guia de estilo, modelos visuais e acervo de imagens do cliente | Cliente | Cards saem com modelo genérico |
| P16 | Precificação da automação: incluída na fase 3 ou cobrada como módulo | Comercial | O valor atual das fases 1 e 2 não previa postagem automática |
| P17 | Atualizar para A SALA os materiais que ainda citam "Sala de Guerra": decks, página externa e o vídeo (falas 2 e 7 da locução e título final) | Comercial | Nome antigo continua circulando com o cliente |

---

## 15. Próximos passos

1. Validar este PDR com a coordenação editorial e o comercial (P1 a P5, P12).
2. Reunião com o cliente para P2, P7, P8, P10 e P11.
3. Cotar provedores de redes (P9) e fechar o preço da fase 3 (P4).
4. Iniciar a fase 1 com a lista de fontes e termos aprovada.

---

### Anexo A · Glossário

| Termo | Significado |
| --- | --- |
| Menção | Qualquer matéria, post ou comentário público que cite um termo monitorado |
| Caso | Conjunto de menções que pede ação da equipe |
| Minuta | Rascunho de resposta gerado por IA e revisado por pessoas |
| Fato | Informação positiva verificável, com fonte, usada em respostas e no programa |
| Índice de risco | Número de 0 a 100 que indica quanto um tema ou município merece atenção agora, com a explicação dos sinais |
| Modo sala | Visualização em tela cheia para as TVs da sala |
