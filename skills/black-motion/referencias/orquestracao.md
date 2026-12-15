# Orquestração

Como a /black-motion distribui o trabalho: quem entra em cada passo, o que vai no briefing de um agente, quem é dono
de cada arquivo e como os agentes conversam. Na produção-base, a sessão principal executou tudo: 4 compactações e
nenhuma prévia para a pessoa (`licoes.md`, item 1).

## Papéis

- **Sessão principal**: conversa com a pessoa, decide, colhe os 5 sins, escreve `briefing.md`, `roteiro.json` e o
  `README.md` da peça, lança os agentes e abre as prévias. À mão, só ajuste de uma linha achada por busca. Ela lê pouco
  («Sessão enxuta») e anda numa conversa por fase («Uma conversa por fase»).
- **Agentes**: executam e devolvem o resumo e os caminhos. Quem fala com a pessoa e abre arquivo para ela é a sessão
  principal.
- **Orquestrador de área**: um agente novo que toca uma área inteira (motion, som) no lugar da sessão principal.
  Lança os agentes da área, julga o que voltou e devolve um relatório curto («Orquestrador por área»).

## Orquestrador por área

Cada agente que termina acorda quem o lançou, e esse turno relê a conversa inteira de quem o lançou. Com a sessão
principal lançando tudo, ela acorda dezenas de vezes com a conversa mais cheia da peça: numa novela de 80 s com 23
agentes, foram 157 chamadas com cerca de 370 mil tokens de contexto médio, um terço do custo (10/11/2026). Por isso a sessão
principal lança **um orquestrador por área**, e é ele quem lança os agentes da área:

| Nível | Quem | Abre | Devolve |
|---|---|---|---|
| Sessão principal | o modelo da conversa | `README.md`, `roteiro.json` e o relatório de cada área | as decisões, os sins da pessoa e o registro |
| Orquestrador de área | um agente novo por área | o briefing da área e o que é dela: composições, quadros, folha de contato, logs | relatório de até 15 linhas |
| Agente | o modelo e o esforço do roteador (abaixo) | o briefing dele | resumo de até 10 linhas, para o orquestrador |

Quem acorda a cada agente terminado passa a ser o orquestrador, com uma conversa nova e pequena, que é onde o modelo
trabalha melhor. A sessão principal recebe um relatório por área. Rodar em paralelo encurta o relógio; o que baixa o
custo é ser pequena a conversa de quem é acordado.

| Área | Passos | Orquestrador | Lança | Para e devolve |
|---|---|---|---|---|
| Fatos e voz | 1 e 3 | nenhum: são dois agentes, a sessão lança | Pesquisa · Voz | — |
| Motion | 4 a 7 | Opus, high | Projeto, Gancho, Som do piloto (que segue como Trilha), Prévia do piloto, cenas, Render | no piloto do gancho, para a aprovação; depois, no render do passo 7 |
| Som | 8 e 9 | Sonnet, high | Efeitos, Trilha se faltou, Mixagem | nas quatro medidas da entrega |
| Revisão | 10 | nenhum: um agente só, lançado pela sessão | Olhos novos | — |

- **Área de um ou dois agentes não ganha orquestrador.** Abrir um agente custa antes de ele trabalhar: 50 a 80 mil
  tokens de sistema e ferramentas (medido em 10/11/2026: cerca de US$ 0,01 no Haiku, 0,18 no Sonnet e 0,35 no Opus).
- **O orquestrador julga.** Abre os snapshots e a folha de contato que os agentes apontaram, manda a correção ao dono
  e só devolve o que passou. O que ele não fechou vai no relatório como pendência, com o caminho.
- **Comando pronto, ele mesmo roda** (`check`, render, medidas), com a saída curta. Não abre agente para um comando.
- **No ponto de aprovação ele para** e devolve o caminho da prévia. A sessão mostra à pessoa e manda a resposta ao
  mesmo orquestrador por `SendMessage`. Depois de duas retomadas ou de umas 60 chamadas, a sessão abre outro, que
  retoma pelo `README.md` e pelo relatório do anterior.
