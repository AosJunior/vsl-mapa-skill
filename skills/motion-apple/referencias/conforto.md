# Conforto e movimento reduzido

Leia quando a cena tiver câmera, travelling, loop, passagem do escuro ao claro ou flash, e quando pedirem a versão
reduzida. As regras de conforto da Apple vêm do visionOS (`wwdc2023-10078`, `hig/motion`, `hig/accessibility`). Num
vídeo de celular elas funcionam como freio, e não como lei (leitura nossa).

| Risco | Regra da Apple | No Reel |
|---|---|---|
| Oscilação sustentada | Evitar, em especial perto de 0,2 Hz (um ciclo a cada 5 s). Se for inevitável, amplitude baixa, conteúdo translúcido e uma alternativa sem oscilação | Nada respira, flutua ou pulsa em loop num elemento grande (aprovado: repouso quieto, black-motion). Se precisar de pulso, curto e não periódico (leitura nossa) |
| Deriva lenta | não é oscilação | Num sentido só por cena, em `sine.inOut`, sem `repeat`. Aprovado no VOX: a escala varia uns 2,5 % e gira até 0,6° |
| Objeto grande que se move cobrindo o quadro | O cérebro lê como se fosse ele que se move. Deixe o objeto translúcido ou com menos contraste durante o movimento | O que atravessa a câmera passa desfocado (aprovado: a saída S1 do filme Apple) |
| Travelling e zoom | O foco de expansão é lento, previsível e fica dentro do quadro; nada de giro rápido nem de rotação pura | Ponto de fuga estável e órbita leve, até ±4° (aprovado: filme Apple) |
| Mudança de direção | Troque a direção durante um fade-out rápido, em vez de girar | — |
| Reposicionar sem informação no trajeto | Fade-out, mover, fade-in (`hig/motion`) | — |
| Periferia | Movimento forte nas bordas incomoda. Dê uma referência que fique parada | O cartão da Ana fica parado o vídeo inteiro e é a âncora visual (aprovado: cartão) |
| Do escuro ao claro | Cena escura grande que passa para clara pede transição mais lenta, para o olho se adaptar | — |
| Luz que pisca | Cuidado com animação rápida e piscante: distrai, dá tontura e, em alguns casos, crise (`hig/accessibility`) | O flash da trava da roleta é aprovado: branco, no dígito, e assenta em ~0,15 s (`<black-motion>/referencias/roleta.md`) |
| Contraste | Mais contraste para ler; menos contraste, transparência ou desfoque para desviar a atenção | Quem recua ganha `--desfoque` e perde `--luz` (aprovado: black-motion) |
| Pistas de profundidade | Cena esparsa e sem pistas confunde. Use desfoque, fundo, luz e sombra, oclusão | Três planos: `texto-luz-material.md`, «Sombra e profundidade» |

A informação nunca depende só do movimento: a fala tem legenda, e o som tem sinal visual (`hig/motion`,
`hig/accessibility`).

## Versão reduzida

Monte quando pedirem uma versão calma ou quando o tema pedir. É o Reduce Motion da Apple aplicado à mesma peça
(`hig/accessibility`, `wwdc2019-244`, `wwdc2025-219`):

- as molas ficam apertadas, sem quique: todo bounce vai a 0;
- o deslocamento em x, y e z vira fade, e nada muda de profundidade em z;
- nada entra nem sai de desfoque: o materializar vira um fade curto;
- sem zoom e sem escala automáticos que se repetem, sem parallax, sem a elasticidade do vidro;
- a troca de tela vira cross-fade.

Em código (leitura nossa):
- uma constante no topo da composição (`const REDUZIDO = false`) troca as molas para `bounce: 0`, e os gestos para fade
  no lugar de x, y, z e desfoque;
- a versão reduzida renderiza numa cópia do projeto, com a constante ligada, como os pilotos (aprovado:
  `<black-motion>/referencias/orquestracao.md`, «Render numa cópia»).
