# Régua VOX do Mapa da Fé

Todo agente de cena lê esta régua junto com o `regua-visual.md` do black-motion, que vale para ritmo, legibilidade,
«a voz manda» e conferência por snapshot. No estilo, vale esta. As técnicas abaixo estão aplicadas, com o código, nos
`exemplos/` da skill: copie a técnica, nunca o conteúdo.

## Mesa

- Fundo carvão `#1b1c1e`, com grão de papel e vinheta radial por cima de tudo. O grão é um `feTurbulence` em data URI,
  em overlay e opacidade baixa, tremendo a uns 12 quadros por segundo com `steps`. Para ele durar a cena inteira,
  anime o `background-position` (o ladrilho repete), não o `transform`.
- A obra da cena aparece desfocada a 16 % no fundo.
- O texto fica na zona y 250 a 1430, x 72 a 1008. A imagem pode sangrar.

## Arte

- Só de `assets/arte/`, em domínio público, com crédito no `assets/arte/CREDITOS.md`. Imagem nova, peça ao
  orquestrador.
- **Cartão de papel rasgado:** papel `#EFEEEB` com o mesmo grão, borda serrilhada por `clip-path` gerado com
  semente, sombra em `filter: drop-shadow` (que segue o recorte) e uma fita.
- A pintura entra como fundo CSS, nunca como `<img>`: duas `<img>` do mesmo arquivo dão
  `duplicate_media_discovery_risk`.
- **Recorte que salta do cartão:** a mesma pintura, na mesma caixa e nas mesmas coordenadas, mascarada por um SVG em
  % da pintura e com contorno branco de figurinha (4 `drop-shadow` de blur 0). O pé do recorte esmaece com `mask`
  em `linear-gradient` para fundir com o cartão. Ordem dos pais: máscara de fade > filtro > máscara SVG. Se o cartão
  está girado, o recorte vai num invólucro com a mesma rotação e a mesma origem.
- **Profundidade:** o fundo anda devagar, o cartão anda com a câmera e o recorte anda e cresce um pouco mais. Ken
  Burns lento.
- Gravura (Doré, Blake) aceita leve tom sépia ou dourado. Pintura a óleo fica com a cor original.
- **Rótulo da obra**, sempre que ela aparece: canto inferior, Instrument Sans 26 a 30 px, branco a 70 %, «Autor ·
  Obra · data», no DOM depois do recorte. Quando o roteiro opõe poesia e doutrina, o rótulo de Dante diz que é poema.
- **Ideia abstrata:** a câmera entra na pintura e vai do detalhe que diz uma coisa ao detalhe que diz a outra, na
  palavra (`exemplos/virada.html`: o abraço do pai em «perdão total», os pés descalços em «desaprender»).

## Página grifada

- Papel `#EFEEEB`, Literata 500 com 46 px ou mais, tinta `#1b1c1e`, girada entre −2° e 2°. Elemento com `rotate` no
  CSS fica dentro de um invólucro `*-mov` que o GSAP move, porque o GSAP sobrescreve o `rotate` do CSS.
- Cabeçalho em duas linhas: a referência (por exemplo, «Bíblia · 2 Macabeus 12,43-46») em Instrument Sans 600, 30 px
  ou mais, e o tradutor embaixo («trad. Pe. Matos Soares»).
- O grifo é um marca-texto dourado `#c9a227` de borda irregular. Ele corre da esquerda para a direita enquanto a voz
  lê o trecho, preso às palavras do `palavras-voz.json`.
- Página da Biblioteca do app (Confissões e outras obras): desenhada no estilo do leitor do app, em Literata sobre
  papel `#EFEEEB`, com o texto exato do `fatos-verificados.md`.
- Enquanto a página ocupa a tela, o que está atrás dela some e volta quando ela recua.

## Tipografia

Fontes em `assets/marca/`, todas OFL.

- **Literata** (variável: declare `font-weight: 200 900`) em tudo o que é texto de cena:
  - frases, perguntas e títulos: 600, de 64 a 84 px, entrelinha 1,15;
  - palavra-chave: 600, 130 px ou mais, em dourado;
  - caixa alta de cartão («CULPA», «A MARCA»): 600, com `letter-spacing` de 0,04 a 0,08 em;
  - o nome «Mapa da Fé Católica» na assinatura final.
- **Instrument Sans:** rótulos, referências e interface.
- **Inter:** só a legenda.
- Bodoni Moda está aposentada no vídeo, inclusive na assinatura.
- O texto entra com blur de no máximo 3 px, só nos primeiros 0,15 s, em `expo.out`. Enquanto é lido, ele fica nítido.
- Na tela, use «·» entre rótulos, nunca travessão.

## Cor

- Dourado `#c9a227` é o único acento: palavra-chave, grifo e estrela-guia.
- Texto em `#f5f5f7`.
- Carmim `#8c2b2b` só para o negativo, como riscar o mal-entendido («inferno com prazo de validade»).

## Estrela-guia

`assets/marca/estrela-guia.svg`, o símbolo da marca. Acende pequena quando a lacuna abre no gancho, reaparece discreta
nas viradas e brilha no fecho. O ponto central é sempre `#FFFFFF`. A estrela fica em dourado ou carmim, reta e na
proporção original.

## Câmera

Deriva, travelling, órbita e emendas seguem a `/motion-apple` (`kit-video/skills/motion-apple/`) (`referencias/conforto.md` e
`referencias/emendas-e-continuidade.md`): a deriva lenta num sentido só não conta como oscilação.

Curvas (03/12/2026, `kit-video/skills/motion-apple/referencias/curvas-medidas-vane.md`): o `expo.out` de 0,34–0,5 s que já usamos na entrada bate com a curva medida (taxa
~16/s) e fica. Os `power2.inOut` de 0,45–0,7 s em página, grifo e bloco que muda de lugar passam a `REPOSICIONAR`
(`cubic-bezier(0.65, 0, 0, 1)`, 0,6–0,9 s, do `assets/mola.js`). Câmera longa de ~1 s segue `sine.inOut`/`power2.inOut`.

- Duas ou três vezes por vídeo, nas viradas de ideia, a câmera desliza para o lado numa mesa maior que a tela (a
  `#p3-pan` do `exemplos/prova3.html` tem 2400 px), como quem vira o rosto para outro ponto. O quadro não troca.
- Profundidade em três planos: fundo a 0,25×, mesa a 1×, uma folha ou fita desfocada em primeiro plano a 3×. A escala
  respira uns 2,5 % e gira até 0,6°. O texto continua legível durante o movimento.
- A saída de cada cena também é câmera andando (subir, entrar na pintura), com a próxima cena entrando por cima.

## Tom

Sério, contemplativo e luminoso no fim. O fogo aparece pela arte (Quarton) ou como brilho dourado. O cemitério aparece
só como luz: velas em CSS (chama e halo, tremor por semente), em plano aberto, no máximo na cena da tese.

## Encerramento

Uns 3 s sem fala. A última cena esmaece para a assinatura vertical do brandbook do Mapa: estrela-guia variante C, ponto
central `#FFFFFF`, nome em Literata 600 e área de proteção de meia estrela. Embaixo vem o CTA do roteiro em Instrument
Sans. Modelo: `exemplos/tese.html`.