- **O relatório completo fica no disco**, em `sequencia/revisao/area-<área>.md`; na conversa vão as 15 linhas. A
  sessão principal copia para o `README.md` o que muda o estado.
- **Olhos novos é da sessão principal.** Quem revisa não pode ter sido lançado por quem fez.
- **Gasto e chave ficam em cima.** O sim da pessoa e o teto de crédito chegam no briefing da área; o orquestrador não
  pede nada à pessoa e não abre arquivo de chave.
- O briefing da área segue `modelos/briefing-area.md`, e os agentes dela continuam com `modelos/briefing-cena.md`,
  `modelos/briefing-som.md` e o esqueleto de «Briefing autocontido».

Peça curta, de até 5 agentes, pode ficar sem esse nível: a sessão lança direto, como na tabela «Quem entra em cada
passo». O aninhamento foi provado em 10/11/2026 (um agente abriu dois, cada um no modelo pedido); uma peça inteira
ainda não rodou assim. Na primeira, meça com `scripts/custo_sessao.py`, que soma o custo por área, e anote aqui.

### Roteador de modelo e esforço

O orquestrador não escolhe modelo caso a caso: lê a linha do trabalho e passa `model` e `effort` no lançamento.

| O trabalho é | Modelo | Esforço | Exemplos |
|---|---|---|---|
| um comando ou script que já existe | nenhum agente: quem orquestra roda | — | `check`, render, `ancorar.py`, `mixar.py`, medidas |
| mecânico, com laço e conferência | Haiku | low | baixar, cortar, transcrever, recortar, folha de quadros |
| mecânico que gasta crédito ou escolhe take | Sonnet | medium | voz e alinhamento, projeto, mixagem |
| repetição de um padrão aprovado; pesquisa; som | Sonnet | high (pesquisa: medium) | cena simples, fatos, trilha, efeitos |
| novo e difícil | Opus | high | gancho, cena com gráfico ou componente novo |
| julgar o trabalho de outro | Opus | high; max só nos olhos novos | crítica de roteiro, revisão do passo 10 |

Agente que falha duas vezes na mesma coisa não é retomado: um agente novo, um degrau acima (Haiku → Sonnet → Opus),
recebe o briefing com o que já foi tentado.

## Quem entra em cada passo

Com orquestrador por área, quem lança os agentes dos passos 4 a 9 é o orquestrador da área, não a sessão. Agentes na
mesma célula, separados por «·», rodam em paralelo.

| Passo | Agentes | Esforço | É dono de | Devolve |
|---|---|---|---|---|
| 1 | Pesquisa de fatos (`model: "sonnet"`) | medium ou high | `fatos-verificados.md` | os fatos com fonte e data; o que ficou sem fonte |
| 2 | Nenhum: a sessão escreve. Se a pessoa pedir opções, até 3 roteiristas · 2 juízes, e o fluxo termina no julgamento | high | `roteiro.json` (sessão) | os rascunhos e as notas dos juízes |
| 3 | Voz | medium | `brutos/narracao/` | as amostras; o take escolhido (um só, do roteiro inteiro); a validação do alinhamento |
| 4 | Projeto | medium | o projeto montado: `index.html` com uma janela por cena, um `compositions/<cena>.html` por cena (de `modelos/cena.html`), `assets/legenda-grupos.js`, `briefings/_regua.md` | o resultado do `check` |
| 5 | Gancho (Opus) · Som do piloto | high · high | `compositions/gancho.html` · `sequencia/som/` | batidas e snapshots · trilha editada, `eventos/gancho.json`, `mix.json` |
| 5 | Prévia do piloto, depois dos dois | low | a cópia do projeto | o caminho da prévia com som |
| 6 | Um agente por cena: Opus na cena com gráfico ou componente novo, Sonnet na simples · Trilha (o Som do piloto, continuado) | high | `compositions/<cena>.html`, `assets/<cena>/`, o bloco da cena em `assets/roletas.js` · `sequencia/som/trilha/` | as batidas com tempo; os snapshots; o que ficou pendente |
| 7 | Render | low | `sequencia/motion/renders/`, `sequencia/previas/numeros/` | o caminho, a duração e os quadros dos números |
| 8 | Efeitos · Trilha, só se não terminou no passo 6 (agente novo, pela planta) | high | `sequencia/som/trilha/` · `sequencia/som/eventos/`, `sequencia/som/sons/` | a planta e a trilha editada · os eventos e a saída do `efeitos.py` |
| 9 | Mixagem | medium | `sequencia/som/mix.json`, a entrega em `sequencia/exports/` | as quatro medidas, na entrega |
| 10 | Olhos novos: um agente que não fez nenhum passo | max | nada na peça | a lista de `revisao.md` |
| 11 | Nenhum: a sessão entrega | — | `creditos.md`, `README.md` | — |

