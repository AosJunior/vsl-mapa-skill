# Molas: duração, bounce e quando usar cada uma

Leia ao escolher a mola de um movimento, um preset, ou um ease que não seja mola. O código está em
[`../assets/mola.js`](../assets/mola.js), e a tabela abaixo sai do teste dele (`node assets/mola.js`).

## O modelo: duração e bounce

A Apple descreve toda mola com dois números, adotados em todos os frameworks dela (`wwdc2023-10158`):

- **Duração perceptual**: o ritmo do movimento. Ela não é o tempo até a mola parar, que é imprevisível.
- **Bounce**, de −1 a 1. Acima de 0, a mola passa do alvo e volta; em 0, chega suave, com cauda longa; abaixo de 0,
  chega achatada, com cauda ainda mais longa.

A ordem é **primeiro a duração** (o ritmo que a cena pede), **depois o bounce** (o caráter). Na dúvida, bounce 0.

Por que mola (`wwdc2023-10158`):
- É o único movimento que mantém posição e velocidade contínuas, saindo do repouso ou de outro movimento.
- O ease in-out só é contínuo quando parte do repouso. O linear tem quina no começo e no fim. A curva de Bézier não
  aceita velocidade inicial.
- Mola não é balançar: o valor está em terminar devagar, sem ponto de parada abrupto.

Em vídeo não há gesto, então o «momento» que justifica o bounce vem de outra coisa: do movimento anterior (a emenda),
da câmera ou do peso do objeto que cai (leitura nossa).

## Bounce e sensação

Calculado com duração = 1 (multiplique por `duracao`); d = duração perceptual (leitura nossa).

| bounce | sensação (Apple) | passa do alvo | cruza o alvo | ±1 % em | uso no vídeo |
|---|---|---|---|---|---|
| **0** | suave; o padrão, «mais versátil» | 0 | nunca | 1,06 d | opacidade, cor, luz, desfoque, câmera, troca de estado, tudo que assenta |
| 0,15 | «ainda não parece bouncy», mas a cauda fica mais ágil | 0,6 % | 0,78 d | 0,71 d | chegada ágil de posição; escala pequena |
| 0,3 | bounce perceptível | 4,6 % | 0,52 d | 1,05 d | só o que chega com momento: selo que cai, golpe, ponto que salta |
| 0,4 | teto: «cuidado, exagerado» para elemento de interface | 9,5 % | 0,44 d | 1,00 d | teto: não passe dele |
| −0,3 | achatada | 0 | nunca | 1,87 d | raro: cauda longa e mole |

- O pico de velocidade vem cedo, a 0,16–0,18 d, e a mola percorre metade do caminho em ~0,25 d. Ela arranca rápido
  e assenta devagar (leitura nossa).
- Movimento lento pede mola suave; movimento rápido pede mola mais firme («snappy») (`wwdc2023-10115`). No vídeo, isso
  quer dizer duração menor, não mais bounce (leitura nossa).
- **Consistência de caráter.** A peça usa uma família só de molas: quem viu uma reconhece as outras (`wwdc2018-803`).
  A família é a do formato.

## Quando usar cada bounce

- **0, o padrão.** Presets `assentar`, `estado`, `luz` e `camera`. Opacidade e cor ficam sempre em 0, porque com
  bounce elas passariam de 1 (aprovado: black-motion).
- **0,15, chegada ágil.** Preset `pousar`. Entra no lugar de `expo.out`, `power4.out` e `power3.out` de entrada
  (aprovado: black-motion).
  - Em escala também serve, porque 0,6 % não se lê como quique. O cartão da Ana usa `peq` (0,42 · 0,15) e `pousa`
    (0,85 · 0,08) em escala (aprovado: «o algoritmo não elege formato», 06/11/2026).
- **0,3, só com momento.** Preset `impulso`. O `pop` do cartão (0,5 · 0,3) faz um nó ou ponto pequeno nascer da escala
  0 (aprovado: 06/11/2026).
- **Texto e número não quicam acima de 0,15.** A escala de texto e de número nunca quica (aprovado: régua da
  black-motion; gancho de 26/10/2026).

**Divergência.** As réguas HyperFrames copiadas na black-motion e na /inserir dizem que a razão de amortecimento de
0,7 a 0,85 (bounce de 0,15 a 0,3) é «o premium (padrão)»:
- `<black-motion>/referencias/gsap-hyperframes.md`, seção «Movimento com cara de produto»;
- `<inserir>/referencias/gsap-hyperframes.md`.

A Apple põe bounce 0 como padrão, e os presets aprovados também. Vale bounce 0 por padrão, 0,15 na chegada e 0,3
com momento.

## Usar o `assets/mola.js`

```js
const m = MOLA("pousar");                          // preset por papel
const c = mola({ duracao: 0.7, bounce: 0 });       // sob medida
tl.to(el, { y: 0, duration: m.d, ease: m }, a(12.48));
tl.to(el, { y: 0, duration: m.d, ease: m.ease }, t); // forma {ease, d}, a dos formatos que já existem
```

- `m.d` é `total × duracao` (o `total` padrão é 1,5). A tween dura `m.d`, e o ease fecha em 1 sem salto, porque o
  resíduo se distribui linear no tempo. A mola da síntese pulava para 1 no último ponto.
  - Um `total` de 1,1 a 1,5 cobre o assentamento visível: com bounce 0, a mola fica a 1 % do alvo em 1,06 d.
  - O cartão usa de 1,25 a 1,6 por papel (`<reel-ana>/formatos/cartao/modelos/estilo.json`, `molas_total`).
