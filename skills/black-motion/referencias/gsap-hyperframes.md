# GSAP no HyperFrames: o que vale para Reel

Destilado das 8 skills oficiais `greensock/gsap-skills` (versão de 21/04/2026) e do adaptador GSAP do HyperFrames, e
ajustado para a /black-motion. Quando houver conflito, vale o HyperFrames: o vídeo é renderizado buscando um tempo por
vez, então todo quadro tem que sair só do tempo. Quando o assunto é estilo, vale a `referencias/regua-visual.md`.

As cópias completas ficam ao lado, para consulta, copiadas em 25/10/2026:
- `hyperframes/`: contrato de composição, determinismo, legendas, som, formato, régua de movimento, adaptador GSAP e
  registro de blocos. Fonte: HyperFrames v0.8.200 (HeyGen, licença Apache-2.0, github.com/heygen-com/hyperframes).
- `gsap/`: as skills oficiais do GSAP que valem para Reel (core, timeline, plugins, utils, performance). Fonte:
  github.com/greensock/gsap-skills, commit aed9cfd de 21/04/2026, licença MIT.

Links internos dessas cópias podem apontar para arquivos que não vieram; o essencial para Reel está aqui.

## O que usar das skills do GSAP

| Skill | Para Reel | Uso |
|---|---|---|
| `gsap-core` | sim | `to`, `from`, `fromTo`, `set`, eases, stagger, aliases de transform, `autoAlpha` |
| `gsap-timeline` | sim, é a base | uma timeline pausada, posição por tempo da palavra, labels por cena |
| `gsap-plugins` | parte | SplitText (títulos por palavra), DrawSVG e MorphSVG (diagramas), CustomEase (mola própria) |
| `gsap-utils` | parte | `mapRange`, `clamp`, `interpolate`, `snap`, `distribute` para posições e escalas de gráfico |
| `gsap-performance` | parte | transform e opacidade em vez de layout; stagger em vez de tweens soltos |
| `gsap-scrolltrigger`, `gsap-react`, `gsap-frameworks` | não | não há rolagem nem framework no render |

Plugins que dependem de interação (Draggable, Inertia, Observer, ScrollSmoother, `quickTo`) não servem: o render não
tem mouse nem rolagem. Todos os plugins são gratuitos e vêm no pacote `gsap`; nunca peça token ou Club GSAP.

## Contrato do render (não negociável)

- Cada composição tem **uma** `gsap.timeline({ paused: true })`, registrada em `window.__timelines["<id>"]` com o
  mesmo id do `data-composition-id`, só depois de pronta (pode montar dentro de `document.fonts.ready`).
- Nunca `tl.play()`, `Date.now()`, `performance.now()`, `Math.random()` sem semente, rede na hora do render ou
  `repeat: -1` sem `data-duration` finito na raiz.
- A duração do vídeo vem do `data-duration` da raiz, não do tamanho da timeline. Não estique com tween vazio.
- Nada de tween com `duration: 0`: no Reel do circuit breaker, um deles pôs o estado final antes da hora no render do
  vídeo inteiro, e o snapshot não mostrou. Toda mudança de estado leva uma duração curta.
- Nunca anime `display`, `visibility` ou `autoAlpha` num elemento `.clip`: anime um filho.
- Não centralize com `transform: translate(-50%,-50%)` num nó que o GSAP move: use flex/`inset` ou `xPercent`.
  Estado inicial vai dentro do `fromTo`, não no CSS.
- Dois `from()` na mesma propriedade do mesmo elemento: `immediateRender: false` no segundo.
- Uma propriedade, uma timeline: duas timelines mexendo no mesmo `x` ao mesmo tempo dão quadros diferentes a cada
  render.
- `<audio>` sempre com `id`, senão o render sai mudo. Nada de `crossorigin` em mídia.
- Fonte com nome precisa de `@font-face` para um arquivo da pasta. Para o kit, só fontes livres: Inter, Source Serif,
  EB Garamond, JetBrains Mono e as que vêm no HyperFrames. SF Pro e New York são da Apple e não vão no kit.

## Fala → tempo

- O tempo de cada palavra sai do `briefings/palavras-voz.json`, feito por alinhamento forçado da narração
  (`referencias/tempo-da-voz.md`). O Whisper (`npx hyperframes transcribe`) erra o tempo em até 0,6 s: serve para
  conferir o texto, não para prender batida. Se usar, passe `--language pt --model small`; sem `--language pt`, o
  padrão `small.en` traduz a fala para o inglês.
- Cada coisa dita entra na palavra em que é dita: o tween começa no início da palavra, escrito no tempo do código e
  convertido pelo `a()` da cena (`tl.fromTo(el, {...}, {...}, a(12.48))`). O contrato do `a()` está no
  `modelos/regua.md`.
- Labels por batida (`tl.addLabel("virada", a(3.2))`) deixam o roteiro legível e a revisão por trecho barata.

## Mola da Apple: `assets/mola.js`

O método por trás desta seção (por que cada mola, emendas, luz, som e conforto) está na `/motion-apple` (`kit-video/skills/motion-apple/`): `referencias/molas.md` e `referencias/emendas-e-continuidade.md`. Esta seção é o uso no esqueleto.

