---
name: black-motion
description: Reel dark sem rosto, narrado por IA e 100 % motion em HyperFrames + GSAP, do pedido ao arquivo final, um só, com trilha. Faz os fatos com fonte, o roteiro, a narração no ElevenLabs, as cenas por agentes, os números em roleta, a trilha, os efeitos e a mixagem. Use quando a pessoa mandar /black-motion ou pedir um Reel dark, sem rosto, narrado por IA, que explica dados ou um assunto com motion.
---

# /black-motion

A pessoa traz um assunto. Você entrega um Reel 1080×1920 de fundo escuro, sem rosto, narrado por uma voz de IA, em
que tudo o que a voz diz acontece na tela. Sai um arquivo só, com voz, trilha e efeitos. Quem usa é leigo, no Claude
Desktop, no Mac ou no Windows. Tudo em português. Vídeo em que a pessoa aparece ou grava a própria voz vai para as
skills de edição do kit; esta é só para narração de IA.

Três regras valem para o vídeo inteiro:

- **A voz manda.** Cada coisa entra na tela na palavra em que é dita; a trilha e os efeitos ficam abaixo da fala.
- **Dado real.** Todo número, nome e data sai do `fatos-verificados.md`. O que mostra o próprio vídeo (a duração, as
  cenas) sai dos arquivos reais.
- **Neutro** quando o assunto tem lados: o mesmo peso para os dois na fala, na tela e no som.

Você orquestra: decide, conversa com a pessoa e registra; agentes em paralelo executam («Orquestração»). Scripts,
modelos e referências ficam em `scripts/`, `modelos/` e `referencias/` da `<pasta desta skill>`; o porquê de cada regra,
em `referencias/licoes.md`.

## Pasta da peça

`<peça>` é a pasta do vídeo (por exemplo, `producao/AAAA-MM-DD-slug/`). Os scripts usam estes caminhos:

```
<peça>/
  README.md               mapa e estado: passo atual, arquivos vigentes, decisões, agentes vivos, o que falta
  briefing.md · fatos-verificados.md · roteiro.json
  brutos/narracao/        amostras, takes do roteiro inteiro, narracao.wav, narracao-blocos.json, palavras-voz.json
  sequencia/motion/       projeto HyperFrames (do esqueleto), com narracao.wav e briefings/palavras-voz.json
  sequencia/som/          mix.json · eventos/<cena>.json · efeitos.json · sons/ · trilha/
  sequencia/previas/      tudo o que a pessoa vê antes da entrega
  sequencia/exports/      <slug>.mp4 · creditos.md
```

Atualize o `README.md` no fim de cada passo: é dele que uma conversa nova retoma a peça («Fases»), e também uma
compactação.

## Conversa

Frases curtas, sem termo técnico: "narrador", "roleta", "trilha", "efeito", "volume de publicação". Terminal, JSON e
comando são trabalho seu, nunca da pessoa.

A pessoa é chamada em 5 pontos: o pedido (passo 1), o roteiro (2), o narrador e a narração (3), o gancho com som (5) e
a entrega (11). No resto você executa e mostra prévias sem parar o fluxo. Mesmo com «aja de maneira autônoma», o
roteiro e a trilha esperam o sim: no Reel da Apple, a v1 inteira saiu sem a pessoa ver o roteiro e foi refeita. No fim de cada fase, ela abre uma conversa
nova («Fases»). Prévia abre no QuickTime no Mac
(`open -a "QuickTime Player" "<arquivo>"`) e no player padrão no Windows (`start "" "<arquivo>"`).

Antes do que demora, diga quanto leva: o render final leva de 1 a 2 min por minuto de vídeo num Mac com chip M (mais
no Windows), e a primeira conferência da voz instala o Whisper (5 a 15 min).

## Antes de começar

```
ffmpeg -version
uv --version
node --version
```

O Node precisa ser 22 ou mais. Se faltar algo, diga em uma linha o que falta e ofereça instalar; instale só depois do
sim. Mac: `brew install ffmpeg uv node`. Windows: `winget install Gyan.FFmpeg astral-sh.uv OpenJS.NodeJS.LTS`, e depois
a pessoa fecha e abre o Claude.

- **Chave do ElevenLabs:** os scripts leem `ELEVENLABS_API_KEY` do ambiente. Se ela estiver num arquivo, acrescente
  `--chave-arquivo "<arquivo>"` aos comandos do `narrar.py`, que lê a chave sem mostrar. O arquivo da chave você não
  abre nem copia.
