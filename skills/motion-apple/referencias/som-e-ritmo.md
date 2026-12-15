# Som e ritmo

Leia ao pôr som num movimento e ao acertar as batidas e os respiros de uma cena. A família de sons, a paleta, os
volumes e a mixagem são da skill do formato; aqui fica só o que liga som e movimento:
- **black-motion:** `<black-motion>/referencias/som.md`, com a paleta seca de interface, o `efeitos.py` e o
  `variar.py`;
- **cartão da Ana:** `<reel-ana>/referencias/som.md`, com gravação real e nada «com cara de computador».

## Princípios

- **Causalidade.** Fica óbvio o que causou o som, e o som tem a ver com o material e com a dinâmica da ação
  (`wwdc2019-810`).
- **Harmonia.** Soa como se vê: o pequeno soa pequeno, e o grande soa grave e pesado (`wwdc2019-810`).
- **Utilidade.** O som entra só quando acrescenta: «muitas vezes é boa ideia não acrescentar som» (`wwdc2019-810`).
- **Animação e som se projetam juntos**, mão a mão (`wwdc2017-803`).

## Um som por marco, no quadro do impacto

O marco é o instante em que o movimento muda de forma visível: chega, trava, bate, divide, acende. O som cai no quadro
dele: atraso entre imagem e som «quebra a ilusão» (`wwdc2017-803`). No Digital Crown, a Apple mudou a própria
animação para estalar junto com o som e a háptica (`wwdc2019-810`).

Onde fica o marco:

| Movimento | O som cai | Fonte |
|---|---|---|
| Gesto curto de mola (até ~0,6 s) | no começo do gesto, que já é a batida da palavra. A mola faz metade do caminho em ~0,25 d, e o ataque e a chegada ficam a poucos quadros um do outro | leitura nossa |
| Golpe com quique (bounce 0,3) | no primeiro cruzamento do alvo, em 0,52 d | leitura nossa (`molas.md`) |
| Câmera ou objeto que viaja | com o pico no meio do movimento | aprovado: black-motion, `camera` com `desloc` = metade |
| Saída de cena | com o pico no fim da saída, dentro do respiro | aprovado: black-motion, `virada` |
| Trava da roleta | na palavra falada, ±1 quadro. O estalo final da roda cai na última trava | aprovado: `<black-motion>/referencias/roleta.md` e `som.md` («Roleta») |
| Tensão até a virada | em subida que corta seco no instante, e aí «o som é a resposta» | `wwdc2019-810`; aprovado: black-motion, `subida` |

- **±10 ms.** Na Apple, empurrar o som 10 ms para a frente ou para trás em relação à háptica mudou a experiência
  (`wwdc2017-803`). Num Reel, 1 quadro dura 40 ms a 25 fps e 33 ms a 30 fps, então o som se posiciona na amostra, e
  não no quadro. No golpe principal, ouça ±10 ms antes de fechar (leitura nossa).
- **O mesmo andamento.** Som e imagem são «dois instrumentos»: não precisam tocar a mesma coisa, mas tocam no mesmo
  tempo. No Apple Pay, dois toques simples ficaram melhores que imitar a forma de onda (`wwdc2019-810`).
- **Pela energia.** O volume acompanha a velocidade do impacto (`wwdc2019-810`), e o objeto grande soa mais grave
  (aprovado: `"tamanho": "grande"` no `variar.py`).
- **Pela nitidez.** A batida seca (selo, trava) pede som de ataque rápido. O movimento suave e contínuo pede som
  contínuo em rampa, e não três batidas (`wwdc2019-810`, `wwdc2021-10278`).
- **Na direção.** O som de transição dá profundidade e direção: o envelope passa como um objeto, e a ida soa diferente
  da volta (`wwdc2017-803`). Na black-motion, `camera` var 1 é ar e var 2 é digital (aprovado).

## Quantidade, repetição e limpeza

- **Parcimônia.** «Silêncio é ouro» (`wwdc2018-803`).
  - Linhas em cascata ganham um som só.
  - A roda da roleta soa só no número principal de cada cena, e curta: 0,55 s mais 0,14 s de cauda (aprovado: Reels
    do circuit breaker e do Flávio, 28 e 29/10/2026).
  - Na black-motion, as regras de quantidade moram no `efeitos.py` (`som.md`, «Quantidade»).
- **Repetição.** O mesmo arquivo varia levemente de tom e de volume (`wwdc2017-803`, `hig/playing-audio`), e quando
  repete rápido toca um pouco mais baixo (`wwdc2023-10271`).
  - Na black-motion, o `variar.py` faz isso; os valores estão no `som.md`.
  - No cartão, o mesmo som alterna recortes e arquivos (`<reel-ana>/referencias/som.md`).
- **Curto e limpo.**
  - Som longo segura o ducking da música e irrita (`wwdc2017-803`).
  - Corte o silêncio do começo, faça fade na cauda sem truncar e tire os graves que o celular não reproduz
    (`wwdc2017-803`).
  - No cartão, cada som dura 0,35 s ou mais, ou vai até a cauda natural: os cortes de 0,12 a 0,15 s viraram estalo
    (aprovado).
- **Volume.**
  - Som de interface fica bem mais baixo que o de notificação (`wwdc2017-803`).
  - O efeito não cai em cima da palavra que carrega a frase: vai para o respiro logo depois (aprovado: Reel da Apple).

## Ritmo da cena

- **Batida presa à palavra.** Cada mudança começa no início da palavra que a causa, com o tempo do alinhamento forçado
  (aprovado: gancho de 26/10/2026). O adianto é token do formato: 0,08 s no cartão (`est lead_s`, «o olho precisa
  desse instante») e 0 na black-motion.
- **Respiro.** Quietude, gesto de mola, quietude: depois de um gesto, a câmera segura de 0,4 a 0,8 s antes do próximo
  (aprovado: filme Apple).
- **Leitura.** Um texto fica 0,5 s mais 0,3 s por palavra antes de sair ou mudar (aprovado: black-motion).
- **Densidade.** No cartão, entra um estado novo a cada 3 ou 4 s (aprovado).
- **Silêncio nos respiros vale para o efeito.** A trilha sobe nos respiros (aprovado: o nivelador da black-motion), e
  o efeito fica de fora deles.
