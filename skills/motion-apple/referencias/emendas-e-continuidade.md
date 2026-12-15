# Emendas e continuidade

Leia ao escrever o ledger, herdar velocidade, redirecionar um movimento, fazer zoom, morph, matched geometry ou gigante
→ rótulo, e ao desenhar a saída. Em vídeo, os keyframes não se redirecionam como uma mola ao vivo (`wwdc2023-10157`).
A sensação de movimento contínuo vem de cada emenda: posição e velocidade iguais dos dois lados.

## Ledger de emendas

Antes do código, no topo da composição, escreva uma linha por emenda: o tempo, o objeto que sai e o que entra, o eixo e
o sentido dos dois lados, o v0 e o tipo (aprovado: «A IA pensa?», `<black-motion>/referencias/exemplos/filme-apple-ato.html`,
no comentário do topo).

```
/* LEDGER DE EMENDAS (eixo e sentido iguais dos dois lados; z = escala aparente)
   E1 2,64  estudo atravessa a câmera (z+)  → câmera avança até a pergunta (z+), v0 2,5        atravessar
   E2 5,30  bloco da pergunta encolhe (z−)  → pílula nasce com a largura dele (z−), v0 herdado  texto → rótulo
   S1 15,02 pista azul atravessa a lente (z+, power3.in) → quadro de T: só a luz                saída */
```

Pronto quando cada emenda tem objeto, eixo, sentido e v0, ou o motivo de partir do repouso.

## Velocidade herdada

O movimento novo começa com a velocidade que o anterior tinha. Ele nunca parte do repouso se o anterior ainda andava
(`wwdc2023-10158`, `wwdc2018-803`). Em GSAP (leitura nossa):

- `molaVel(m, p)` dá a velocidade de uma mola no ponto p, em distâncias-alvo por segundo da tween dela.
- Ao passar para outra tween, converta pela razão das distâncias, com sinal (fim − início de cada uma): `v0 =
  molaVel(m1, p) × d1 / d2`. É o que o `v0Herdado(m1, p, d1, d2)` faz.
  - Quando o novo alvo fica no sentido oposto, o v0 sai negativo.
  - O `v0: molaVel(m1, p)` puro, da `<black-motion>/referencias/gsap-hyperframes.md` («Velocidade herdada»), só vale
    quando d1 = d2. O ato de referência já converte: `vB = 0,84 · molaVel(junta, pB) · (901 / 420)`.
- Quando não dá para medir a velocidade (o anterior foi ease in-out, ou veio de outra skill), estime de 1 a 3
  alvos/s (aprovado: o deslize de abertura do cartão usa v0 2,2; a entrada de ato, `MOLA("camera", {v0: 2.5})`).

## Redirecionar no meio da mola

Quando o alvo muda enquanto o objeto ainda anda, a mola parte da velocidade atual rumo ao alvo novo (retarget,
`wwdc2023-10158`).

No render, um alvo não pode ter dois tweens sobrepostos na mesma propriedade (aprovado: contrato do render da
black-motion). Com eles, o GSAP desenha em ordem e o resultado depende do sentido do seek. Por isso a primeira tween
termina no corte (leitura nossa):

```js
const m1 = MOLA("camera"), d1 = 400;                       // ia de 0 a 400
const p  = (t2 - t1) / m1.d;                               // ponto de m1 em que o alvo muda
const tr = trecho(m1, p), xc = d1 * tr.fim;                // onde o objeto está no corte
const m2 = mola({ duracao: 0.6, v0: v0Herdado(m1, p, d1, 650 - xc) });
tl.fromTo(el, { x: 0 },  { x: xc,  duration: tr.d, ease: tr }, t1);
tl.fromTo(el, { x: xc }, { x: 650, duration: m2.d, ease: m2, immediateRender: false }, t2);
```

- Posição e velocidade ficam iguais no corte, e o seek dá o mesmo quadro para a frente, para trás e salteado (testado
  no GSAP 3.12).
- Se o alvo novo está longe, a mola acelera de novo depois do corte, como na Apple.

Há outros dois caminhos aprovados:
- **Um invólucro por movimento.** Cada movimento mexe num invólucro: no cartão, `camp` desliza e `camz` faz o zoom
  (`<reel-ana>/formatos/cartao/scripts/blocos_lib.py`).
- **Passar o bastão** para outro objeto (abaixo).

## Continuidade espacial

Toda animação diz algo sobre a relação entre os dois estados (`wwdc2014-223`):

| Movimento | O que diz |
|---|---|
| o objeto vira a cena seguinte (a câmera entra nele) | o próximo estado está dentro deste |
| desliza de baixo para cima | temporário, por cima do que estava |
| sai na horizontal | avança ou volta na sequência |
| vira | o que está por trás |
| corte seco | nenhuma relação: um substitui o outro |