- **Sons:** o conector do Epidemic Sound nesta sessão (sem ele, veja «Limites»). **Disco:** 5 GB livres ou mais.
- **Windows:** caminho em JSON com barra normal (`C:/Users/...`) e todo caminho entre aspas nos comandos.

Pronto quando os três comandos respondem com a versão, a chave está no ambiente ou num arquivo e há espaço.

## 1. Pedido completo

Uma rodada de perguntas, numa mensagem só, já com o que você sabe preenchido (`modelos/briefing.md`): tema e público;
os fatos, com fonte e data; gancho e CTA; duração; trilha (Reel, áudio ou música de referência; sem referência, duas
ou três opções por dado real); marca d'água (se vai ter, e qual @); prazo. O vídeo sai sempre com trilha.

- **Fatos:** todo número, nome e data da fala e da tela entra no `fatos-verificados.md`, com fonte e data, e o texto
  só usa o que está lá. A pesquisa vai para um subagente Sonnet. O que a pessoa afirma no pedido (um horário, quem
  disse o quê, a ordem dos fatos) também entra para ser conferido antes do roteiro. O que a pesquisa corrigir, mostre
  a ela com a fonte.
- **Imagens reais:** logo, print de manchete e foto real de toda empresa, veículo e pessoa citada (Reuters, SBT, o
  banco, o político), porque dão autoridade e prendem o olho. Pergunte quais entram já no pedido, para cada cena ser
  desenhada uma vez só. Cada imagem vai com fonte e licença para o `creditos.md`; foto de pessoa só na cena em que ela é
  o assunto, com o mesmo tratamento para os dois lados.
- **Tamanho do número:** todo número-herói vem com a comparação com o normal («quanto é isso num dia comum?»), pesquisada
  junto com os fatos: quantas vezes a média, qual posição na série histórica. Na tela, esse tamanho vira exagero visual
  para chamar atenção: o dia comum vira régua, e o número quebra a régua em escala.
- **Trilha:** antes de buscar, escreva em uma frase o que a música precisa contar neste vídeo. Sem referência da
  pessoa, não escolha sozinho pelo estilo no catálogo: no Reel da Apple, a faixa achada pela frase «enigma que vai se
  revelando» foi reprovada («mais com formato de rede social»). Ache duas ou três pelo dado real
  (`referencias/som.md`, «Escolher»), e a pessoa escolhe ouvindo.
- **Reel de referência:** se a pessoa mandar um Reel como modelo de ritmo ou de gancho, meça em vez de olhar quadro a
  quadro: `npx --yes hyperframes@0.9.6 measure events "<referência>" --start 0 --end 5 --map`. O JSON (uns 2 KB) dá as
  janelas em que a tela muda, as paradas (`holds`) e os ataques do som (`strong_onsets`); a tira PNG do campo `strip` é a
  única imagem a abrir. Esses números entram no briefing do gancho («muda a cada 0,8 s, nenhuma parada antes de 3 s»).
  Motion quase não tem corte seco, então o `measure cuts` não serve aqui. Da referência, copie o conteúdo (o que foi
  testado, os resultados), não a ordem: a ordem é a de `modelos/roteiro.md`, «A ordem do explicador».
- **Prazo:** com hora para sair, menos rodadas e um render só. Acelerar nunca é cortar fala.

Grave o `briefing.md` e o `README.md`. Mande à pessoa o resumo e o plano: as cenas, quantos agentes e os créditos do
ElevenLabs (cada take é o roteiro inteiro: uns 1.600 caracteres num roteiro de 70 s, vezes os takes). Pronto quando ela diz sim ao plano e cada fato
do briefing tem fonte e data no `fatos-verificados.md`.

## 2. Roteiro em blocos

Escreva o `roteiro.json` como em `modelos/roteiro.md`, um bloco por cena:

- gancho forte nos 3 primeiros segundos, frases curtas e nenhuma reticência (nelas a voz repete palavra);
- marca de emoção em cada bloco e o CTA no fim, com o texto da pessoa intacto;
- na fala, o número arredondado que protege a frase («mais de 4 milhões»); na tela, o número exato do fato;
- duração: umas 3 palavras por segundo de vídeo;
- num explicador, a ordem de `modelos/roteiro.md`, «A ordem do explicador»: o teste logo depois do gancho, um segundo
  gancho por volta de um terço do vídeo e o conceito (a definição, os tipos) como virada depois do resultado, nunca
  abrindo o vídeo. No Reel da Apple, essa inversão segurou muito mais gente;