O esqueleto carrega `assets/mola.js` antes do `roleta.js`. Ele põe no `window` a `mola(duration, bounce, v0)`, a `MOLA(papel, opts)` e a
`molaVel(m, p)`; a mola é determinística e segura para seek. `MOLA` devolve `{ease, d}`, e `m.d` já inclui a cauda
(1,5 × duration):

```js
const m = MOLA("pousar");
tl.to(el, { y: 0, duration: m.d, ease: m.ease }, a(12.48));
```

| Papel | duration · bounce | Quando |
|---|---|---|
| `assentar` | 0,55 · 0 | bloco, cartão, linha, rótulo que assenta |
| `pousar` | 0,5 · 0,15 | chegada ágil (no lugar de `expo.out`, `power4.out`, `power3.out` de entrada) |
| `impulso` | 0,5 · 0,3 | só o que chega com força: selo que cai, golpe (no lugar de `back.out`) |
| `estado` | 0,6 · 0 | mudança de estado e troca de protagonista (no lugar de `power3.inOut`) |
| `luz` | 0,8 · 0 | `--luz`, `--desfoque`, brilho, aura |
| `camera` | 0,9 · 0 | aproximar, afastar, viagem de câmera (no lugar de `power2.inOut`) |
| `ui` | 0,38 · 0 | peça de interface que chega ou some: print, cartão de app, balão (medido em `kit-video/skills/motion-apple/referencias/curvas-medidas-vane.md`) |

Bloco já na tela que muda de lugar partindo do repouso: `ease: REPOSICIONAR` (`cubic-bezier(0.65, 0, 0, 1)`), de 0,6 a 0,9 s,
no lugar de `power2.inOut`/`power3.inOut`. Também está no `assets/mola.js`, junto com `bezier(x1, y1, x2, y2)`.

- **Opções:** `MOLA(papel, {duration, bounce, v0})`. Reduza `duration` quando o espaço até a próxima batida for curto.
- **Velocidade herdada:** quando o mesmo elemento faz dois movimentos seguidos, o segundo parte da velocidade do
  primeiro: `v0: molaVel(m1, p) * d1 / d2`, com `p` o ponto da primeira mola em que o segundo começa e `d1`, `d2` as
  distâncias das duas tweens (com sinal, na mesma unidade); sem a conta, um valor estimado de 1 a 3. Sem o `× d1/d2`, a
  emenda só fica certa quando as duas distâncias são iguais.
  É a emenda sem parada.
- **Opacidade e cor** assentam com `bounce` 0 (`assentar`, `luz`): só posição quica.
- **Saída** fica em `power3.in`, 40–50 % mais curta que a entrada, pelo mesmo caminho da entrada. Mola não serve para sair.
- **Linear** (`none`) fica na barra de progresso, na rotação contínua e na roleta.
- **Cada propriedade no seu tempo:** posição e escala assentam primeiro; luz e desfoque terminam depois, no tween
  próprio. Continua valendo um tween por propriedade por vez.
- O ato de referência (`referencias/exemplos/filme-apple-ato.html`) usa a `MOLA` em todo gesto.

## Movimento com cara de produto (para o que a mola não cobre)

- Mola pela razão de amortecimento (= 1 − bounce): 1,0 não quica e é o padrão (`assentar`); 0,7–0,85 é a chegada com
  leve quique (`pousar`, `impulso`); 0,4–0,6 brincalhão, só com motivo (`/motion-apple`, `referencias/molas.md`). Posição
  pode quicar; escala de número e texto, opacidade e cor nunca. A mola exata é a `MOLA` do `assets/mola.js` (seção acima); `back.out(1.4)` só como fallback sem o `mola.js`.
- Ease por papel: chegada, câmera, cor e mudança de estado em `MOLA`; saída acelerando (`power3.in`). O mesmo `power2.out` em tudo é o padrão que denuncia vídeo gerado.
- Movimento rápido de 0,3–0,6 s; saída 40–50 % mais curta que a entrada; o próximo elemento entra quando o anterior
  está 30–50 % feito. Stagger: letras 1 quadro, palavras 60–120 ms, itens de lista 40–80 ms.
- Título que pousou fica parado; o movimento passa para o próximo elemento. Nada de flutuar, pulsar ou respirar.
- Leitura: segura 0,5 s + 0,3 s por palavra; a última linha do vídeo, 2 s ou mais.
- 3 a 5 tipos de transição por vídeo, cada uma causada por algo na tela (zoom por um botão, objeto vira o mundo,
  morph, cor que inunda, chicote). No máximo um terço das emendas em corte seco.
- Número gira na roleta (`referencias/roleta.md`).
- Legenda: a da `referencias/regua-visual.md`. Título por palavra: SplitText (`type: "words"`), com blur 6 px → 0 e
  opacidade 0 → 1 em 0,13 s.

## Conferir sem gastar

- `npx hyperframes check`: lint, runtime, layout e contraste num passo. Com erro de lint, os outros não rodam e
  "0 samples" não quer dizer limpo.
- `npx hyperframes snapshot --at <t1>,<t2>,… --no-end`: as palavras-gatilho de cada cena, no tempo real; nunca a
  sequência inteira.
- `npx hyperframes keyframes` mostra onde cada tween começa e acaba sem renderizar.
- `npx hyperframes preview --background` abre o Studio para a pessoa ver e mexer.
- `npx hyperframes render` só depois do sim, uma vez.