- A trilha só depende da narração e dos blocos, então começa cedo e chega pronta à mixagem.
- Os efeitos dependem das cenas: o agente Efeitos lê as batidas que os agentes de cena devolveram e os
  `compositions/<cena>.html`.
- O `index.html` fecha no fim do passo 4, já com a janela e o arquivo de cada cena. No passo 6 ninguém mexe nele: cada
  agente de cena edita só o próprio `compositions/<cena>.html`, e o `check` passa durante todo o trabalho.
- O dono pode mudar de um passo para outro (o `mix.json` passa do Som do piloto para a Mixagem). O briefing do novo
  dono diz isso, e o anterior não mexe mais no arquivo.

## Filme Apple: agentes por ato

Com a linguagem de `referencias/regua-visual.md` («Filme Apple»), o passo 6 muda de unidade: **um agente por ato**, não por
cena. Um ato junta várias cenas num plano só (no Reel das pistas, 4 atos de 15 a 29 s), e `compositions/<ato>.html`
substitui os `compositions/<cena>.html`. Prefixo próprio de id e classe por ato (`a2-`, `a3-`) evita colisão.

1. **Ato de referência primeiro.** Um piloto curto (15 s no Reel das pistas) feito por um agente em high, com as cinco
   direções do filme Apple, vai à pessoa. Para escolher as direções, uma pergunta só, de múltipla escolha (plano só,
   vidro, tipografia de keynote, 3D, respiro, fundo), e o piloto ao lado da versão anterior, na mesma tela. Aprovado, os outros atos o copiam: mesma receita de vidro, mesma luz, mesma
   escala tipográfica, mesmo ritmo. O briefing aponta `referencias/exemplos/filme-apple-ato.html` e o piloto aprovado.
2. **Atos em paralelo**, cada agente dono só do seu `compositions/<ato>.html`, de `assets/<ato>/` e do bloco do ato no
   `roletas.js` (Edit pontual). O `index.html` e a legenda ficam com a sessão, que monta o index.
3. **Contrato de emenda entre atos.** Em cada fronteira T o quadro é idêntico dos dois lados e o movimento segue no
   mesmo eixo e velocidade:
   - **Saída (fim do ato N):** a câmera avança (z+) e o último protagonista atravessa a câmera, crescendo além da tela
     com desfoque, em `power3.in` de T − 0,40 a T. Todo o resto já saiu antes.
   - **Quadro de T:** só a luz na tela, centrada, com cor e intensidade definidas na tabela de fronteiras do briefing.
   - **Entrada (ato N+1):** a câmera continua avançando; o primeiro objeto vem do fundo desacelerando com
     `MOLA("camera", {v0: 2.5})`, e a luz parte do valor de T.
   - A tabela de fronteiras (T, cor e intensidade da luz) vai no briefing de todos os atos.
