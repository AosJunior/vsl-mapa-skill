# Tempo da voz

Tudo o que entra na tela entra na palavra em que é dito, e a legenda acende cada palavra quando ela é dita. Por isso o
tempo de cada palavra vem da própria narração, por alinhamento forçado, e é conferido na onda antes de qualquer cena.

## Por que alinhamento forçado

Na produção-base, as cenas foram presas ao tempo do Whisper. Ele errou até 0,6 s em trechos longos: do meio do vídeo
ao CTA, a tela vinha atrasada e a legenda acendia a palavra depois de dita. A pessoa aprovou a prévia sem notar, e o
revisor também não viu, porque conferia pelo mesmo arquivo (`licoes.md`, item 8).

O alinhamento forçado do ElevenLabs recebe o áudio e o texto exato e devolve o início e o fim de cada palavra e de
cada letra. Na mesma voz, o validador acusa 6 palavras no tempo do Whisper e nenhuma no alinhamento
forçado.

O `narrar` também alinha: é assim que ele corta cada take, o roteiro inteiro, nos blocos. Esse alinhamento fica ao
lado do take e só serve ao corte. O tempo das palavras sai do `alinhar`, feito na narração já montada.

## O `palavras-voz.json`

```json
[
{"w": "em", "ini": 4.12, "fim": 4.2},
{"w": "2020,", "ini": 4.24, "fim": 4.98}
]
```

- `w`: a palavra como está no `texto` do bloco, com a pontuação. É a palavra que a legenda mostra.
- `ini` e `fim`: segundos da narração. A narração começa no 0 do vídeo, então é também o tempo do vídeo.
- Um número ou uma sigla é uma palavra só, e o tempo dela cobre tudo o que a voz disse para ela: «2020,» vai do «dois»
  ao «vinte».

Ele nasce em `brutos/narracao/` (passo 3) e vai para `sequencia/motion/briefings/` (passo 4). Ao lado fica o
`palavras-voz-bruto.json`, a resposta inteira do alinhamento, com o tempo de cada letra.

## Alinhar e validar

```
uv run "<pasta desta skill>/scripts/narrar.py" alinhar "<peça>/brutos/narracao/narracao.wav" "<peça>/roteiro.json" --saida "<peça>/brutos/narracao/palavras-voz.json"
```

O alinhador recebe a `fala` de cada bloco, sem as marcas de emoção, porque é o que o ElevenLabs leu. As palavras de
saída são as do `texto`: cada uma é casada com a `fala` pelos números e siglas por extenso. Por isso o `texto` precisa
dizer as mesmas palavras da `fala`, na mesma ordem (`modelos/roteiro.md`).

No fim, o script valida na onda:

- **nenhuma palavra começando dentro de uma pausa** de 120 ms ou mais. O começo certo é onde a voz volta; até 60 ms
  antes passa, por causa de consoante fraca;
- **nenhuma palavra inteira em silêncio.**

Ele também mostra a confiança do alinhamento (loss médio). Na produção-base deu 0,56. Bem acima de 1 indica `fala` e
áudio diferentes: o take errado na montagem ou a fala mudada depois da narração.

Quando a validação acusa palavra:

1. Compare o `texto` e a `fala` do bloco: palavra a mais, a menos ou trocada de lugar. Corrija o `texto` e alinhe de
   novo. Com `--resposta "<peça>/brutos/narracao/palavras-voz-bruto.json"`, o alinhamento se refaz sem chamar a API.
2. Se o texto está certo, corrija o tempo à mão no JSON (o começo é onde a voz volta, que o bruto mostra letra a letra)
   e confira com `narrar.py validar "<narracao.wav>" "<palavras-voz.json>"`.

## Tempo do código e tempo real

As cenas e as roletas escrevem os tempos do `palavras-voz.json` da narração em que foram escritas: é o **tempo do
código**. O `assets/voz.js` leva o tempo do código ao **tempo real** da narração que está no vídeo, pelo `VOZ.w(t)`.
Enquanto a narração não muda, as âncoras do `voz.js` ficam vazias e os dois tempos são iguais.

A legenda vive em tempo real: o `briefings/legenda-grupos.cjs` gera o `assets/legenda-grupos.js` a partir do
`palavras-voz.json` vigente, e o `compositions/legenda.html` usa esses tempos direto, sem o `VOZ.w`.

- Para o snapshot de uma palavra e para o `data-start` de uma janela, use o tempo real:
  `node briefings/tempo-real.cjs <t> …`, em `sequencia/motion/`.
- O som trabalha em tempo real. Num `eventos/<cena>.json`, `"t"` é o tempo do código e o `efeitos.py` converte pelo
  `VOZ.w`; `"t_real"` é para o que não está preso ao código.

## Narração nova depois das cenas

As cenas não mudam; mudam as âncoras do `voz.js`. A legenda é gerada de novo a partir do `palavras-voz.json` novo,
mude o texto ou só o tempo. Os passos estão no SKILL.md, em «Narração mudou depois das cenas». O que o `ancorar.py`
faz e o que conferir:

- **`palavras-cenas.json`** é a régua das cenas: a cópia do `palavras-voz.json` em que elas foram escritas. Ela é
  criada uma vez e nunca é editada. Se a narração mudar de novo, as âncoras continuam saindo dela.
- **Pareamento pela palavra.** Cada palavra igual nas duas réguas vira o par [tempo escrito, tempo novo], pelo começo
  da palavra. Palavra que mudou no `texto` fica sem âncora e sai da interpolação, sem desalinhar o resto.
- **Âncora fixa** (`--fixa ESCRITO=NOVO`) vale mais que o alinhador. Use para:
  - cada letra de uma sigla que a tela anima letra por letra, com o tempo da letra no `palavras-voz-bruto.json`;
  - o fim do vídeo: duração antiga=duração nova, para o último quadro acompanhar.
- **Bloco que mudou de lugar** (SKILL.md, «Nova versão com outra ordem»). O pareamento casa as palavras iguais na
  ordem em que aparecem, e um bloco que muda de lugar deixa um salto no deslocamento. Entre as duas âncoras do salto,
  o `VOZ.w` interpola e estica, e a palavra curta da emenda («e», «a») pode casar com o bloco errado. O script lista
  cada salto com as palavras e os tempos. Faça assim:
  - a emenda do ato e a palavra que abre o bloco seguinte ganham `--fixa` com o tempo real delas;
  - o código do bloco que mudou de lugar ou de texto não passa pelo `VOZ.w`: ele usa o tempo real da narração nova,
    com um helper próprio e marcado (`const R = t => t`);
  - confira com o node o `VOZ.w` de uns 15 tempos-chave: cada emenda, a primeira palavra de cada bloco e o fim.
- Na produção-base, a régua refeita assim coincide com a feita à mão a 1 ms ou menos no vídeo inteiro.
- **Depois de ancorar**, refaça:
  1. a legenda: `node briefings/legenda-grupos.cjs` com os flags do passo 4, os tempos do `--de` e do `--sem` levados ao
     tempo novo por `node briefings/tempo-real.cjs`;
  2. as janelas do `index.html`, com `data-start` = o tempo real do começo de cada cena;
  3. os snapshots das palavras-gatilho;
  4. o `efeitos.py`, o render e a mixagem.

  A batida presa ao fim de uma palavra pode escorregar onde a duração da palavra mudou: confira esses pontos no
  quadro.