- texto que a pessoa escreve ou ajusta também passa pelo `fatos-verificados.md`. O que não bate, mostre com a fonte em
  uma linha: no Reel da Apple, o passo a passo tinha sido testado em dois jogos, e não no do rio.

Mande uma tabela (bloco · o que a voz diz · o que aparece), a duração estimada e o segundo em que o teste começa. A narração gasta crédito, então só
começa depois do sim; e, depois do sim, o texto só muda com outro sim. Pronto quando a pessoa aprova o roteiro.

## 3. Voz

Leia antes `referencias/narracao-elevenlabs.md` (narradores, marcas de emoção, créditos) e
`referencias/tempo-da-voz.md` (alinhamento e validação).

1. **Amostras** de 2 ou 3 narradores, com a fala do gancho. Os candidatos saem da lista de narradores em português,
   que não gasta crédito. Abra para a pessoa as versões aceleradas (`-x1.25.wav`), que soam como no vídeo, e ponha o
   `voice_id` escolhido no campo `voz` do `roteiro.json`:
   `uv run "<pasta desta skill>/scripts/narrar.py" vozes --genero masculino` (ou `feminino`)
   `uv run "<pasta desta skill>/scripts/narrar.py" amostras --texto "<fala do gancho>" --vozes <id,id,id> --saida "<peça>/brutos/narracao/amostras"`
2. **Narração** no eleven_v4, a 1,25×: cada take é o roteiro inteiro numa geração só, para a voz ser a mesma do
   começo ao fim. O script acelera, corta o take nos blocos e monta com os respiros:
   `uv run "<pasta desta skill>/scripts/narrar.py" narrar "<peça>/roteiro.json" --saida "<peça>/brutos/narracao" --takes 2`
3. **Conferência** do texto de cada take:
   `uv run "<pasta desta skill>/scripts/narrar.py" conferir "<peça>/brutos/narracao"`
   O take que entra vem marcado com *. Fica o take inteiro com texto igual em todos os blocos e mais entonação: se não
   for o marcado, ponha `"take": <n>` na raiz do roteiro e rode o `narrar` de novo, que remonta sem gastar crédito.
   Um take só para o vídeo todo, sem misturar, para a voz não variar. Se nenhum take passar, gere mais um
   (`--takes 3`): é o roteiro todo de novo. «trocou claude → cloud» não é erro: o narrador fala «Claude» como em inglês.
4. **Alinhamento forçado**, que dá o tempo real de cada palavra:
   `uv run "<pasta desta skill>/scripts/narrar.py" alinhar "<peça>/brutos/narracao/narracao.wav" "<peça>/roteiro.json" --saida "<peça>/brutos/narracao/palavras-voz.json"`
   Se a validação acusar palavra começando em pausa ou em silêncio, confira se o `texto` do bloco diz as mesmas
   palavras da `fala`, na mesma ordem; corrija o `texto` e alinhe de novo.
5. Abra a `narracao.wav` para a pessoa.

Pronto quando a pessoa aprova a narração, os takes usados passaram na conferência e o alinhamento passou na validação.

## 4. Projeto e régua

O `index.html` fecha neste passo: daqui em diante, cada agente de cena mexe só no próprio arquivo. O movimento de
toda cena segue a `/motion-apple` (`kit-video/skills/motion-apple/`); passe o caminho dela no briefing de cada agente de cena.

1. Copie `<pasta desta skill>/modelos/motion/` para `<peça>/sequencia/motion/` e rode `npm install` uma vez nessa
   pasta, para o `npx hyperframes` usar a versão travada no `package.json` (0.8.203).
2. Ponha a narração aprovada no projeto, por cima dos arquivos de exemplo: `brutos/narracao/narracao.wav` vai para
   `sequencia/motion/narracao.wav` e `brutos/narracao/palavras-voz.json` vai para
   `sequencia/motion/briefings/palavras-voz.json`.
3. Gere a legenda, sem nada à mão. Em `sequencia/motion/`, o script lê o `briefings/palavras-voz.json` e grava o
   `assets/legenda-grupos.js`, que o `compositions/legenda.html` carrega sozinho. `--de` começa a legenda no fim do
   gancho; `--sem` tira os trechos em que a frase já está grande na tela; `--a` e `--b` pintam os nomes de cada lado;
   `--e` destaca a palavra do CTA (tempos do `palavras-voz.json`; o resto no `--help`):
   `node briefings/legenda-grupos.cjs --de 5.6 --sem 13.6-14.6 --a "Ana Souza,Ana" --b "Bruno" --e "PÃO"`