4. **Teste isolado.** O agente testa o ato num index de teste em `briefings/teste-<ato>.html`, com a voz e só o ato na
   janela dele. **Um segundo index na raiz do projeto quebra o `check`** (`multiple_root_compositions`) de quem trabalha.
   O `check` só roda no `index.html` da raiz: para o snapshot e o render do ato sozinho, copie (sem link simbólico) o
   index de teste como `index.html`, mais `assets/`, `compositions/` e `narracao.wav`, para uma pasta fora do projeto.
   Com link simbólico, o bundler lê as composições vazias.
5. **Conferência do ato:** snapshots em T − 0,2, T e T + 0,2 de cada fronteira, além das palavras-gatilho, e o teste de
   apertar os olhos (3 quadros a 360 px de largura e desfocados: o protagonista é a primeira coisa lida). O agente vê
   só o lado dele da emenda, porque o vizinho ainda não existe. Quem fecha as emendas é a sessão, depois de montar o
   `index.html`: uma folha de contato do render inteiro
   (`ffmpeg -i <render> -vf "fps=1/2.5,scale=180:-1,tile=13x3" -frames:v 1 <folha>.png`) e os quadros de T ± 0,2.
6. **Defeito de render vale para todos.** O primeiro dono que acha um defeito do Chrome (o plano 3D por cima do
   brilho, no Reel das pistas) avisa a sessão, e ela repassa a regra aos outros donos na hora, por `SendMessage`.
7. **Roletas por ato.** Quando o ato substitui cenas, o bloco antigo de cada cena sai do `roletas.js`: no Reel das
   pistas, o `ts-mil` antigo ficou ao lado do `a2-mil` novo, e o estalo tocaria duas vezes.
8. **Revisão de olhos novos** (passo 10) devolve os bloqueantes por ato; as correções entram como regra no briefing do ato
   antes de refazer.
9. **Custo para planejar** (Reel das pistas, 93 s): o piloto no Opus, uns 450 mil tokens e 9 min; cada ato no Opus,
   410 a 460 mil tokens e 28 a 33 min, os quatro em paralelo; a trilha, uns 130 mil; os efeitos, uns 155 mil.
   Retomar os mesmos donos para uma versão com outra ordem custou de 15 a 33 chamadas por ato (SKILL.md, «Nova versão
   com outra ordem»).

## Briefing autocontido

O agente sabe só o que está no briefing. Briefing de cena e de som seguem `modelos/briefing-cena.md` e
`modelos/briefing-som.md`; os outros, este esqueleto:

```markdown
# Briefing: <papel> · <peça>

## O pedido, nas palavras da pessoa
> «...» (com a data), e o que ela já aprovou e reprovou, também nas palavras dela.

## Sua tarefa
<o que fazer, em 3 a 6 linhas, e o que fica com outro agente>

## Leia antes
- <pasta desta skill>/referencias/<o que pesa nesta tarefa>
- <peça>/briefing.md, roteiro.json, <os arquivos de entrada>

## Você é dono de
<os arquivos>. O resto você só lê. Mudança em arquivo de outro: peça ao dono por SendMessage (<endereço>).

## Regras
- <as regras da régua e do kit que pesam nesta tarefa>
- Arquivo de chave você não abre nem copia: os scripts leem a chave.
- Você não fala com a pessoa, não abre arquivo para ela e não renderiza o vídeo final.

## Devolva
Em até <N> linhas: o que fez, os caminhos, o que conferiu (com os números) e o que ficou pendente. Sem colar código.

Esforço: <low | medium | high | max>. Teto: uns <N> turnos.
```

O pedido vai entre aspas, como a pessoa disse: um resumo seu perde o tom do que ela aprovou ou reprovou.

## Um dono por arquivo

