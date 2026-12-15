---
name: sonorizar
description: Trilha e efeitos sonoros para vídeo falado (Reels). Lê a legenda, propõe o clima da trilha e poucos efeitos com motivo, mixa com a voz na frente e entrega o vídeo em -14 LUFS com os créditos de cada som. Use quando a pessoa mandar /sonorizar ou pedir música, trilha, efeito sonoro ou mixagem de um vídeo.
---

# /sonorizar

A pessoa traz um vídeo já cortado em que ela fala para a câmera (saída da `/decupar`, da `/inserir` ou de outra
edição) e a legenda `.srt` dele. Você lê a fala, escolhe a trilha e os efeitos, confirma uma vez e entrega o vídeo
com som.
Quem usa é leigo, no Claude Desktop, no Mac ou no Windows. Tudo em português.

A **voz manda**: a trilha combina com o sentimento do vídeo, fica bem abaixo da fala e abaixa sozinha quando a
pessoa fala. Efeito sonoro é **pontuação**: só onde algo acontece, cada um com o seu motivo.

O vídeo só é lido. Todo arquivo novo nasce em `<pasta do vídeo>/som/` (o `som.json`, os sons baixados em
`som/sons/`, o vídeo com som e o `creditos.md`). Os scripts ficam em `<pasta desta skill>/scripts/`.

**Pasta de edição**: se houver `marca/estilo.md` na pasta do vídeo ou até 3 pastas acima dela, leia antes
de começar. Os efeitos e as trilhas saem de `marca/sons/` (é a pasta da pessoa do passo 2) e o jeito de usar
cada som segue o que o estilo diz.

## Conversa

Frases curtas, sem termo técnico: "a música abaixa quando você fala", "efeito", "volume de publicação". Antes do
que demora, diga quanto leva: mixar leva uns 5 s por minuto de vídeo; conferir a fala, uns 30 s por pedaço (na
primeira vez sem a `/decupar` no computador, 5 a 15 min para instalar o Whisper).

A única pergunta do fluxo é a confirmação do mapa de sons (passo 4). O resto você executa.

## 0. Conferir o ambiente

```
ffmpeg -version
uv --version
```

Se um faltar, diga em uma linha o que falta e ofereça instalar; instale só depois do sim. Mac:
`brew install ffmpeg uv`. Windows: `winget install Gyan.FFmpeg astral-sh.uv` e depois a pessoa fecha e abre o
Claude. Pronto quando os dois respondem com a versão.

## 1. Ler o vídeo

Pegue o caminho do vídeo e da legenda (a `/decupar` grava a `legenda.srt` na pasta `decupagem/`). Sem legenda,
rode a `/decupar` antes ou peça o `.srt` do editor dela. Leia a legenda inteira e escreva para você:

- **Clima**: o sentimento do vídeo numa frase (curioso, inspirador, sério, divertido) e a trilha que combina:
  ritmo (lento, médio, animado), instrumento, sem voz cantada.
- **Eventos**: os momentos em que algo acontece, com o tempo da legenda. Valem: **corte de bloco** (o assunto
  vira: "só que", "isso porque", "agora"), **inserção que entra** (número, lista, print, marca citada), **piada**
  (a frase de efeito e o respiro depois dela). Se a `/inserir` já rodou, leia também o `insercoes.json` dela: cada
  cartão é uma inserção que entra, no `de` dele.

Pronto quando cada efeito candidato tem um tempo e um motivo de uma linha.

## 2. Achar os sons

**Primeiro a referência**: antes de buscar qualquer trilha, pergunte se a pessoa tem Reels ou o áudio que quer.
Nem sempre vai ter; aí você resolve sozinho. O áudio em alta é sempre preferível, mas **só entra se combinar com o
mood, a sensação e a mensagem do vídeo** (do grilling ou do passo 1). Áudio em alta que não conversa com o conteúdo
perde para um que conversa. Antes de mixar, mande em uma linha a trilha e por que ela serve a esta mensagem.
Use os scripts desta skill; não copie o `mixar.py` de outra peça.

