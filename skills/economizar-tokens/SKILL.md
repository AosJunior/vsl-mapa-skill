---
name: economizar-tokens
description: Roteador de modelo e esforço e regras de sessão enxuta para qualquer trabalho com vários passos ou agentes (vídeo, deck, pesquisa, código). Use antes de lançar agentes, ao montar um workflow, quando o Junior pedir para economizar tokens ou rotear modelos, e ao informar o custo de uma sessão.
---

# /economizar-tokens

O custo de uma peça vem de três lugares: a conversa que relê tudo a cada turno, o modelo caro fazendo trabalho
mecânico e o retrabalho de gosto. Esta skill ataca os três. Ela generaliza o que foi medido na `/black-motion`
(`kit-video/skills/black-motion/referencias/orquestracao.md`); numa peça de vídeo, o detalhe de lá continua valendo.

## 1. Roteador de modelo e esforço

Quem lança um agente não escolhe caso a caso: acha a linha do trabalho e passa `model` e `effort` no lançamento.

| O trabalho é | Modelo | Esforço | Exemplos |
|---|---|---|---|
| um comando ou script que já existe | nenhum agente: quem orquestra roda | — | check, render, medidas, build, testes |
| mecânico, com laço e conferência | Haiku | low | baixar, cortar, transcrever, recortar, folha de quadros, renomear |
| mecânico que gasta crédito ou escolhe entre opções | Sonnet | medium | voz e alinhamento, montar projeto, mixagem, decupagem |
| repetição de um padrão já aprovado (fora de motion); pesquisa; som | Sonnet | high (pesquisa: medium) | slide de um modelo pronto, fatos, trilha, efeitos |
| motion, toda cena (nova ou repetida) | Opus 5.5 (`model: "opus"`) | high | gancho, cena simples, cena com gráfico ou componente novo |
| novo e difícil fora de motion | Opus 5.5 | high | desenho de sistema, componente novo |
| julgar o trabalho de outro | Opus 5.5 | medium, sempre | crítica de roteiro, revisão de olhos novos antes da entrega |

- **Motion é sempre Opus 5.5 e revisão é sempre medium** (Junior, 16/11/2026: «Trabalho de Motion precisa ser opus
  5.5 revisão não precisa ser max, sempre medium»). Vale sobre a tabela da black-motion, que ainda manda cena simples
  ao Sonnet e a revisão final em max.
- O modelo da conversa (o mais caro) planeja, decide, escreve os briefings e julga. Não executa.
- Agente que falha duas vezes na mesma coisa não é retomado: abre-se um novo, um degrau acima (Haiku → Sonnet →
  Opus), com o briefing dizendo o que já foi tentado.
- Abrir um agente tem piso de 50 a 80 mil tokens (cerca de US$ 0,01 no Haiku, 0,18 no Sonnet e 0,35 no Opus, medido em
  10/11/2026). Tarefa de três ou quatro comandos não ganha agente.

## 2. Quem acorda é uma conversa pequena

Cada agente que termina acorda quem o lançou, e esse turno relê a conversa inteira de quem lançou.

- **Mais de 5 agentes numa área:** a sessão principal lança **um orquestrador da área** (Opus high em motion ou
  desenho; Sonnet high em som ou mecânico), e ele lança os agentes pelo roteador, julga e devolve até 15 linhas.
- **Um ou dois agentes:** a sessão lança direto.
- Etapas independentes saem juntas, no mesmo turno. O paralelo encurta o relógio; o que baixa o custo é ser pequena a
  conversa de quem é acordado.
- A revisão de olhos novos é lançada pela sessão principal, nunca por quem fez. Um revisor só, no fim.

## 3. Sessão enxuta

O que entra na conversa principal é relido em todos os turnos seguintes.

- A sessão lê o `README.md` da peça, o roteiro, os resumos dos agentes e a saída curta dos comandos (`| tail -5`).
- Não abre na conversa: composição, quadro, folha de contato, log de render, transcrição inteira, página de pesquisa.
  Quem olha é o agente dono ou o revisor. A prévia abre para a pessoa no QuickTime, fora do contexto.
- Todo briefing pede o retorno curto: «em até N linhas, sem colar código». O relatório completo fica no disco.
- O estado mora no `README.md` da peça (passo atual, arquivos vigentes, decisões com a frase da pessoa, o que falta).
  Trabalho longo anda numa conversa por fase, retomada pelo README.

## 4. Menos retrabalho

- Pedido completo («edita tudo») começa com as perguntas de gosto numa mensagem só, antes de qualquer agente.
- Prancha parada ou piloto curto antes de produzir tudo: o padrão se aprova barato e o resto repete o aprovado.
- Um render final. Correção pequena se faz na hora, por busca, sem agente e sem versão intermediária.
- Teto por agente: uns 40 turnos. Passou de 60 chamadas ou de 250 mil tokens de contexto médio, na próxima vez o
  trabalho se divide ou vira script.

## 5. Briefing de agente

Autocontido, nesta ordem: o pedido nas palavras da pessoa · a tarefa · o que ler antes (caminhos, não cópias) · de
que arquivos ele é dono · regras e limites (disco, crédito, o que não tocar) · o que devolver e em quantas linhas.
Um dono por arquivo; quem só renderiza trabalha numa cópia.

## 6. Custo

No fim de cada fase, some o `usage` ponderado (entrada, cache e saída) por área e informe em US$:
`python3 kit-video/skills/black-motion/scripts/custo_sessao.py <id-da-sessão>`. Anote no `README.md` da peça.
Contagem de tokens de subagente sozinha subestima o custo em até 100 vezes; não use esse número.