| Arquivo | Dono |
|---|---|
| `briefing.md`, `roteiro.json`, `README.md` | sessão principal |
| `fatos-verificados.md` | Pesquisa; depois, a sessão principal |
| `brutos/narracao/`; no projeto, `narracao.wav`, `briefings/palavras-voz.json` e, se a narração mudar, `briefings/palavras-cenas.json` (criado uma vez, nunca editado) | Voz |
| `sequencia/motion/index.html`, `briefings/_regua.md`, `assets/legenda-grupos.js` | Projeto, no passo 4; depois, ninguém (se a narração mudar, a sessão principal refaz as janelas e gera a legenda de novo) |
| `compositions/<cena>.html` | Projeto cria no passo 4, a partir de `modelos/cena.html`; depois, o agente da cena |
| `assets/<cena>/` | o agente da cena |
| `assets/roletas.js` | cada agente de cena, só no bloco da sua cena e sempre com Edit; ninguém reescreve o arquivo inteiro |
| `assets/roleta.js` (o motor) | ninguém |
| `assets/voz.js` | só o `ancorar.py` |
| `sequencia/som/trilha/` | Som do piloto, que segue como Trilha |
| `sequencia/som/eventos/`, `sequencia/som/sons/` | Som do piloto no passo 5; Efeitos a partir do passo 8 |
| `sequencia/som/mix.json` | Som do piloto no passo 5; Mixagem a partir do passo 9 |
| `sequencia/som/efeitos.json` | gerado pelo `efeitos.py` |
| `sequencia/exports/*.mp4` | gerados pelo `mixar.py` |

Quem vê erro no arquivo de outro avisa o dono. Com agentes de cena em paralelo, o `check` mostra também erros das
cenas dos outros, que podem estar no meio do trabalho: cada um corrige só o que é do seu arquivo. Se o `snapshot`
falhar por porta ocupada, espere uns segundos e repita.

## Render numa cópia

Enquanto houver agente editando o projeto (passos 5 e 6), quem renderiza trabalha numa cópia, fora da peça:

- Mac: `rsync -a --exclude renders "<peça>/sequencia/motion/" "<cópia>/"`
- Windows: `robocopy "<peça>\sequencia\motion" "<cópia>" /E /XD renders`

O render sai para `<peça>/sequencia/previas/`. Para o piloto do gancho, use o `briefings/piloto-gancho.html` do
esqueleto: na cópia, ponha-o na raiz, acerte nele a duração e o @ (os mesmos do gancho no `index.html`) e rode
`npx hyperframes render -c piloto-gancho.html -o "<peça>/sequencia/previas/piloto-gancho-imagem.mp4" -q draft`.
Uma segunda raiz na pasta do projeto quebra o `check` de quem está trabalhando; na cópia, não atrapalha ninguém. O index de
teste de um ato, em `briefings/`, não é raiz e não quebra o `check`.

O render final (passo 7) roda no próprio projeto, com os agentes de cena parados.

## Prévias cedo

- Mostre algo a cada passo: as amostras de voz, a narração, o piloto com som, a folha de contato das cenas (os
  snapshots juntos) e o render do passo 7, que já tem a voz.
- Só os 5 pontos de aprovação esperam resposta. Nas outras prévias, diga "sigo; se quiser mudar algo, é só dizer".
- Prévias ficam em `sequencia/previas/`. Os dois arquivos da entrega a pessoa só recebe no passo 11, depois da
  revisão.
- Mac: `open -a "QuickTime Player" "<arquivo>"`. Windows: `start "" "<arquivo>"`.
- Antes e depois lado a lado: `ffmpeg -i <antes> -i <depois> -filter_complex hstack <saída>`, com o antes sempre à
  esquerda. O ffmpeg do Homebrew vem sem o `drawtext`, então a prévia sai sem rótulo.

## SendMessage para coordenar

- **Endereço**: o lançamento de cada agente devolve um ID; o `SendMessage` usa esse ID (ou o nome, se o agente tiver
  um). Anote os IDs vivos no `README.md` da peça, junto do papel de cada um, e passe no briefing os endereços de quem
  precisa falar com quem.
