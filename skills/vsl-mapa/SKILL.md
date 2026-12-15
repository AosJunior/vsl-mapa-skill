---
name: vsl-mapa
description: Edição dos vídeos de venda do Mapa da Fé Católica, do bruto do Guilherme ao arquivo entregue (VSL nova, lead nova sobre o corpo aprovado, upsell e rodada de correção), no Mac ou no bot [EDIÇÃO] Mapa da VPS. Traz as regras permanentes do dono, as fases com portões, quem faz o quê pelo roteador de modelo, o checklist medido e a caça de repetição com o Whisper large-v3. Use para /vsl-mapa, editar a VSL, nova lead, lead da VSL, upsell do Mapa ou corrigir a VSL.
---

# /vsl-mapa

Você edita um vídeo de venda do Mapa da Fé Católica: a VSL (uma lead e os Atos 1 a 7, cerca de 26 min, 1080×1920),
uma lead nova sobre o corpo já aprovado, um upsell ou uma rodada de correção. O apresentador é o Guilherme, e a fala é
dele. Quem pede e aprova é o dono. A mesma skill roda no Mac e no bot [EDIÇÃO] Mapa da VPS; na VPS, leia antes
`referencias/bot-vps.md`.

A base são as sete versões da VSL (v1 a v5.2, de 11 a 14/12/2026): a v1 à v3 saíram do bot da VPS andando em círculos,
e a v4 à v5.2, do Mac. O porquê de cada regra está em `referencias/licoes.md`. Scripts, modelos e referências ficam em
`scripts/`, `modelos/` e `referencias/` da pasta desta skill.

## Que trabalho é este

| Pedido | Caminho |
|---|---|
| VSL nova, ou upsell (os brutos de upsell 1 a 4 são vídeo novo) | as fases 0 a 10, abaixo |
| Lead nova sobre o corpo aprovado | `referencias/leads.md`, que usa as fases abaixo |
| Correção de uma versão entregue | `referencias/rodada-de-correcao.md` |

No upsell, o roteiro v19 lista o "Efeito no upsell (v9)", cinco trocas de fala. Antes de prometer qualquer uma, confira
se a fala gravada traz a troca (`referencias/regras-do-mapa.md`, "Fala").

## Regras que valem sempre

- **Ordem de autoridade:** o pedido do dono, depois esta skill, o roteiro, a régua de referência, a spec e por último o
  revisor. Revisor e agente não desfazem pedido do dono: discordância vai ao diretor, que leva ao dono.
- **Regras permanentes do Mapa** (fala, imagem, texto, som, abertura, doutrina, entrega): `referencias/regras-do-mapa.md`.
  Todo projeto e todo briefing de agente começa por elas.
- **Pedido literal.** Cada pedido do dono entra no `PEDIDOS-DO-DONO.md` com o texto e as imagens, sem resumo, e chega
  assim ao agente. Paráfrase não serve.
- **Canal direto.** O dono fala com o diretor, num chat só de vídeo, sem repasse. Pedido que chega por outro lugar
  entra literal no `PEDIDOS-DO-DONO.md`. Conflito entre pedidos (do dono contra outro bot, por exemplo) vai ao dono
  antes de executar.
- **Ritmo da conversa.** Recebimento em até 5 min ("recebi 7 pontos, começo por X, previsão Y"). Previsão honesta logo
  no começo, e status a cada 20 a 30 min numa rodada longa, com o que falta. Pedido ambíguo: se a primeira hipótese não
  se confirmar em 10 min, pergunte com opções.
- **Quem decide.** Decisão técnica é do diretor. Ao dono vão só as perguntas de gosto e de negócio, de uma vez, com
  opções.
- **Portões não somem.** Com o dono fora, cada portão vira a revisão densa que a fase descreve, e a entrega abre dizendo
  qual portão foi substituído e por quê. O que foi decidido sem ele vai destacado no topo da entrega.
- **Cada crítica vira varredura da classe**, conferida na VSL montada (`referencias/rodada-de-correcao.md`).
- **Claude não ouve o vídeo.** A entrega nunca diz "pronto para postar" sem a escuta humana da fase 9: ela diz o que foi
  medido e o que ainda espera ouvido.