4. Preencha `briefings/_regua.md` a partir de `modelos/regua.md`: cores, protagonista e o que a neutralidade proíbe
   nesta peça. A régua visual está em `referencias/regua-visual.md` (linguagem padrão: filme Apple, em atos de plano só; exemplo em
   `referencias/exemplos/filme-apple-ato.html`); o contrato do HyperFrames, em
   `referencias/gsap-hyperframes.md`.
5. Para cada cena além do gancho, copie `<pasta desta skill>/modelos/cena.html` para `compositions/<cena>.html`, troque
   `{{cena}}` e `{{duracao}}` e acrescente a janela dela no `index.html`: do início do bloco dela no
   `narracao-blocos.json` ao início do próximo, com a sobreposição da transição.
6. No `index.html`, ponha o @ do briefing na marca d'água (texto no centro, branco a 10 %), ou deixe o texto dela
   vazio se o briefing diz «sem», e a duração da `narracao.wav`, que já inclui a cauda, na raiz, no `<audio>`, na
   legenda e na marca d'água. A janela da legenda
   cobre o vídeo inteiro (`data-start` 0); quem tira o gancho dela é o `--de`.

Pronto quando `npx hyperframes check`, na pasta `sequencia/motion/`, sai sem erro, com um arquivo e uma janela por
cena, e a `_regua.md` está preenchida.

## 5. Gancho piloto

O gancho decide se o scroll para, e o aprovado vira o padrão do vídeo inteiro. Dois agentes em paralelo:

- **Gancho**, em high, com briefing de `modelos/briefing-cena.md`: título que já se lê no quadro 0, o número (se houver)
  girando em roleta desde o quadro 0 e cada batida presa a uma palavra (`referencias/regua-visual.md` e
  `referencias/roleta.md`). Escreve só `compositions/gancho.html` e o bloco do gancho em `assets/roletas.js`.
- **Som do piloto**, em high, com briefing de `modelos/briefing-som.md`: a trilha editada e os efeitos do gancho, como
  no passo 8, e o `mix.json`.

Depois, renderize o piloto (`briefings/piloto-gancho.html`) em rascunho numa cópia do projeto
(`referencias/orquestracao.md`, «Render numa cópia») e mixe o trecho, com o `video` do `mix.json` nesse render:

```
uv run "<pasta desta skill>/scripts/efeitos.py" "<peça>"
uv run "<pasta desta skill>/scripts/mixar.py" "<peça>/sequencia/som/mix.json" --trecho 0 <fim do gancho>
```

Abra a prévia com som, que sai em `sequencia/previas/previa-trecho.mp4`. Pronto quando a pessoa aprova o gancho com
som. Reprovado, refaça só o que ela apontou.

**Dúvida entre duas direções** de gancho (título, enquadramento, cor do número) se resolve antes do render, numa
folha só. Monte cada direção numa cópia da pasta `sequencia/motion/` fora da peça (sem `renders/`) e, nos tempos das
palavras-gatilho:
`npx --yes hyperframes@0.9.6 compare "<cópia A>" "<cópia B>" --at <t> --labels "A,B" --out "<peça>/sequencia/previas/gancho-ab-<t>.png"`.
Passe as pastas inteiras: a `compositions/gancho.html` sozinha sai em branco. A pessoa escolhe pela folha, só a
escolhida vai para o piloto com som, e as cópias são apagadas.

## 6. Cenas em paralelo

No filme Apple a unidade é o ato, não a cena: piloto de um ato primeiro, depois os outros em paralelo, com o contrato de
emenda (`referencias/orquestracao.md`, «Filme Apple: agentes por ato»).

Um agente por cena, todos ao mesmo tempo, em high, cada um com o seu briefing (`modelos/briefing-cena.md`) e o gancho
aprovado como padrão. Cena com gráfico ou componente novo vai no Opus. Cena simples vai no Sonnet: a que repete um
componente já aprovado, sem gráfico novo (o balão de citação, as placas da pergunta, o CTA do modelo). Cada um é dono só de `compositions/<cena>.html` (que já existe desde o passo 4), de
`assets/<cena>/` e do bloco da cena em `assets/roletas.js`, onde registra as roletas dela, com sementes diferentes para
números lado a lado. O `index.html` já tem a janela de cada cena, e nenhum agente de cena mexe nele. Cada agente
confere a cena como manda a «Conferência por snapshot» de `referencias/regua-visual.md`: em `sequencia/motion/`,
`npx hyperframes check` e `npx hyperframes snapshot --at <t1>,<t2>,… --no-end` nas palavras-gatilho, com os tempos
reais que `node briefings/tempo-real.cjs <t> …` imprime. Ele olha os quadros e devolve as batidas com o tempo de cada
uma, sem renderizar.

