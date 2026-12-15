# Checklist de revisão do movimento

Rode na composição, antes do render, ou no render pronto. Cada item fecha com um quadro visto, uma medida ou «não se
aplica»; o que não passa vira achado, com o tempo e a correção. A regra de cada item está no arquivo indicado.

## Como ver

- **Quadros-chave.** As palavras-gatilho e T − 0,2, T e T + 0,2 de cada emenda:
  `npx hyperframes snapshot --at <t1>,<t2>,… --no-end`. Na black-motion, os tempos do código passam para o tempo real
  com `node briefings/tempo-real.cjs`.
- **Um trecho em movimento:** `npx hyperframes snapshot --range <início>,<fim> --frames 12`.
- **Os tweens de um elemento** (propriedade, início, fim, ease), que mostram sobreposição e ease errado:
  `npx hyperframes keyframes --json --selector '#id'`.
- **A velocidade:** `npx hyperframes keyframes --shot motion.png --selector '#id' --from <t> --to <t> --samples 13`.
  As amostras são iguais no tempo, então a distância entre elas é a velocidade. Numa emenda boa, o espaçamento muda
  aos poucos, sem salto e sem amostra repetida.
- **No render**, os quadros de uma emenda lado a lado (10 quadros a 25 fps):
  `ffmpeg -ss <T−0,2> -t 0.4 -i <render>.mp4 -vf "scale=216:-1,tile=10x1" -frames:v 1 emenda.png` (leitura nossa).
- **No tamanho do celular:** o teste de apertar os olhos, com 3 quadros a 360 px de largura e desfocados (aprovado:
  `<black-motion>/referencias/orquestracao.md`, «Filme Apple: agentes por ato», item 5):
  `ffmpeg -ss <t> -i <render>.mp4 -frames:v 1 -vf "scale=360:-1,gblur=sigma=4" olhos-<t>.png`.

## Estrutura

- [ ] O estilo Apple mudou a estrutura da peça (plano só ou objeto que atravessa os estados, câmera, palavra gigante
      que vira rótulo, respiro), e não só as curvas. → `SKILL.md`, «Regras fixas»
- [ ] Há um protagonista por vez, e ele é a primeira coisa lida a 360 px. → `texto-luz-material.md`, «Destaque»
- [ ] Cada movimento tem palavra-gatilho e significado; nada se mexe sem motivo. → `SKILL.md`, passo 1

## Mola e tempo → `molas.md`

- [ ] Posição, escala e câmera usam `mola()`, `MOLA()` ou as molas do formato. Ease in-out ou linear, só nos casos da
      tabela «Fora da mola».
- [ ] A chegada principal não usa `power2.out`, `power3.out`, `expo.out`, `back.out` nem `elastic`.
- [ ] O bounce é 0 por padrão, 0,15 na chegada e 0,3 só com momento, nunca acima de 0,4.
- [ ] Texto e número não quicam acima de 0,15, e opacidade e cor ficam em 0.
- [ ] Cada propriedade tem o seu tween: posição e escala assentam antes de luz e desfoque.
- [ ] A cauda inteira da mola (`m.d`) cabe antes da próxima mudança da mesma propriedade.
- [ ] Nenhum tween tem duração 0 (aprovado: um deles quebrou o render no Reel do circuit breaker).

## Emendas → `emendas-e-continuidade.md`

- [ ] O ledger de emendas está no topo, com uma linha por emenda.
- [ ] Em cada emenda, o espaçamento das amostras continua dos dois lados de T, e o v0 vem do `v0Herdado()`, com as
      distâncias com sinal.
- [ ] Nenhum alvo tem dois tweens sobrepostos na mesma propriedade (`keyframes --json`); o redirecionamento usa
      `trecho()`.
- [ ] O mesmo objeto atravessa cada troca de estado, ou o corte seco tem motivo.
- [ ] Nada passa pelo vazio: não há objeto que some e reaparece a 50 % no meio da troca.
- [ ] A saída volta pelo caminho da entrada, em `power3.in`, 40–50 % mais curta, e nada da cena aparece depois dela.
- [ ] O deslocamento grande por quadro leva desfoque de movimento no eixo dele.

## Texto, luz e material → `texto-luz-material.md`

- [ ] O texto entra por linha ou por palavra, com opacidade, desfoque indo a 0 e y por mola, no tempo do token do
      formato.
- [ ] A animação completa fica na palavra-chave, e o resto entra com fade curto.
- [ ] O texto pousado fica parado: nada flutua, pulsa ou respira.
- [ ] Nenhum número ou texto tem bump de escala (cresce e volta); número muda por roleta.
- [ ] As entradas materializam por luz e desfoque, não só por fade, e o vidro nasce do lensing zero.
- [ ] Não há vidro sobre vidro, e o vidro fica só em pílula, chip, rótulo e cartão.
- [ ] Nenhum brilho tem borda reta (no snapshot clareado, `<black-motion>/referencias/regua-visual.md`, item 4).
- [ ] A comparação de valores aparece em escala, ocupando a zona.

## Som → `som-e-ritmo.md`

- [ ] Cada som aponta o marco que o causa e cai no lugar dele: começo do gesto curto, meio da viagem, fim da saída,
      trava ±1 quadro.
- [ ] Há um som por marco: a cascata tem um som só, e a roda toca só no número principal.
- [ ] Os respiros ficam sem efeito, e nenhum efeito cai em cima da palavra que carrega a frase.
- [ ] O som repetido varia, e a cauda sai em fade.
- [ ] O golpe principal foi ouvido com ±10 ms.

## Conforto → `conforto.md`

- [ ] Nenhum loop ou oscilação com período perto de 5 s num elemento grande.
- [ ] A câmera tem ponto de fuga estável e nenhum giro rápido, e a deriva lenta vai num sentido só.
- [ ] O que atravessa a câmera passa desfocado ou translúcido.
- [ ] A passagem grande do escuro ao claro é lenta, e não há flash forte e rápido.
- [ ] A versão reduzida, se pedida, não tem quique, profundidade em z nem desfoque de entrada, e usa fades.

## Ativos → `SKILL.md`, «Regras fixas»

- [ ] Nenhuma fonte, símbolo, logo ou moldura de aparelho da Apple entra como estilo: SF Pro, SF Compact, SF Mono, New
      York, `-apple-system`, SF Symbols, bezel.

## Saída da revisão

Uma tabela `tempo | item | o que se vê | correção (regra)`, com os bloqueantes primeiro. Bloqueante é o que quebra
regra marcada como aprovado, ou o contrato do render; o resto é acabamento. Feche com a lista dos itens que passaram.