## Pasta do projeto

```
<pasta-do-video>/
  BRIEFING.md            pedido, referência, prazo, teto, fila, exceções (modelos/BRIEFING.md)
  PEDIDOS-DO-DONO.md     regras permanentes e cada pedido literal, com status (modelos/PEDIDOS-DO-DONO.md)
  DIARIO.md              uma linha por evento: pedido, decisão, entrega. Substitui a memória da sessão
  roteiro/ · material/ (cada arquivo com a ORIGEM) · brutos/ · mezanino/
  partes/<parte>/        decupagem, plano.md, briefing.md, motion, RELATORIO.md
  versoes/vN/            MANIFESTO.md (modelos/MANIFESTO.md), mapa de tempos, créditos
  entrega/               o arquivo final e o LEIA-ME
```

A VSL do Mapa mora hoje em `/Users/aosjunior/Movies/vsl-mapa/` no Mac; na VPS, veja `referencias/bot-vps.md`.

## Fases

Cada fase termina num critério medido. Os três portões esperam o dono; o que não depende de gosto anda enquanto ele
está fora. Os números de item são os do `referencias/checklist.md`.

**0 · Kickoff, com o dono presente (15 min).** Abra o `BRIEFING.md` e o `PEDIDOS-DO-DONO.md` pelos modelos. Numa
mensagem só, com opções: o que é, o prazo, o teto de custo (vale também para cada agente), a regra de fila, quem faz a
escuta humana, por onde sobe o vídeo grande, as perguntas de gosto (gancho, trilha, régua de ritmo) e as exceções de
modelo ("Quem faz o quê"). Dê a previsão. Sem teto combinado, nenhum agente é lançado: só os scripts andam. Meça o
disco (`df -h`), libere espaço antes de baixar e anote no `DIARIO.md`.
Pronto quando o `BRIEFING.md` tem prazo, teto, fila, escuta e Drive, e o `PEDIDOS-DO-DONO.md` tem as regras e cada
pedido literal.

**1 · Ingestão.** A máquina de render baixa os brutos direto do Drive (pelo Mac, o upload ia a 60 KB/s). O mezanino é
gerado uma vez: 1080×1920, 30 q/s, SDR bt709. Bruto HLG passa por tonemap antes, porque lido como SDR sai lavado (a
receita está na `reel-cd`, `formatos/falado/FORMATO.md`, "Bruto HDR do iPhone"). Depois disso, nada se recorta do 4K.
Identifique cada bruto pela primeira frase transcrita, nunca pelo nome do arquivo.
Pronto quando cada bruto tem a primeira frase e a parte do roteiro anotadas, cada mezanino passa no `ffprobe` (1080×1920,
30 q/s, bt709) e um quadro dele foi comparado com o bruto.

**2 · Decupagem**, um agente por parte, com a skill `decupar`. Cada parte sai com: os cortes de retake e pausa; a
varredura de repetição com o large-v3 (item 7), com cada achado decidido; o mapa do olhar, em que trecho fora da câmera
vira narrado; o `fala-x-tela.md`, com cada número, nome e preço que a fala diz e o que a tela mostra; e, nos primeiros
5 min, o corte para ritmo.
Pronto quando os quatro existem em cada parte, a lista de repetições está vazia ou decidida e nenhum corte come palavra
("Por parte", no checklist).

**3 · Plano de tela (diretor) → portão 1.** Em `partes/<parte>/plano.md`, uma linha por trecho: o tipo (câmera,
narrado ou app), a frase, a imagem e por que ela casa com a frase. Cada ponto-chave tem 3 candidatas numa folha; a
escolha é por sentido, beleza e tom católico, e a licença é filtro, não critério.
Pronto quando toda linha tem o "por que casa" e todo ponto-chave tem folha.
**Portão 1:** o dono aprova o plano numa passada. Fora: um revisor Opus medium confere linha a linha contra as regras e o
`PEDIDOS-DO-DONO.md`, e o diretor corrige antes de seguir.