Pronto quando cada cena passa no `check` e cada palavra-gatilho tem um snapshot conferido.

## 7. Render

Em `sequencia/motion/`, com os agentes de cena parados:

```
npx hyperframes check
npx hyperframes render -o renders/<slug>-1080.mp4 -q delivery -w 4
```

Meça a resolução e a duração do MP4 e a duração da narração:

```
ffprobe -v error -select_streams v:0 -show_entries stream=width,height:format=duration -of default=nw=1 renders/<slug>-1080.mp4
ffprobe -v error -show_entries format=duration -of default=nw=1 narracao.wav
```

Depois, um quadro de cada número travado: `node briefings/roleta-ticks.cjs --travas` dá a `ultima` de cada roleta, e
o quadro sai em `ultima` + 0,8 s com
`ffmpeg -ss <t> -i renders/<slug>-1080.mp4 -frames:v 1 "<peça>/sequencia/previas/numeros/<roleta>.png"`.

Pronto quando o MP4 dá `width=1080` e `height=1920`, a duração dele é a da `narracao.wav` (que já inclui a cauda), a
até 0,05 s, e cada número travado bate com o `fatos-verificados.md`.

## 8. Som

Em high, com o briefing de som (`modelos/briefing-som.md`); o detalhe está em `referencias/som.md`. A trilha chega
pronta da fase de motion, cortada pelo agente Trilha durante as cenas; se faltar algo nela, um agente novo termina pela
planta, em paralelo com os Efeitos.

- **Trilha:** corta a música no compasso para a estrutura do vídeo, pela planta (com `--grade`, só lista os compassos,
  para escrever a planta); o nivelador entra na mixagem.
  `uv run "<pasta desta skill>/scripts/montar_trilha.py" "<peça>/sequencia/som/trilha/planta.json"`
- **Efeitos:** só sons prontos, um `eventos/<cena>.json` por cena e cada efeito com o motivo na imagem. O script lê os
  eventos e as roletas e grava o `efeitos.json` com as regras de quantidade. Som que falta, ele lista com o nome e o
  ID do Epidemic e para: baixe com esse nome em `sequencia/som/sons/` (veja «Limites») e rode de novo.
  `uv run "<pasta desta skill>/scripts/efeitos.py" "<peça>"`
  Depois de cada rodada dele, o `variar.py` dá um tom levemente diferente a cada cartão que se repete
  (`referencias/som.md`, «Quantidade»): `uv run "<pasta desta skill>/scripts/variar.py" "<peça>"`

Pronto quando a trilha editada existe e o `efeitos.py` e o `variar.py` terminam sem erro.

## 9. Mixagem

Com o `video` do `mix.json` apontando para o render do passo 7 e a `saida` em `../exports/<slug>.mp4`, mixe a
entrega. Ela sai com voz, trilha e efeitos, e o fim mostra o volume e o pico:

```
uv run "<pasta desta skill>/scripts/mixar.py" "<peça>/sequencia/som/mix.json"
```

Não mixe versão sem trilha: nenhuma medida precisa dela. O `--sem-trilha` do `mixar.py` fica só para quando a pessoa
pedir essa versão com todas as letras.

Meça na entrega (`<voz>` é `sequencia/motion/narracao.wav`):

| O quê | Como | Alvo |
|---|---|---|
| Volume e pico | o fim do `mixar.py` | −14 LUFS; pico de −1,5 dBTP ou menos |
| Ganho da voz | `uv run "<pasta desta skill>/scripts/ganho_voz.py" "<entrega>" --voz "<voz>"` | variação de 0,3 dB ou menos |
| Trilha | `uv run "<pasta desta skill>/scripts/medir.py" "<entrega>" --voz "<voz>"` | −20 LU sob a fala; de −7 a −9 nos respiros |
| Fala | `uv run "<pasta desta skill>/scripts/ouvir.py" "<entrega>" --base "<voz>" --de MM:SS --ate MM:SS` | 95 % ou mais, numa janela que começa e acaba em pausa |

O `medir.py` refaz sozinho a entrega sem a música (a voz mais os efeitos do `mix.json`) e mede a diferença; o
`ouvir.py` compara com a própria narração.