**Trilha do momento**: Reel de quem quer alcance usa o áudio em alta que o público reconhece em 2 s, e não
música de catálogo escolhida por estilo. Antes de buscar trilha, peça 2 ou 3 Reels de referência ou o link do
áudio do Instagram (`instagram.com/reels/audio/<id>`). Identifique a música dos Reels (baixe com `yt-dlp` e use
`shazamio` com `audioop-lts`). Ponha a música no **trecho que os Reels desse áudio usam**, e não no refrão
achado por análise: muitas vezes é do começo (`"inicio": 0`). Se houver API do Instagram (ScrapeCreators
`/v1/instagram/song/reels?audio_id=`), ela devolve o `audio_asset_start_time_in_ms` de cada Reel. A trilha vem de
biblioteca licenciada (Epidemic) e a entrega é só com trilha, num arquivo só. Se a pessoa pedir explicitamente uma
versão sem trilha, aí sim gere também essa. Nunca troque de trilha às cegas mais de uma vez: com a primeira
reprovação, peça referência.

Se a pessoa pediu para você seguir sozinho, sem referência, descubra o áudio em alta com dados:
1. Pegue os Reels recentes dos maiores perfis do nicho (ScrapeCreators) e conte as músicas licenciadas com mais plays
   nos últimos 14 dias.
2. Confirme o selo de em alta e o trecho que os Reels usam (`/v1/instagram/audio/reels`, campo
   `audio_asset_start_time_in_ms`) e identifique a faixa com o Shazam.
3. Escolha o início dentro de ±0,5 s do trecho do trend, colocando a batida forte na ação do vídeo. Em 24/10: o 1º
   grave caiu no soco do gancho, a música calou no «presta atenção» e o drop veio quando o app abriu.

Drop que cai na fala some com o abaixamento automático da trilha: suba o volume dela nesse instante (automação com
`volume='...':eval=frame` numa mixagem própria). A entrega continua sendo um vídeo só, com a trilha.

Pergunte de onde vêm os sons, nesta ordem, e use o primeiro que existir:

1. **Pasta da pessoa** (trilhas e efeitos que ela já usa): `uv run "<pasta desta skill>/scripts/sons.py" "<pasta>"`
   lista trilhas e efeitos com duração. Pergunte uma vez de onde vieram e com que direito (comprou, assinatura,
   biblioteca grátis) e anote como licença.
2. **Epidemic Sound**, se o conector estiver nesta sessão: trilha com `SearchRecordings` (filtro `vocals: false`,
   faixa de bpm do clima), efeito com `SearchSoundEffects`, e baixe com `DownloadRecording` /
   `DownloadSoundEffect` (WAV). O link vale minutos: baixe na hora com
   `uv run "<pasta desta skill>/scripts/sons.py" --baixar "<link>" "<pasta do vídeo>/som/sons/<nome>.wav"`.
   Licença: "Epidemic Sound, assinatura da conta conectada", com título, autor e ID.
3. **Nenhum dos dois**: indique a Biblioteca de áudio do YouTube (grátis, no YouTube Studio) ou o Pixabay Music
   (grátis); ela baixa numa pasta e você volta ao item 1. Se for usar a música do próprio Instagram ao postar,
   pule a trilha e faça só os efeitos.

Efeito com nome comum (roleta, caça-níquel, máquina de escrever, aplauso) tem som pronto no Epidemic: use como está,
só cortado no tamanho do evento. A roleta soa só no número principal (os outros giram mudos) e curta: os últimos
0,55 s da roda, que acabam no estalo da trava, mais 0,14 s de fim que some. Som montado de pedaços soa artificial e
foi reprovado. Se o nome popular não aparecer na busca ("ba dum tss", "film clicker"), busque pelo som
(bateria com prato, obturador de câmera de filme). Montar com 2 ou 3 sons da mesma fonte, cada um nos créditos, só
vale quando o som pronto não existe.

Trilha de pasta sem informação: escute 60 s do meio dela com o `ouvir.py` (passo 6, sem `--base`). Se sair frase
com sentido, tem voz cantada: troque.

Pronto quando a trilha e cada efeito têm arquivo e licença.

## 3. Mapa de sons

Grave `<pasta do vídeo>/som/som.json` (formato abaixo) e confira:

```
uv run "<pasta desta skill>/scripts/sonorizar.py" "<pasta do vídeo>/som/som.json" --resumo
```

Régua dos efeitos:

- **Poucos**: um por evento, em média um a cada 15 s ou mais, nunca dois a menos de 5 s, e nenhum no
  primeiro segundo do gancho. Swoosh só nas viradas. Se a pessoa pedir mais efeitos, dois swooshes continuam a 5 s
  ou mais um do outro, e o mesmo som nunca volta a menos de 2 s.
- **Preso ao evento, não ao relógio**: inserção da `/inserir` vai com `"insercao"` (o texto do cartão); virada e
  piada vão com `"legenda"` (o trecho da fala; a piada com `"em": "fim"`). Se o vídeo for cortado de novo, o efeito
  acompanha. `"t"` só para evento sem fala nem inserção.
- **Mesmo som para o mesmo tipo de evento** no vídeo todo (um para virada de bloco, um para número na tela). Som
  curto e agudo que volta várias vezes (clique, plin) vai em 2 ou 3 variações dele, alternadas: repetido igual, cansa.
- Volume: de 0 a +5 (efeitos de -6 a -12 foram achados baixos demais). O efeito-chave, como uma explosão,
  vai a +5, e o efeito em cima da fala, a 0.
- Só efeito real do Epidemic ou da pasta da pessoa, nunca som sintetizado. Para a música, `abaixo_da_voz` de
  15 a 18 passou nos testes de fala.

Pronto quando o `--resumo` lista tudo sem "ATENÇÃO" e sem pedir correção.

Vídeo cortado de novo depois do mapa (nova versão da `/decupar` ou da `/inserir`): aponte `video`, `legenda` e
`insercoes` para os arquivos novos, rode o `--resumo` e confira que cada efeito caiu no evento certo.

## 4. Confirmar

Mande: o clima em uma frase, a trilha (título e autor), a tabela tempo · efeito · motivo, e uma pergunta só:
"Mixo assim? Se quiser mudar, é só dizer (por exemplo: 'tira o efeito do 00:42', 'música mais baixa')."

## 5. Mixar

**Voz**: só passa-altas e compressor suave. Sem redutor de ruído (`afftdn`), sem EQ forte e sem compressor 3:1:
eles sobem o ruído. Meça o piso de ruído antes e depois; se subiu, volte. **Mudanças em lote**: junte todos os
ajustes, mixe uma vez e confira os dois pedaços do passo 6; não mixe a cada ajuste.

```
uv run "<pasta desta skill>/scripts/sonorizar.py" "<pasta do vídeo>/som/som.json"
```

Para ouvir só um pedaço antes do vídeo inteiro: `--trecho 00:30 00:50` (grava `previa-trecho.mp4`).

Pronto quando ele imprime "Pronto", o volume final fica a até 1 LU de -14 e "Trilha embaixo da fala" dá 20 ou
mais. Abaixo de 20, suba `abaixo_da_voz` em 4 e rode de novo.

A régua da trilha é essa medida, e não o `ouvir.py`: ele dá 100 % até quando a pessoa já não entende a fala. Sob a
fala, a trilha fica em uns 20 LU abaixo da voz. Quando a pessoa quer a trilha mais presente, ela sobe nos respiros e
nas viradas, até uns 7 a 9 LU abaixo da voz (automação, como no drop do passo 2): é isso que faz efeito.

## 6. Conferir a fala

Escolha 2 pedaços de uns 20 s: o que tem efeito em cima da fala e o de trilha mais cheia. Comece e termine
cada pedaço numa pausa da fala, entre duas frases da legenda: janela que corta uma palavra dá falso negativo. Para
cada um:

```
uv run "<pasta desta skill>/scripts/ouvir.py" "<vídeo com som>" --base "<vídeo de entrada>" --de 00:30 --ate 00:50
```

A base é o vídeo que chegou para sonorizar (o `video` do `som.json`), só com a voz. Não gere versão sem trilha para
isso.

Pronto quando os dois dão 95 % ou mais. Com menos, suba `abaixo_da_voz` em 4 ou tire o efeito do pedaço, mixe e
confira de novo.

## 7. Entregar

Uma linha por arquivo:

- o vídeo com som (`saida` do `som.json`): pronto para publicar; a imagem é a mesma, sem recompressão.
- `creditos.md`: cada som, de onde veio e a licença, e o motivo de cada efeito. Guarde junto do vídeo.
- `som.json`: o mapa de sons; mudar e rodar de novo refaz a mistura em segundos.

Correções que ela pode pedir: "música mais baixa" (`abaixo_da_voz` + 4), "mais alta" ou "não faz efeito" (suba
nos respiros e nas viradas; sob a fala ela segue nos 20, passo 5), "tira o efeito do 00:42" (apague a linha), "a
música começa em outro ponto" (`inicio`), "troca a música" (volte ao passo 2). Depois de cada uma, rode o passo 5.

## som.json

```json
{
  "video": "../decupagem/previa.mp4",
  "saida": "video-com-som.mp4",
  "sons": {
    "trilha": {"arquivo": "sons/aprilmoon.wav", "titulo": "Aprilmoon", "autor": "Autohacker",
               "fonte": "Epidemic Sound", "licenca": "assinatura Epidemic Sound da conta conectada · ID a1bd…"},
    "virada": {"arquivo": "sons/film-clicker.wav", "fonte": "Epidemic Sound", "licenca": "…"}
  },
  "trilha": {"som": "trilha", "inicio": 0, "abaixo_da_voz": 16, "fade_in": 1, "fade_out": 2},
  "legenda": "../decupagem/legenda.srt",
  "insercoes": "../insercoes/insercoes.json",
  "efeitos": [
    {"legenda": "Tem marca que ninguém", "som": "virada", "volume": -3,
     "motivo": "corte de bloco: das lojas fechando para as marcas que vendem"},
    {"insercao": "+100 mil", "som": "clique", "volume": -3, "motivo": "inserção entra: painel +100 mil produtos"},
    {"legenda": "pronto, acabou", "em": "fim", "desvio": -0.1, "som": "piada", "motivo": "fecha a piada"},
    {"t": "00:02,10", "som": "clique", "motivo": "evento sem fala nem inserção"}
  ]
}
```

- Caminhos relativos à pasta do `som.json`. `t` em `"mm:ss,cc"` ou segundos, no tempo do vídeo.
- `legenda`: o efeito cai no início (ou no fim, com `"em": "fim"`) do trecho da fala; acentos e pontuação não
  contam. `insercao`: cai no `de` da inserção do `insercoes.json` que tem esse texto. `desvio` (s) ajusta.
- `abaixo_da_voz`: quantos LU a trilha fica abaixo da voz quando ninguém fala (16 é o padrão). Durante a fala ela
  abaixa mais, sozinha.
- `volume` do efeito: 0 é o padrão (pico em -12 dBFS, abaixo da voz); -3 a -6 para efeito em cima da fala.
- Todo som precisa de `licenca` e todo efeito de `motivo`; sem eles o script não mixa.

## Fala baixa

Se o `ouvir.py` ou o ouvido mostrar uma frase 8 a 10 dB abaixo do resto, como uma fala virada para o lado ou um
fim de frase, suba só aquele trecho na voz antes de mixar. Use o
`volume='1+(G-1)*clip((t-A)/0.06,0,1)*clip((B-t)/0.06,0,1)':eval=frame`, seguido de `alimiter=limit=0.89`,
porque sem limitador a voz estoura em 0 dBFS. Depois aponte o `video` do `som.json` para a versão ajustada.

## Limites

- `EditRecording` com `forceDuration` pode acelerar a música (já deu +14%). Confira o andamento ou corte a faixa
  original com fade.

- A trilha mais curta que o vídeo recomeça do início; a emenda pode aparecer. No Epidemic Sound,
  `EditRecording` gera a versão no tamanho exato do vídeo.
- A voz recebe só um passa-altas e um compressor suave. Ruído de fundo, eco ou vento ficam como estão.
- O vídeo precisa ter a voz no próprio arquivo; a trilha e os efeitos entram por baixo dela.

## Esforço

A mixagem e os efeitos são mecânicos: esforço **low ou medium** (`effort: "low"` nos agentes). A pesquisa do áudio em alta e o encaixe do drop pedem **high**.