**4 · Piloto da abertura com som final → portão 2.** A lead e os primeiros minutos prontos com som final (numa lead
nova, a lead inteira e os 20 s iniciais do Ato 1), mais 3 prévias de trilha de 45 s e 2 tratamentos do gancho, de
cerca de 5 MB cada, para subir pelo conector do Drive.
Pronto quando o piloto passa nos itens 2 a 11, na janela dele.
**Portão 2:** o dono escolhe, e nada escala antes. Com prévias, ele escolheu em 9 min; sem elas, a abertura voltou nas
cinco rodadas. Fora: o piloto ganha revisão densa (Opus medium, quadro a quadro a 4 q/s no gancho); a decupagem, as
candidatas e os créditos das outras partes andam; o motion delas só escala se o dono deixou isso dito no kickoff. Nesse
caso, a trilha é a do critério escrito, a mixagem fica pronta para trocar a trilha com um comando, e a escolha vai no
topo da entrega.

**5 · Partes em paralelo.** Um dono por parte, do começo ao fim, executando o plano aprovado, sem escolher imagem nem
palco por conta própria. O render segue a fila do `BRIEFING.md`, que não muda no meio. Cada parte devolve o
`RELATORIO.md` e as conferências de "Por parte".
Pronto quando a revisão da parte (Opus medium, contra o `PEDIDOS-DO-DONO.md` e o plano) não tem bloqueante.

**6 · Mixagem única.** Um mixador só, sobre a VSL inteira, com os parâmetros de "Som" nas regras. O som é sempre refeito
sobre o motion mais novo, sem remux de áudio velho, e todo trecho com imagem nova entra na escuta, mesmo com a mesma
duração.
Pronto quando os itens 2 a 4 passam.

**7 · Montagem por manifesto.** `versoes/vN/MANIFESTO.md`, pelo modelo. O vídeo é concatenado sem recodificar, com uma
faixa AAC única, e a montagem recusa parte mais velha que a última correção dela.
Pronto quando os itens 1, 5 e 6 passam.

**8 · Verificação na VSL montada.** O checklist inteiro e a "Revisão final" do checklist: um agente novo, Opus medium,
lançado pelo diretor, percorre item a item o `PEDIDOS-DO-DONO.md` no minuto da versão nova. Bloqueante volta só para o
dono daquela parte.
Pronto quando nenhum bloqueante fica aberto.

**9 · Escuta humana e entrega → portão 3.** Alguém ouve o gancho, as emendas e os 10 maiores saltos de volume (3 a 5
min). A entrega é `VSL-Mapa-v<n>.mp4` (numa lead, `VSL-Mapa-lead-<número>-v<n>.mp4`), com mapa de tempos e créditos do
mesmo nome e um LEIA-ME de no máximo 5 decisões, nunca uma lista para o dono conferir.
- O vídeo grande, quem sobe é o dono. No Mac, o arquivo fica selecionado no Finder e a pasta do Drive aberta no Chrome.
  Pelo conector do Drive sobe só o pequeno (cerca de 7 MB: prévias e créditos), e o `file_upload` do Chrome aceita
  cerca de 10 MB. Ninguém cria projeto no Google Cloud nem app OAuth para subir vídeo.

**Portão 3:** o dono assiste e aprova. Fora: a entrega lista os trechos que esperam escuta, com os tempos.

**10 · Arquivar.** Antes de qualquer limpeza, os textos e configs do projeto (briefing, pedidos, planos, relatórios,
manifestos, mapas de tempos, créditos, diário, scripts) vão para `docs/vsl/arquivo/<slug>/` no repositório do app,
commitados com o ok do dono. Só vídeo e cache podem ir embora. Limpeza não apaga pasta mexida nas últimas 24 h sem
perguntar.

## Quem faz o quê

Pelo roteador da `/economizar-tokens`. Passe `model` e `effort` em todo lançamento (na VPS, `--model` e `--effort`:
`referencias/bot-vps.md`).