A fala a 95 % sozinha não basta: quem manda é o volume medido. Se o ganho da voz passa de 0,3 dB por causa do pico de
uma palavra forte, ponha um limitador suave só na voz e mixe de novo (`referencias/som.md`, «Voz com pico»). A voz
limitada entra no lugar da `sequencia/motion/narracao.wav` e é ela a `<voz>` da medida. Pronto quando as quatro
medidas passam. A até 0,05 dB acima da régua, quando o que pega a voz é o limitador do master num golpe de efeito, a
medida entra como MENOR, com o número na entrega. O respiro com
mergulho antes de uma revelação fica fora da régua de −7 a −9: o `medir.py` lê as revelações do `mix.json` e deixa
esse respiro de fora.

## 10. Revisão de olhos novos

Um agente que não fez nenhum passo, em max, segue `referencias/revisao.md` na entrega e devolve a lista
BLOQUEANTE / MENOR / OK, sem corrigir. Cada BLOQUEANTE vai para o dono do arquivo; refaça o render e a mixagem que a
correção pedir e confira o item de novo. MENOR: corrija o que for rápido e conte o resto na entrega.

Pronto quando nenhum BLOQUEANTE fica aberto.

## 11. Entrega

Em `sequencia/exports/` fica só a entrega atual, `<slug>.mp4`, e o `creditos.md`: narrador, modelo e velocidade;
trilha com título, autor, fonte e licença; cada efeito com título, ID e licença; imagens e dados com a fonte. Atualize
o `README.md` da peça (o que é, onde está cada arquivo, como refazer) e abra o vídeo para a pessoa, com uma linha por
arquivo:

- `<slug>.mp4`: voz, trilha e efeitos, pronto para postar.
- `creditos.md`: de onde veio cada som, imagem e dado.

Pronto quando a pessoa aprova. Correção depois disso: refaça só o que mudou, passe de novo nas medidas do passo 9 e
entregue o arquivo novo no lugar do antigo. Versão sem trilha só se a pessoa pedir com todas as letras: aí mixe com
`--sem-trilha` (com a `saida_sem_trilha` no `mix.json`) e entregue as duas.

**Depois de postada**, a pasta fica só com o final e com o que uma versão nova precisa: briefing, roteiro, fatos,
créditos, `brutos/narracao/` sem os takes, o projeto motion sem `node_modules/` nem `renders/`, e o `sequencia/som/`
inteiro menos as prévias: `sons/` (uns 20 MB), `eventos/`, `efeitos.json`, `mix.json`, a voz limitada e a trilha
editada. Na versão invertida do Reel da Apple, a limpeza tinha apagado `sons/` e a voz limitada, e foi preciso baixar
14 efeitos de novo e refazer o limitador.

## Narração mudou depois das cenas

As cenas não mudam: elas escrevem o tempo do código e seguem a narração nova pelo `voz.js`. A legenda vive em tempo
real: ela é gerada de novo a partir do `palavras-voz.json` novo, mude o texto ou só o tempo. Os arquivos da voz:

| Arquivo | O que é |
|---|---|
| `brutos/narracao/narracao.wav` e `brutos/narracao/palavras-voz.json` | o que o passo 3 grava, refeito a cada narração |
| `sequencia/motion/narracao.wav` e `sequencia/motion/briefings/palavras-voz.json` | as cópias que o projeto, a legenda, os efeitos e a mixagem usam: sempre as da narração vigente |
| `sequencia/motion/briefings/palavras-cenas.json` | o tempo em que as cenas foram escritas: criado na primeira troca e nunca mais mudado |

1. Na primeira troca, copie `sequencia/motion/briefings/palavras-voz.json` para
   `sequencia/motion/briefings/palavras-cenas.json`.
2. Narre e alinhe de novo (passo 3); a narração nova sai em `brutos/narracao/`.
3. Copie as duas saídas novas por cima das cópias do projeto, como no passo 4.
4. Leve as âncoras do `voz.js` ao tempo novo:
   `uv run "<pasta desta skill>/scripts/ancorar.py" "<peça>/sequencia/motion/briefings/palavras-cenas.json" "<peça>/sequencia/motion/briefings/palavras-voz.json" "<peça>/sequencia/motion/assets/voz.js"`
5. Gere a legenda de novo com o `legenda-grupos.cjs` e os flags do passo 4, com os tempos do `--de` e do `--sem` levados
   ao tempo novo por `node briefings/tempo-real.cjs <t> …`.
6. Refaça as janelas do `index.html`, os snapshots das palavras que mudaram, os efeitos, o render e a mixagem
   (`referencias/tempo-da-voz.md`).