- Quando o espaço até a próxima batida for curto, encurte a `duracao` e use o `m.d` que sai dela. Cortar a cauda à
  mão cria a parada abrupta.
- Com bounce 0, um `v0` acima de 2π/`duracao` passa do alvo uma vez; o teste mostra (leitura nossa). Numa emenda
  muito rápida, aumente a `duracao`.

**Presets** (os mesmos valores da black-motion, aprovados no «A IA pensa?» em 05/11/2026):

| Papel | duração · bounce | Quando |
|---|---|---|
| `assentar` | 0,55 · 0 | bloco, cartão, linha, rótulo que assenta |
| `pousar` | 0,5 · 0,15 | chegada ágil |
| `impulso` | 0,5 · 0,3 | só o que chega com momento |
| `estado` | 0,6 · 0 | troca de estado e de protagonista |
| `luz` | 0,8 · 0 | `--luz`, `--desfoque`, brilho, aura |
| `camera` | 0,9 · 0 | aproximar, afastar, viajar |

`MOLA(papel, { duracao, bounce, v0, total })` sobrescreve o que vier. Um papel desconhecido dá erro, não cai no
padrão.

**Formatos com molas próprias** mantêm as suas:
- O cartão da Ana tem seis molas em `<reel-ana>/formatos/cartao/modelos/estilo.json` (`peq`, `entra`, `pousa`,
  `camera`, `heroi`, `pop`), com a mesma `mola()` embutida no `scripts/blocos_lib.py`.
- A black-motion tem uma cópia do `mola.js` em `modelos/motion/assets/`.

Com os mesmos parâmetros, as três cópias dão a mesma curva (diferença 0 em 240 combinações; para conferir,
`node assets/mola.js --compara <arquivo>`).

**Sem o `mola.js`**, os equivalentes perdem o v0 (leitura nossa):

| Mola | Equivalente |
|---|---|
| bounce 0 | `cubic-bezier(.24,.2,.16,1)`; em GSAP, `CustomEase.create("mola0", "0.24,0.2,0.16,1")` |
| 0,15 | `back.out(0.5)` |
| 0,3 | `back.out(1.1)` |
| 0,4 | `back.out(1.7)` |

O `elastic.*` fica fora: oscila além de 0,4.

## Fora da mola: ease in-out e linear

| Caso | Ease | Por quê |
|---|---|---|
| Efeito ambiente que alterna entre dois estados | `sine.inOut` ou `power2.inOut`, de ~1 s | a Apple aceita ease in-out de 1 s «porque é ambiente»; num estado de interação, não (`wwdc2023-10157`) |
| Deriva lenta de fundo ou de arte pela cena inteira | `sine.inOut`, num sentido só, sem `repeat` | aprovado: VOX (Ken Burns lento, `<vox-mapa>/referencias/regua-vox.md`, 07/11/2026) |
| Panorâmica longa com golpe, que sai parada e chega parada | `power4.inOut`, ~1,8 s, desfoque só no eixo x | aprovado: cartão (`<reel-ana>/formatos/cartao/referencias/cenas.md`, «Câmera com golpe»). O ease in-out é contínuo a partir do repouso; deslocamento curto ou que herda velocidade vai na mola |
| Bloco já na tela que muda de lugar ou abre espaço, partindo do repouso | `REPOSICIONAR` (`cubic-bezier(0.65, 0, 0, 1)`), 0,6–0,9 s | medido: referência Vane (`curvas-medidas-vane.md`), erro 1,2 % contra 3,5 % do `power3.inOut`. Se o bloco já anda, mola com `v0` |
| Saída | `power3.in`, 40–50 % mais curta que a entrada | aprovado: black-motion; ver `emendas-e-continuidade.md`, «Saída» |
| Opacidade curta de entrada (0,12–0,25 s) | `none` | aprovado: cartão (`entra`, `pop`). Opacidade não é deslocamento |
| Desfoque que sai e linha secundária curta | `power2.out`, `power3.out` | aprovado: cartão (`entra`, `linha2`). Em faixa secundária, sim; na chegada principal, a mola |
| Rotação contínua, roleta, barra de progresso, ponteiro | `none` | `wwdc2023-10158`, `wwdc2017-818`; aprovado: black-motion |

Peça de interface (cartão de app, balão, botão, print) chega em `MOLA("ui")`: 0,38 · bounce 0, medido na referência
Vane (`curvas-medidas-vane.md`). Na chegada principal, `power2.out`, `power3.out` e `expo.out` dão lugar ao `pousar`. Esses eases começam na
velocidade máxima; a mola parte parada e acelera (leitura nossa).

## Fórmulas

Leitura nossa, coerente com o que a Apple afirma: com bounce 1, a duração é o período; com bounce 0, o amortecimento é
crítico.

```
ωn = 2π / duracao                    massa 1, rigidez ωn², amortecimento 2·ζ·ωn
ζ  = 1 − bounce        (bounce ≥ 0)
ζ  = 1 / (1 + bounce)  (bounce < 0)
```

- **Modelo de 2018** (damping e response, `wwdc2018-803`): damping ≈ 1 − bounce e response ≈ duração. Damping de 80 %
  dá bounce de ~0,2.
- **A `springEase({response, dampingFraction})` do adaptador HyperFrames**
  (`<inserir>/referencias/hyperframes/adapter-gsap-easing-and-stagger.md`) dá a mesma curva, com response = duração
  e dampingFraction = 1 − bounce. Ela muda em duas coisas:
  - a duração da tween é o tempo até ±0,1 %, e não `total × duracao`;
  - não aceita `v0`.