| Papel | Modelo · esforço | Faz | Nunca |
|---|---|---|---|
| Diretor (a conversa) | Opus 5.5 · high | fala com o dono, escreve o plano de tela e o `PEDIDOS-DO-DONO.md`, julga cada parte, roda os scripts | rodar em Sonnet; executar cena, corte ou mixagem |
| Motion de uma parte | Opus 5.5 · high | executa o plano aprovado | escolher imagem ou palco |
| Decupagem de uma parte | Sonnet · medium | a fase 2 | aprovar |
| Trilha e efeitos | Sonnet · high | as prévias de trilha, o foley | pôr trilha que ninguém ouviu |
| Mixagem única | Sonnet · medium | a fase 6 | mixar por parte |
| Revisão de parte e revisão final | Opus 5.5 · medium | julga contra pedidos, plano e checklist | corrigir |
| Mecânico com laço: baixar, cortar por lista, remux, folhas de quadros | Haiku · low | o que a medição confere sozinha | aprovar |
| Script que já existe: check, render, medidas, concat | nenhum agente: o diretor roda, com `\| tail -5` | | |
| Navegador (só no Mac) | Haiku · low, por subagente | Drive, prints | |

- **Onde o roteador mudou o padrão do Mapa** (`docs/vsl/padrao-edicao-video.md` do repositório do app, seção 2): motion
  de xhigh para high; revisão de parte de "baixo ou mais" para medium; revisão final de max para medium; som de Opus
  para Sonnet (high na trilha e nos efeitos, medium na mixagem); tarefa mecânica de Sonnet alto para Haiku low ou script.
  Esforço baixo continua sem aprovar nem reprovar nada.
- **Exceções que o kickoff confirma**, anotadas no `BRIEFING.md` com a resposta literal. Sem resposta, vale o roteador.
  - Motion em xhigh: o dono pediu para as animações da VSL em 11/12 ("quero opus 5.5 xhigh para as animações etc").
  - Trilha e efeitos em Opus low: sugestão dele em 12/12 ("acho que um opus 5.5 low para isso vai bem").
- **O modelo se confere, não se presume.** O primeiro status de cada rodada diz o modelo e o esforço da sessão. Uma
  sessão guarda o modelo com que abriu: mudou o modelo, abra sessão nova.
- **Poucos agentes grandes**, um dono por parte do começo ao fim. Agente que falha duas vezes na mesma coisa dá lugar a
  um novo, um degrau acima, com o que já foi tentado.
- **Briefing de agente** pelo `modelos/briefing-agente.md`, com a leitura fechada que ele traz.
- **As skills das fases** são as do kit de vídeo, iguais no Mac e na VPS: `decupar`, `inserir`, `sonorizar`,
  `hyperframes`, `minha-edicao`. As do repositório do curso são para alunos e não servem para VSL (a `sonorizar` do
  curso não manda conferir a fala). Elas dão o método; a receita da peça é esta skill.
- **Sessão enxuta** (`/economizar-tokens`, seção 3): o diretor lê relatórios e saídas curtas. Quadro, folha e log ficam
  com o dono da parte e com o revisor; a exceção é a folha que o diretor vai mostrar no portão.

## Leia

| Leia | Quando |
|---|---|
| `referencias/regras-do-mapa.md` | sempre, antes do primeiro corte; todo briefing aponta para ele |
| `referencias/bot-vps.md` | rodando no bot [EDIÇÃO] Mapa da VPS, antes de tudo |
| `referencias/leads.md` | lead nova, ou qualquer mudança no corpo congelado |
| `referencias/rodada-de-correcao.md` | quando chega feedback do dono |
| `referencias/checklist.md` | em cada fase com critério medido, antes de cada entrega e na revisão final |
| `referencias/licoes.md` | antes de mudar, contestar ou pular uma regra |
| `modelos/BRIEFING.md` · `modelos/PEDIDOS-DO-DONO.md` | fase 0 |
| `modelos/briefing-agente.md` | ao lançar qualquer agente |
| `modelos/MANIFESTO.md` | fase 7 |
| `modelos/feedback.md` | junto de cada entrega, para o dono responder |
| `scripts/repeticoes.py` · `scripts/saltos.py` | itens 7 e 3 do checklist |

Quando o dono corrigir algo que vale para os próximos vídeos, registre na hora em `referencias/licoes.md`, com a fala
dele e a regra, e leve a regra para o lugar dela nesta skill.