### Segurar a tela

Quando a pessoa pede para a tela segurar mais tempo («segurar um segundinho a mais»), não narre de novo: ponha um
silêncio na narração aprovada e congele a cena durante ele.

1. Escolha o instante da pausa na fala, entre duas palavras, pelo `palavras-voz.json`, e rode
   `uv run "<pasta desta skill>/scripts/pausa.py" "<peça>" --em <s> --s <duração>`. O script põe o silêncio na
   `brutos/narracao/narracao.wav`, soma a duração aos tempos depois dele e guarda os originais.
2. Siga os passos 1, 3 e 4 acima, com dois `--fixa` no `ancorar.py`: `--fixa T=T --fixa T+0.01=T+0.01+<duração>`. `T`
   é o tempo do código em que a cena já assentou e a saída dela ainda não começou; o script imprime os valores.
3. A cena que segura ganha a duração da pausa no `data-duration`; as seguintes, no `data-start`. Gere a legenda de
   novo e refaça os efeitos, o render e a mixagem.
4. Na trilha, a emenda depois da pausa anda em tempos inteiros da música, para o respiro ter música cheia
   (`referencias/som.md`).

### Nova versão com outra ordem

A pessoa pede outra ordem para uma peça pronta ou postada. No Reel da Apple: «faz o gancho, traz os testes e depois
justifica o que é um modelo». Os blocos que não mudam seguem com a voz e as cenas no lugar; só o que mudou é refeito.

1. **Pasta nova.** Copie a peça para `producao/AAAA-MM-DD-<slug>-<variante>/`, sem `renders/` nem `exports/`. A peça
   postada não é tocada.
2. **Roteiro.** Guarde o atual em `brutos/roteiro-<versão>.json` e reescreva só os blocos que mudam de lugar e os que
   dependiam deles (`modelos/roteiro.md`, «A ordem do explicador»). Os outros ficam com o texto idêntico. Tire a chave
   `take` do roteiro, aprove e narre como nos passos 2 e 3: a voz é o roteiro inteiro de novo, numa geração só.
3. **Tempo.** Guarde o alinhamento antigo do projeto em `sequencia/motion/briefings/palavras-voz-<versão>.json`, que é
   o tempo do código, ponha a narração nova no projeto (passo 4) e ancore do antigo para o novo, com o fim fixo:
   `uv run "<pasta desta skill>/scripts/ancorar.py" "<peça>/sequencia/motion/briefings/palavras-voz-<versão>.json" "<peça>/sequencia/motion/briefings/palavras-voz.json" "<peça>/sequencia/motion/assets/voz.js" --fixa <fim antigo>=<fim novo>`
   O script lista os saltos de deslocamento. Em cada salto, a emenda do ato e a palavra curta que abre o bloco seguinte
   ganham um `--fixa` com o tempo real delas: no Reel da Apple, `--fixa 67.8=68.40 --fixa 67.88=68.48`, porque o «E»
   da tese tinha casado com o «E o detalhe» do bloco novo.
4. **Cenas.** As falas que não mudaram caem no lugar pelo `voz.js`. O bloco que mudou de lugar ou de texto é reescrito
   em tempo real, sem `VOZ.w` (`const R = t => t`, marcado no código), e a saída do ato antes de cada salto também.
   O bloco que mudou de lugar ganha uma composição própria, com o desenho reaproveitado do lugar antigo (no Reel da
   Apple, `compositions/ato-modelos.html`, prefixo `am-`), e o bloco dele no `roletas.js` sai do lugar antigo. Os
   donos dos atos ainda vivos nesta conversa recebem a mudança por `SendMessage`: cada um gastou de 15 a 33 chamadas,
   contra 76 a 83 da primeira rodada. Se não estão vivos, um agente novo por ato recebe a tabela de janelas nova, o
   que muda e o contrato de emenda.
5. **Index, legenda e som.** As janelas do `index.html` vão para o tempo real. Para a legenda, gere primeiro a atual,
   com os flags antigos, e confira que ela sai igual; depois leve o `--de` e o `--sem` ao tempo novo e gere a nova.
   Guarde o `efeitos.json` anterior como `efeitos-<versão>.json`, escreva os eventos dos trechos refeitos em
   `"t_real"` e siga os passos 7 a 11.

## Orquestração