- **Zoom.** O elemento de origem vira a cena que chega (`wwdc2024-10145`). Na timeline, a câmera (o grupo) avança até o
  elemento encher a tela, e o conteúdo dele é o primeiro estado da cena seguinte (aprovado: E1 do filme Apple).
- **Morph.** O mesmo plano muda de forma e de contexto (`wwdc2025-219`). Uma pergunta que vira duas é divisão líquida;
  a receita está em `<black-motion>/referencias/regua-visual.md`, «Filme Apple», item 2.
- **Matched geometry** (Magic Move, `wwdc2014-223`). É o mesmo nó do estado A ao B (leitura nossa):
  - meça os dois retângulos na montagem e anime `x`, `y` e `scale` (FLIP);
  - com tamanhos muito diferentes, use `scale` com `clipPath: inset(...)`;
  - nunca anime `left`, `top`, `width` ou `height`: o check acusa `left`/`top`, e `width`/`height` tremem no render
    (aprovado: régua da black-motion).
- **Gigante → rótulo.** A palavra nasce gigante, segura um respiro e encolhe até o lugar do rótulo com a mola de pouso,
  e é o mesmo elemento do começo ao fim. Aprovado em três lugares: `gigante()` do cartão; E5 e E7 do filme Apple; a
  «Tipografia de keynote» da régua da black-motion.
- **Passar o bastão.** Na transição entre dois elementos, os dois «passam o bastão em curvas suaves» (`wwdc2018-803`).
  O que chega nasce com o tamanho aparente e a velocidade do que sai (aprovado: E2 do filme Apple, com `kP0` e o v0
  convertidos).
- **Objeto de um estado só.** O que existe só num dos estados some na primeira metade e aparece na segunda, passando
  pelo vazio. Copie-o para o outro estado: o título que sai desliza e some enquanto o novo entra (`wwdc2014-223`). Na
  timeline, o que sai fica visível até o que entra cobrir o lugar dele, e nunca os dois a 50 % no meio (leitura nossa).
- **Contêiner estável** (Magic Replace, `wwdc2025-337`). Quando só o conteúdo muda, o contêiner fica: o conteúdo antigo
  sai para cima com desfoque e o novo entra de baixo, dentro dele (aprovado: régua da black-motion, «Acabamento»).
- **Fases** (`wwdc2026-227`). Primeiro o contêiner (FASE1), depois os filhos, na ordem de leitura (FASE2).
  - Stagger aprovado (black-motion): fase 2 de 0,04 a 0,08 s; palavras de 60 a 120 ms; itens de lista de 40 a 80 ms.
  - Itens com deslocamentos diferentes ganham velocidade própria e se leem como itens, não como uma folha
    (`wwdc2014-223`).
- **Na direção do destino.** O começo do movimento já aponta para onde ele vai: o que vai abrir cresce na direção em
  que vai abrir (`wwdc2018-803`).
- **Arco.** Anime o ângulo e calcule x e y a partir dele (no `onUpdate`, ou com `MotionPathPlugin`), em vez de mover x
  e y em linha (`wwdc2023-10156`; leitura nossa).

## Saída

- **Caminho simétrico.** O que entrou por um lado sai pelo mesmo lado (`wwdc2018-803`, `hig/motion`). Entrar por cima
  e sair por baixo «parece que enviou para algum lugar»: use só quando é isso que acontece.
- **Ease e tempo:** `power3.in`, 40–50 % mais curta que a entrada, pelo mesmo caminho (aprovado: black-motion).
  - Exceção aprovada: a saída que cruzaria outro texto (um título que rola sobre o seguinte) sai pelo outro lado.
- Nada da cena aparece depois da saída dela (aprovado: black-motion).

## Velocidade alta: desfoque de movimento

- Quando a diferença entre quadros vizinhos é grande demais, a imagem estroba, e não é só questão de taxa de quadros
  (`wwdc2018-803`). A 25 ou 30 fps, um deslocamento grande por quadro quebra.
  - Para medir os px por quadro: `npx hyperframes keyframes --shot motion.png --selector '#id' --samples N` (leitura
    nossa).
- **Remédio:** desfoque só no eixo do movimento, proporcional à velocidade (`feGaussianBlur stdDeviation="x 0"`), ou
  motion stretch, uma escala no eixo do movimento (`wwdc2018-803`).
  - Aprovado: `borra()` no `blocos_lib.py` do cartão (o pico em 35 % da duração) e a câmera do filme Apple.
- Antecipação e squash/stretch são coreografia de autor, por keyframe (`wwdc2023-10157`). A fonte não dá números:
  calibre no piloto.

## Entre cenas e atos feitos por agentes

O contrato de emenda está em `<black-motion>/referencias/orquestracao.md`, «Contrato de emenda entre atos»:
- o quadro de T é idêntico dos dois lados;
- a saída vai em `power3.in` de T − 0,40 a T;
- a entrada vem com `MOLA("camera", {v0: 2.5})`.

A tabela de fronteiras vai no briefing de todos os atos.
