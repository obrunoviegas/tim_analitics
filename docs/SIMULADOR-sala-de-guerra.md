# Simulador da plataforma Sala de Guerra

Protótipo navegável do PDR (`docs/PDR-sala-de-guerra.md`), com **dados fictícios**. Nada é coletado nem postado de verdade: veículos, perfis, pessoas, fatos e números são inventados. Os municípios são reais apenas para posicionar os pinos no mapa de Minas.

## Como rodar

```bash
bun install
bun run dev
```

Abra `http://localhost:5173/sala-de-guerra`. O modo sala abre pelo menu ("Modo sala (4 telas)") ou em `/telao`; `/telao?tela=1` a `?tela=4` mostra uma tela por TV. Tecla **D** liga o modo discreto.

## O que dá para simular

| Tela | O que mostra | Requisitos do PDR |
| --- | --- | --- |
| Painel | Volume por hora e sentimento, mapa, últimas menções, prazos de 24 h, temas sensíveis | M7 |
| Caixa de entrada | Menções chegando em tempo real, classificadas por tema, sentimento e município; correção humana; abrir caso, triar, marcar como pauta positiva | M1, M2, M3 |
| Casos e respostas | Fluxo completo: minuta por IA (simulada) com fatos citados, checagem fato a fato, aprovação do cliente, postagem automática e histórico | M4 |
| Fatos e pautas | Banco de fatos com fonte, cadastro, criação de peças e pauta do próximo episódio do programa | M5, M6 |
| Criação e postagem | Níveis A0 a A3, contas oficiais, grade (revisão, cliente, agendado, postado) com cards gerados, métricas, respostas automáticas a comentários | M11 |
| Radar de risco | Índice de 0 a 100 por tema e município, com a explicação de cada sinal, e calendário de eventos sensíveis | M8 |
| Relatório e auditoria | Indicadores do período, sentimento por tema, trilha de auditoria e exportação em CSV | M9, M10 |
| Modo sala | As 4 telas: noticiário, painel, mapa de Minas e redes sociais | M7 |

Controles no topo: ritmo de chegada de menções, pausar coleta, **Simular crise** (rajada de menções negativas sobre um tema e município), **Pausa geral** das postagens e reinício. O seletor "Ver como" troca o papel (coordenação, jornalista, social media, aprovador do cliente) e libera os botões de cada um.

## Roteiro sugerido para a demonstração

1. Painel: mostrar o volume, o mapa e os temas sensíveis.
2. Clicar em **Simular crise** e ver o alerta S1, o pino pulsando no mapa e o tema subindo no radar.
3. Caixa de entrada: abrir caso na menção do topo.
4. No caso: gerar minuta, enviar para checagem, marcar os fatos, enviar ao cliente.
5. Trocar "Ver como" para Aprovador do cliente e aprovar: a resposta entra na fila e é postada em segundos.
6. Fatos e pautas: "Criar peças" em um fato; em Criação e postagem, revisar e ver a peça ir para a grade e ser postada.
7. Abrir o modo sala ao lado para mostrar as 4 telas acompanhando tudo.

## Limites do protótipo

- Estado em memória: recarregar a página reinicia a simulação. O modo sala aberto pelo menu espelha a janela principal; aberto direto pela URL, roda uma simulação própria.
- IA, coleta, alertas e postagens são simulados no navegador; não há backend.
- O contorno de Minas é aproximado.