Você decide, conversa, colhe os sins e registra no `README.md`; agentes executam e devolvem só o resumo e os caminhos.
Cada briefing é autocontido (o pedido nas palavras da pessoa, os caminhos, as regras e o que devolver), cada arquivo
tem um dono só, quem renderiza enquanto outros editam usa uma cópia do projeto, e a prévia sai cedo e a cada passo.
Quem entra em cada passo, o modelo de briefing, a tabela de donos e o uso do SendMessage: `referencias/orquestracao.md`.

**Orquestrador por área.** Em peça com mais de 5 agentes, você não lança os agentes de motion e de som: lança um
orquestrador para cada uma dessas áreas (`modelos/briefing-area.md`), que lança os agentes dela pelo roteador de modelo
e esforço, julga o que voltou e devolve 15 linhas. Cada agente que termina acorda quem o lançou, e assim quem acorda é
uma conversa nova e pequena, não a sua. Os pontos de aprovação e a revisão de olhos novos continuam com você
(`referencias/orquestracao.md`, «Orquestrador por área»).

**Sessão enxuta.** Cada turno seu relê a conversa inteira, então o que entra nela custa em todos os turnos seguintes.
Você lê o `README.md`, o `roteiro.json`, os resumos dos agentes e a saída curta dos comandos (com `tail`). Composição,
imagem, quadro, folha de contato, log de render e página de pesquisa ficam com o agente dono ou com o revisor; a
prévia, você abre para a pessoa no QuickTime, sem olhar por dentro. A correção da pessoa vai para o dono do arquivo.
À mão, só um ajuste de uma linha achada por busca, sem abrir o arquivo inteiro.

## Fases

A peça anda em três conversas, e cada uma começa só com o `README.md`:

| Fase | Passos | Termina quando |
|---|---|---|
| Roteiro e voz | 1 a 3 | a pessoa aprova a narração |
| Motion | 4 a 7 | o render do passo 7 passou nas medidas, com a trilha editada pronta |
| Som e entrega | 8 a 11 | a pessoa aprova a entrega; as correções depois dela ficam nesta conversa |

No fim de cada fase, com os agentes dela terminados (agente não passa de uma conversa para outra), atualize o
`README.md` e diga à pessoa, em uma linha, para abrir uma conversa nova e mandar `/black-motion continuar <peça>`.

Ao receber `continuar <peça>`, leia o `README.md` e siga do passo em que ele parou. Para escrever briefings, leia o
`roteiro.json` e, do `fatos-verificados.md`, só os títulos das seções; o resto, o briefing aponta pelo caminho.
Agente novo recebe o briefing com os arquivos do disco, sem endereço de agente da conversa anterior.

## Esforço

Low ou medium no mecânico (voz, projeto, render, mixagem e medidas); high no gancho, nas cenas e no som; max só na
revisão de olhos novos. O gancho e as cenas com gráfico ou componente novo vão no Opus. As cenas simples vão no Sonnet,
em high. A pesquisa de fatos também vai no Sonnet, em medium ou high. Passe `effort` e `model` em cada agente. A tabela
inteira, com o que vai no Haiku e o que não precisa de agente, é o «Roteador de modelo e esforço» de
`referencias/orquestracao.md`. No fim de cada fase, `python3 "<pasta desta skill>/scripts/custo_sessao.py" <id-da-sessão>`
dá o custo por área, para anotar no `README.md`.

## Limites

- **Trilha:** vem de biblioteca licenciada (Epidemic) e a entrega é só com trilha, num arquivo só. Se a pessoa pedir
  explicitamente uma versão sem trilha, aí sim gere também essa (passo 11).
- **Créditos do ElevenLabs:** amostras e takes gastam crédito por caractere da fala. Narre só com o roteiro aprovado e
  diga a conta antes. Trocar o take e remontar não gasta; mudar a fala de um bloco gera o roteiro inteiro de novo, em
  cada take.
- **Epidemic Sound:** a trilha e os efeitos prontos vêm do conector. O link de download vale minutos, então baixe na
  hora: `uv run "<pasta desta skill>/scripts/sons.py" --baixar "<link>" "<peça>/sequencia/som/sons/<nome>.wav"`. Sem o
  conector, use os sons que a pessoa já tem (com a licença anotada), a Biblioteca de áudio do YouTube ou o Pixabay.
  Efeito é sempre um som pronto, só cortado e alinhado.
- **Disco:** a peça chega perto de 1 GB, e o render usa mais na hora. Com o disco quase cheio, trabalhe fora da Mesa e
  de Documentos (o iCloud tira os arquivos do disco, e a leitura dá "Operation timed out"). Com pouca memória,
  renderize com `-w 3`.
