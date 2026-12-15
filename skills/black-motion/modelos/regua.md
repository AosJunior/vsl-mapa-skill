<!-- Modelo da briefings/_regua.md de uma peça: a régua comum que todo agente de cena lê. O orquestrador copia para
     <peça>/sequencia/motion/briefings/_regua.md no passo 4, troca cada {{…}} e apaga este comentário. Os marcadores de
     «O padrão desta peça» esperam o gancho aprovado (passo 5) e recebem as palavras da pessoa. -->
# Régua comum das cenas: {{título da peça}}

Reel 1080×1920 de {{duração}} s, 100% motion sobre a narração de {{narrador}}. O tema é {{o tema em uma frase}}.
{{Neutro: mostra o que o dado mostra, sem torcida. | Sem lados.}} O projeto HyperFrames + GSAP fica em
`sequencia/motion/`, que é a raiz: os caminhos abaixo são relativos a ela.

## Leia antes

1. `{{pasta da skill}}/referencias/regua-visual.md`: o estilo aprovado, que vale para toda cena.
2. `{{pasta da skill}}/referencias/roleta.md`, se a sua cena tem número.
3. `compositions/gancho.html`, o gancho aprovado desta peça. Copie as técnicas, não o conteúdo.
4. O seu briefing, `briefings/<cena>.md`.

## O padrão desta peça

O gancho foi aprovado em {{data}}: «{{as palavras da pessoa}}». O que fez passar:
- {{a técnica que a pessoa elogiou ou que resolveu a reprovação anterior}}

Reprovado nesta peça, nas palavras da pessoa:
- {{«…» e o que mudou por causa disso}}

## Lados, cores e dados

| Lado | Cor | Brilho | Onde aparece |
|---|---|---|---|
| {{lado A}} | `{{#hex}}` | `rgba({{r, g, b}}, .45–.9)` | {{aura, número, nome na legenda}} |
| {{lado B}} | `{{#hex}}` | `rgba({{r, g, b}}, .45–.9)` | {{…}} |
| neutro ({{terceiros, fonte, dado oficial}}) | `#f5f5f7` e cinzas | `rgba(255,255,255,.35–.6)` | {{…}} |

- **Fatos:** só os do `../../fatos-verificados.md`; cada briefing diz as seções. Número que não está no briefing da
  cena não entra.
- **Neutralidade desta peça:** {{o que o roteiro decidiu e não se negocia, ex.: «nenhuma seta de migração», «terceiros
  sem retrato», «os dois no mesmo plano no fecho»}}.
- **Marca d'água:** {{@perfil, na camada do `index.html` | sem: a camada fica com o texto vazio}}. Nenhuma cena mexe nela.

## Janelas das cenas

| Cena | Arquivo | Prefixo | Início (código) | `data-start` (real) | Duração | Recebe | Entrega |
|---|---|---|---|---|---|---|---|
| gancho | `compositions/gancho.html` | `gc-` | 0 | 0 | {{s}} | o quadro 0 | {{o que fica para a cena 2}} |
| {{cena}} | `compositions/{{cena}}.html` | `{{px}}-` | {{s}} | {{s}} | {{s}} | {{…}} | {{…}} |
| legenda | `compositions/legenda.html` | `lg-` | 0 | 0 | o vídeo inteiro | — | — |

## Contrato da cena

Quebrar isto quebra o render.

- **Arquivo:** `compositions/<cena>.html`, com tudo dentro de `<template>` (style, markup e script).
  - O root é `<div id="root" data-composition-id="<cena>" data-width="1080" data-height="1920">`, e o CSS dele vai em
    `#root`.
- **Timeline:** uma só, pausada, montada numa IIFE e registrada no fim: `window.__timelines["<cena>"] = tl`.
  - O tempo dela é local: 0 é o `data-start` da cena no `index.html`.
- **Tempo:** escreva os tempos do código (os do `briefings/palavras-voz.json`) e converta com o `a()`:
  ```js
  const INICIO = 16.2;                             // início da cena no tempo do código (a tabela acima)
  const T0 = VOZ.w(INICIO);                        // = data-start da cena no index.html
  const a = (t) => +(VOZ.w(t) - T0).toFixed(3);    // tempo do código → tempo local
  tl.fromTo("#mp-titulo", { yPercent: 110 }, { yPercent: 0, duration: 0.42, ease: "power3.inOut" }, a(16.48));
  ```
  - Tempo real (`tempo-real.cjs`) só vai no `--at` do snapshot. No código, ele seria convertido duas vezes.
  - Se a narração mudar, o `ancorar.py` reescreve o `assets/voz.js` e as cenas continuam certas. A legenda não usa o
    `VOZ.w`: vive no tempo real e se gera de novo com o `briefings/legenda-grupos.cjs`.
- **Nomes:** ids e classes com o prefixo da cena. Selecione dentro do seu root:
  ```js
  const R = document.querySelector("#root[data-composition-id='<cena>']") || document;
  const $ = (s) => R.querySelector(s);
  ```
- **Números:** todos na roleta, registrados no bloco da cena em `assets/roletas.js`.
- **Assets:** os novos ficam em `assets/<cena>/`. Imagem real entra com a origem (endereço e licença) no seu resumo
  final, para os créditos.
- **Determinismo:** nada de `Date.now`, `Math.random`, rede ou `fetch`. DOM gerado por script na montagem pode (a
  roleta e a legenda fazem isso).

## Como trabalhar

O orçamento é de uns {{40}} turnos.

1. Leia a lista de «Leia antes».
2. Escreva só o seu `compositions/<cena>.html`, a sua pasta `assets/<cena>/` e o bloco da sua cena no
   `assets/roletas.js`. O `index.html`, as outras cenas e os assets comuns têm outros donos.
3. Rode `npx hyperframes check` e `node briefings/conferir-faixa.cjs` na raiz do projeto e corrija o que for do seu
   arquivo.
   - Erro de outra cena pode ser o trabalho de outro agente no meio do caminho.
   - Falsos positivos conhecidos:
     - `line_unread` nos dígitos da roleta;
     - `dead_stretch` de cena ainda provisória;
     - `audio_clip_silent` enquanto o `narracao.wav` for o silêncio do esqueleto.
4. Faça a conferência por snapshot da régua visual nas palavras-gatilho do seu briefing, no tempo real, e olhe cada PNG.
   Se o snapshot falhar por porta ou trava, espere uns segundos e rode de novo: há outros agentes usando.
5. Não renderize. O render é do orquestrador, no fim.
6. Devolva um resumo curto, sem colar o código:
   - as batidas, cada uma com o seu tempo;
   - os tempos conferidos no snapshot;
   - o que ficou pendente.

Pronto quando o `check` e o `conferir-faixa` não têm erro do seu arquivo e cada batida do briefing foi vista no quadro
dela.