- **Correção da pessoa**: na mesma fase, mande para o agente que fez o trabalho, que continua com o contexto; um
  agente novo redescobre tudo. Numa fase seguinte, o agente da fase anterior já não existe: um agente novo recebe um
  briefing curto, com o pedido, o arquivo e o que mudar.
- **Contrato comum**: quando muda algo que outros leem (o formato de um JSON, o tempo de um bloco, a janela de uma
  cena), avise todos os donos afetados de uma vez.
- **Mudança em arquivo de outro**: peça ao dono, com o que mudar e por quê.
- **Agente travado**: ele avisa a sessão principal no meio do trabalho só quando não consegue seguir; o resto vai no
  resumo final.

## Esforço e orçamento

- O esforço e o modelo de cada agente estão na tabela «Quem entra em cada passo» e no «Roteador de modelo e esforço».
  Passe `effort` e `model` em cada lançamento. Cena simples é a que repete um componente já aprovado, sem gráfico novo
  (o balão de citação, as placas da pergunta, o CTA do modelo): vai no Sonnet, em high.
- No fim de cada fase, rode `python3 "<pasta desta skill>/scripts/custo_sessao.py" <id-da-sessão>` e anote no
  `README.md` o custo por área. Agente com mais de 60 chamadas (o «!» da tabela) ou com contexto médio acima de 250 mil
  tokens ficou caro: na próxima peça, o trabalho dele se divide ou vira script.
- Teto de uns 40 turnos por agente de cena. Snapshots só nas palavras-gatilho, nunca o vídeo inteiro quadro a quadro.
- Um revisor só, no passo 10. Revisor por cena e auditoria de quadros com dezenas de agentes já custaram quase metade
  da cota de uma semana (`licoes.md`, item 27).
- Com prazo de evento: menos rodadas, um render só, e correção pequena feita na hora pela sessão principal.

## Sessão enxuta

Cada turno da sessão principal relê a conversa inteira. Num Reel de 77 s, ela chegou a 513 mil tokens de contexto, e
só ela custou um terço do vídeo (`licoes.md`, item 35). O que entra na conversa, entra em todos os turnos seguintes:

- A sessão lê o `README.md`, o `roteiro.json`, os resumos dos agentes e a saída curta dos comandos (com `| tail -5`).
- Não abre na conversa: composição, imagem, quadro, folha de contato, log de render, transcrição, página de pesquisa.
  Quem olha é o agente dono, o Render (os quadros dos números) ou o revisor do passo 10. A prévia, a sessão abre para a
  pessoa no QuickTime, e isso não passa pelo contexto.
- O resumo de cada agente vem curto: o briefing pede «em até N linhas, sem colar código».

## Uma conversa por fase

| Fase | Passos | Agentes que terminam nela |
|---|---|---|
| Roteiro e voz | 1 a 3 | Pesquisa, Voz |
| Motion | 4 a 7 | Projeto, Gancho, Som do piloto e Trilha, cenas, Render |
| Som e entrega | 8 a 11 | Efeitos, Mixagem, Olhos novos |

- A fase só fecha com os agentes dela terminados: o endereço de um agente não vale na conversa seguinte.
- No fim da fase, o `README.md` diz o passo seguinte, os arquivos vigentes, as decisões com a frase da pessoa e o que
  falta. A pessoa recebe uma linha: «Fase pronta. Abra uma conversa nova e mande `/black-motion continuar <peça>`.»
- A conversa nova lê o `README.md`; para os briefings, o `roteiro.json` e só os títulos das seções do
  `fatos-verificados.md`.
- Com prazo de evento, a troca de conversa continua valendo: ela leva segundos e deixa cada turno mais rápido.

## Estado no disco

O `README.md` da peça é o estado: o passo atual, os arquivos vigentes, as decisões (com a frase da pessoa), os
agentes vivos e o que falta. Atualize no fim de cada passo. Numa conversa nova ou depois de uma compactação, retome
dele, sem redescobrir o estado por comandos.
