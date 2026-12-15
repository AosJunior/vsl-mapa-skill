# Régua visual do Reel dark

O padrão aprovado do motion. A **linguagem padrão é o filme Apple** (seção abaixo), aprovada no Reel «A IA pensa?»
(05/11/2026): «gostei, faça inteiro agora». O gancho do Reel-base (26/10/2026, «Ficou EXCELENTE! Esse é o padrão do
vídeo todo») segue como base de **roleta, batida presa à palavra, neutralidade, legenda, zonas e conferência**. Antes
dele, duas versões caíram:
- a v1, sem regra visual, hierarquia, brilho nem margem;
- a v2, «preguiçosa»: os dois lados com o mesmo peso e um «pulinho» de escala no número.

A `_regua.md` de cada peça (modelo em `modelos/regua.md`) acrescenta o que é da peça: as cores dos lados, as janelas
das cenas, o gancho aprovado e o contrato da cena. O gancho do esqueleto (`modelos/motion/compositions/gancho.html`)
mostra cada técnica em código. Copie as técnicas, não o layout.

## Fundo, cor e tipo

- **Fundo** preto `#000` com **luz**, do primeiro ao último quadro: uma luz ambiente de uma cor só, vinda do protagonista
  do momento (seção «Filme Apple»). Sem grão, textura nem vinheta pesada.
- **Texto** `#f5f5f7`, apagado `#8e8e93` e mais apagado `#636366`.
- **Superfícies iOS:**
  - cartão `#1c1c1e`, raio 28–30, borda `1px rgba(255,255,255,.10)`;
  - segmentado com trilho `#2c2c2e` (raio 16) e polegar `#636366` (raio 12).
- **Cor só com significado.** Cada lado tem uma cor, definida na `_regua.md`, e o brilho dela em `rgba` de .45 a .9.
  Neutro (terceiros, fonte, dado oficial) fica em branco e cinzas. Um verde de confirmação (`#30d158`) só onde não há
  lado, como no CTA.
  - **Par padrão**, quando a pessoa não traz as cores dela: cobre `#E8B482` (lado A) e azul `#A5C5E5` (lado B). No
    Reel da Apple, eles entraram no lugar do violeta e do ciano, que «naquele tom não me agradam». O esqueleto já vem
    com eles.
  - **Vermelho `#ff453a`** só para erro ou colapso, como o chão que acende quando os acertos despencam. Ele não é cor
    de nenhum lado.
- **Uma família livre**, carregada pelo projeto em `assets/fontes/` (no esqueleto, Inter de 400 a 900).
  - Todo número leva `font-variant-numeric: tabular-nums` e se escreve em português: 1.234.567; 51,79%.
  - Kicker em 800, 30 px, `.16em`, `#8e8e93`, maiúsculas.
  - Título em 900, 84/96 px, `-0.02em`, maiúsculas.
  - Número herói em 900, de 150 a 230 px.
  - Rótulo em 800, de 36 a 44 px.
  - Fonte e rodapé em 600, 28–30 px, `#8e8e93`.
  - **Mínimo de 28 px** em todo texto de leitura.

## Explicador: uma ideia por tela

No Reel que explica um estudo, um teste ou um mecanismo, o design trabalha para a tese ser entendida. A v1 de «A IA
pensa?» encheu a tela de kicker, HUD, rodapé de fonte e selo, e foi reprovada: «o visual o deixou mais confuso do que
didático». A v2, minimalista, foi aprovada: «ficou excelente».

- **Uma ideia por tela:** um título, um desenho e, se houver, um número herói. O resto sai ou espera a vez dele.
- **Fora da tela:** kicker, HUD, rodapé de fonte, selo decorativo, texto de canto e marca d'água.
- **Rótulo de 44 px ou mais.** A fonte aparece uma vez, no print real do estudo, e não num rodapé.
- **O teste vira o desenho:** as regras se desenham (os discos, os pinos, o maior nunca sobre o menor), e o resultado
  usa o mesmo desenho.
- **Categoria que a fala ainda não apresentou fica em branco**, sem cor de lado. Na ordem invertida do Reel da Apple,
  o resultado entrou como «ACERTO DAS IAs», neutro, e as cores dos dois tipos de IA só nasceram no bloco que os
  apresenta (`modelos/roteiro.md`, «A ordem do explicador»).
- **Print real** com até 880 px de largura (x 72–952). Mais largo, ele passa por baixo dos botões do Instagram.

## Filme Apple: a linguagem padrão

Aqui fica a estrutura (plano só, vidro, tipo gigante, limites do render). O movimento em si (molas, emendas com
velocidade herdada, luz e material, som no quadro do impacto, conforto) segue a `/motion-apple` (`kit-video/skills/motion-apple/`).

Nasceu do piloto de 15 s e do vídeo inteiro de «A IA pensa?». Antes dele, o teste só de curvas («foi bem no detalhe
mesmo, será que daria para ir além?») ficou pequeno: o salto veio da **estrutura**. O ato de referência, com o
ledger de emendas no topo, é `referencias/exemplos/filme-apple-ato.html` (veio de
`publicados/geral/2026-11-03-ia-pensa-apple/sequencia/motion/compositions/ousado.html`); copie dele os blocos de
construção: palco 3D, luz ambiente, receita de vidro, gota, tipografia com máscara, helper da mola.

1. **Ato em plano só.** O vídeo se divide em atos, e dentro de cada ato não há corte nem saída-e-entrada de cena:
   um espaço contínuo, uma câmera contínua, e cada estado vira o próximo **pelo mesmo objeto** (o paper aproxima até a
   câmera entrar nele e vira a pílula PERGUNTA; a pílula se divide nas duas pistas). Escreva o **ledger de emendas**
   (objeto, eixo, sentido) no topo do arquivo antes do código; a velocidade casa em toda emenda (`v0` da `MOLA`).
2. **Liquid Glass de verdade.** Pílula, chip e cartão são vidro: refração real do que passa atrás (SVG
   `feTurbulence` + `feDisplacementMap` ou `backdrop-filter` com mapa de deslocamento), borda especular que corre
   quando o objeto se move, sombra cromática leve. O vidro **materializa** (o lensing cresce do zero), nunca faz fade.
   Uma pergunta que vira duas é divisão líquida (gota/metaball: `feGaussianBlur` + `feColorMatrix` de contraste alto,
   ou morph de path). Nunca vidro sobre vidro. O vidro pesa no render: o `check` avisa quando há muitos elementos com
   filtro pesado (27 a 35 por ato no Reel das pistas), e perto de 40 aparecem quadros pretos no começo do render.
   Confira os primeiros quadros do render quando o aviso aparecer.
3. **Tipografia de keynote.** A palavra-chave do momento entra gigante, ocupa a tela como protagonista e depois
   encolhe e **vira o rótulo** do diagrama (geometria casada texto → rótulo). Entra por máscara: a linha sobe de dentro
   de um clip. Em 9:16 o máximo útil é **166–216 px na largura toda**; 300–400 px não cabem.
4. **Profundidade 3D.** Palco com `perspective`, a câmera é o grupo que se move (dolly, leve órbita, foco que muda de
   plano: quem sai de foco ganha `--desfoque` e perde `--luz`). Ponto de fuga estável, sem giro rápido, sem oscilação
   perto de 0,2 Hz. **Regra do plano chapado no Chrome:** texto e diagramas ficam num plano `transform-style: flat`,
   sem z próprio; só o que atravessa a câmera ganha z real. Elementos coplanares dentro de um `preserve-3d` são
   ordenados sem garantia da ordem do DOM e aparecem retângulos atrás dos brilhos. Tire o clip da máscara assim que a
   linha termina de subir. A faixa de brilho em `mix-blend-mode: overlay` sobre um número dentro do palco 3D também
   vira um retângulo branco: ali, o brilho sai. Para achar a borda reta no quadro, clareie o snapshot:
   `ffmpeg -i <quadro>.png -vf "eq=brightness=0.12:contrast=1.6" <claro>.png`.
5. **Respiro.** Quietude → gesto de mola → quietude: um elemento dominante por vez, o resto longe ou fora de quadro, e
   depois de um gesto a câmera segura 0,4–0,8 s parada antes do próximo. Menos elementos, não mais.
6. **Luz no lugar de gradiente.** A luz ambiente é um radial suave de baixa intensidade, que se move e muda de cor com
   o protagonista (no Reel das pistas: azul em «pensam antes», cobre em «direto», branco frio no gancho). Na
   implementação de referência, são as variáveis `--lx --ly --lr --la --cr --cg --cb`.
7. **Molas.** `MOLA` do `assets/mola.js` no lugar de `back.out` e `expo.out` (papéis em `referencias/gsap-hyperframes.md`).
   Interface em `MOLA("ui")`, reposicionamento em `REPOSICIONAR`, saída acelerando até o corte (`kit-video/skills/motion-apple/referencias/curvas-medidas-vane.md`).
   Superfícies, cartões e gráficos **materializam**: `--desfoque` de ~10 px → 0 com escala 0,96 → 1; a saída é o
   inverso, em `power3.in`.
8. **Emendas entre atos.** Atos feitos em paralelo só viram um plano com o contrato de `referencias/orquestracao.md`
   («Contrato de emenda entre atos»).

O resto da seção segue valendo dentro do ato: a superfície escura e os cartões iOS, a cor só com significado, o
protagonista com rim light, a roleta em todo número, a batida presa à palavra e a neutralidade.

### Acabamento

Vem depois da estrutura, nunca no lugar dela («foi bem no detalhe mesmo»). Saiu do teste de movimento e linguagem
visual Apple do mesmo Reel:

- **Repouso quieto:** o que assentou não se mexe sem motivo; sem flutuar, sem pulso ocioso, nada em loop com período
  perto de 5 s em elemento grande. A vida vem da batida da fala.
- **Contêiner estável:** quando só o conteúdo muda (rótulo, valor, ícone), o contêiner fica, o conteúdo antigo sai
  para cima com desfoque e o novo entra de baixo, dentro dele.
- **Fases:** numa entrada composta, primeiro o contêiner (`FASE1`), depois os filhos, na ordem de leitura, com
  `stagger` de 0,04 a 0,08 s (`FASE2`).
- **Traço que se desenha** pelo caminho (`strokeDashoffset`, ou `scaleX`/`scaleY` com a origem no começo), na direção
  do sentido: de cima para baixo no fluxo, da esquerda para a direita no tempo.
- **Raios concêntricos:** raio de dentro = raio do pai − o padding; cápsula = metade da altura.
- **A frente é mais clara:** fundo `#000`, superfície `#1c1c1e`, superfície em foco `#2c2c2e`. O halo de cor fica só
  no protagonista.
- **Espaçamento das letras pelo tamanho:** −0,02 a −0,03 em a partir de 96 px; −0,01 em de 48 a 95 px; caixa alta
  pequena, de 0,04 a 0,08 em. Título em mais de uma linha, entrelinha de 1,05 a 1,15.
- **Gráfico cresce do zero**, com a origem na base, e a forma se mantém quando a complexidade entra em fases.
- **Toque:** onde há polegar, um brilho radial nasce do ponto de toque (`mix-blend-mode: screen`, escala 0,6 → 1,4,
  opacidade 0,5 → 0).
- **Saída pelo mesmo caminho da entrada**, exceto quando a saída cruzaria outro texto (um título que rola sobre o
  seguinte): aí ela sai pelo outro lado.

## Profundidade e luz

Um **protagonista** por momento: grande, na frente e aceso, com rim light na cor dele e luz no chão. O resto fica menor,
mais escuro e desfocado, atrás. Nada disputa o olho com ele.

- **A troca** de protagonista cai na palavra que vira a história. Os dois trocam de escala e de luz ao mesmo tempo
  (`MOLA("estado")`), e a frente (`zIndex`) troca no meio do movimento.
- **Rim light:**
  - uma cópia do recorte com `brightness(0)` e três `drop-shadow` na cor do lado, atrás da foto em P&B;
  - a caixa do retrato tem folga para o halo, porque a máscara corta o que passa da caixa e o halo cortado vira um
    retângulo de luz.
- **Recuo:** as variáveis CSS `--luz` e `--desfoque`, animadas pelo GSAP, apagam e desfocam quem vai para o fundo.
- **Brilho:** uma faixa branca em `mix-blend-mode: overlay`, a 100°, varre o número herói logo depois da última trava.
- **Frase que rola:** duas linhas num contêiner de uma linha com `overflow: hidden`. Uma sai com `yPercent: -110` e a
  outra entra de `110`, as duas em `power3.inOut`, 0,42 s.
- **Elementos iOS que viajam e mudam de estado** (selo em pílula, segmentado, placar, banner). A mudança de dado tem uma
  causa na tela: o polegar desliza, o selo viaja, a linha gira.
- **Escala é profundidade:** aproximar e afastar em `MOLA("camera")`. Número e texto mudam por roleta, cor, luz
  e posição. Nunca por bump de escala, o «pulinho» que derrubou a v2.

## Roleta em todo número

- Todo número na tela gira na roleta (`referencias/roleta.md`).
  - Nasce girando e nunca para num número errado legível.
  - Trava dígito a dígito na palavra falada, com estalo, flash e halo na cor dele.
- Números lado a lado giram com sementes diferentes; com a mesma semente, os rolos mostram a mesma sequência e parecem
  empate.
- O número que retrata o próprio vídeo (duração, timecode, régua do editor) sai da versão final. Na produção-base, a
  régua do CTA ficou com a duração da versão antiga.

## Batida presa à palavra

- **Batida:** cada mudança na tela começa no início da palavra que a causa.
  - O tempo vem do `briefings/palavras-voz.json`, que sai do alinhamento forçado da narração.
  - No código, ele passa pelo `a()` da cena (`VOZ.w`).
  - O Whisper erra até 0,6 s; o tempo dele não entra no código.
- **Início, não fim.** Uma batida presa ao fim de palavra escorrega onde a palavra estica. Letra ou sílaba medida na
  forma de onda vale como âncora fixa.
- **Gancho:** o título já se lê no quadro 0, e algo gira desde o quadro 0. Ele conta a promessa mesmo sem som.
- **Leitura:** 0,5 s + 0,3 s por palavra antes de um texto sair ou mudar. O último quadro do vídeo fica parado e legível.
- **Ease por papel.** Cada elemento entra do jeito do papel dele; o mesmo fade em tudo é o que denuncia vídeo
  genérico.
  - chegada, câmera, cor e mudança de estado em `MOLA` (`pousar`, `camera`, `luz`, `estado`);
  - saída em `power3.in`, 40–50 % mais curta que a entrada, pelo mesmo caminho da entrada.
  - Só posição quica (`pousar`, `impulso`); opacidade e cor assentam com `bounce` 0.
- **Transições:** no filme Apple, a emenda é o objeto que vira o próximo estado. Em cena avulsa, de 3 a 5 tipos no vídeo,
  cada uma causada por algo na tela.
  - A cena recebe a tela como a anterior deixou e entrega pronta para a próxima; o briefing diz o que recebe e entrega.
  - Na saída, tudo some em `power3.in`; nada da cena aparece depois dela.

## Margens seguras do Reel (1080×1920)

| Faixa | Uso |
|---|---|
| y 250–1430, x 72–1008 | conteúdo das cenas, com respiro e alinhamento centrado |
| y 1440–1580 | só a legenda |
| acima de y 230 e abaixo de y 1600 | coberto pela interface do Instagram: nada importante |
| x ≥ 960, entre y 1120 e 1600 | coberto pelos botões de curtir, comentar e enviar |

Halo e brilho que vazam de propósito ficam dentro da zona das cenas.

## Legenda

Uma camada própria (`compositions/legenda.html`, track `captions`), por cima das cenas e com a janela do vídeo inteiro,
palavra por palavra. Os grupos saem do `node briefings/legenda-grupos.cjs`: ele lê o `briefings/palavras-voz.json`,
aplica as regras abaixo e grava o `assets/legenda-grupos.js`, que a legenda carrega. A legenda vive no tempo real, sem
`VOZ.w`, ao contrário das cenas: rode o script de novo sempre que a narração mudar, no texto ou no tempo.

- **Grupos** de 2 a 4 palavras, uma linha por vez, cortados onde a fala respira: pontuação ou pausa de 0,25 s. O número fica
  com a unidade («1,2 milhão», «300 mil») e o pedido do CTA fica inteiro («comente ECD»).
- **Linha:**
  - linha de base em y 1515, centrada, dentro de x 110–950 (840 px);
  - Inter 700, 60 px, `-0.012em`, `#f5f5f7`, com sombra suave;
  - a linha que passa de 840 px desce até 52 px ou vira dois grupos.
- **Acender:** a palavra ainda não falada fica a 0,32 e acende 0,03 s antes do início dela; sobe 3 px e volta.
- **Cor de significado**, até duas palavras por linha:
  - o nome de um lado, na cor dele (800);
  - número, sigla e fonte do dado, em branco 800;
  - a palavra do CTA em 900, a 1,2 em;
  - terceiros, em branco.
- **Troca de linha:**
  - a que sai sobe 10 px e apaga em 0,12 s (`power3.in`);
  - a que entra vem de 10 px abaixo em 0,2 s (`power3.out`), com as palavras apagadas;
  - nunca duas linhas juntas;
  - numa pausa de mais de 0,6 s, a linha sai 0,35 s depois do fim e a tela fica sem legenda.
- **Começo e fim:** o gancho com a frase escrita na tela fica sem legenda, e ela começa depois dele (`--de`). Trecho
  com a frase já grande na tela também sai (`--sem`). A última linha fica até o fim.

## Marca d'água

Só quando o briefing pede. No explicador ela fica de fora: no Reel da Apple, a pessoa pediu «pode tirar inclusive a
marca d'água», e o vídeo foi ao ar sem ela. Sem marca d'água, a camada `#marca-dagua` do `index.html` fica, com o texto
vazio.

- O @ do briefing no centro do quadro, em Inter 400, 60 px, branco a **10 %**. Fica parado do primeiro ao último
  quadro, por cima de tudo.
- É uma camada do `index.html`, com `data-layout-ignore`.
- 10 % é a régua: a 12 %, ela competiu com as barras.

## Neutralidade quando houver lados

- **Mesmo tratamento** quando o dado não separa os lados: mesmo tamanho, luz, altura, curva, duração, instante e som.
- **Protagonismo é do dado:** vai para quem o dado põe na frente naquele trecho e troca quando o dado troca.
- **Só o que o dado mede.**
  - Seta, fluxo ou empilhamento sugerem causa ou migração («quem estava em A passou para B»); ficam de fora quando o
    dado não mede isso.
  - Comparação de tamanho vai lado a lado, na mesma escala, com as barras separadas.
- **Terceiros e neutros** ficam sem cor de lado (branco e cinzas) e, se o briefing pedir, sem retrato.
- **Atribuição:** a leitura de alguém aparece com o nome de quem disse, e pesquisa vem marcada como pesquisa, com
  instituto e data («PESQUISA · INSTITUTO, MÊS/ANO»).
- **A cor do lado fica só no lado.** Palavra que vale para os dois não herda a cor de um deles. No Reel da Apple,
  «LEMBRANDO» e «SÓ REPETE» em cobre, a cor das IAs que «respondem direto», sugeriam que só esse tipo repete, quando
  quem errou o rio foi uma IA que pensa antes. As duas palavras passaram para o branco, com a mesma luz.
- **Hipótese leva o marcador na tela.** Quando a fala diz «talvez» ou «provável», a tela mostra a palavra em 44 px ou
  mais, ou a legenda fica ligada no trecho. Sem isso, a hipótese se lê como fato.
- **Fecho:** os lados voltam ao mesmo plano, com o mesmo tamanho, a mesma luz e a mesma altura.

## Citação em balão

A fala de alguém vai na tela em primeira pessoa, literal e entre aspas, num balão de fala preso à foto de quem disse.
A voz continua em terceira pessoa («Flávio promete que será a voz da nação»), e o balão mostra a frase como ela foi
dita («Eu serei a voz e a liderança da nossa nação»). Assim a narração não soa estranha e a citação fica exata.

- Os dois lados recebem o **mesmo balão**: o mesmo componente, copiado de uma cena para a outra, com a mesma foto
  (tamanho, recorte, filtro e luz), o mesmo grifo e o mesmo som. No Reel do Flávio, o balão do Lula saiu diferente
  e precisou ser refeito.
- O balão leva a fonte e a data no rodapé, como toda imagem real.
- Durante o balão, a legenda sai (`--sem` no `legenda-grupos.cjs`), porque a frase já está grande na tela.
- Palavra forte de quem cita («fugiu», «fraude») só aparece entre aspas e atribuída.

## Lint e contrato do movimento

- **Anime transformação e opacidade:** `x`, `y`, `scale`, `rotation` e `autoAlpha`; `clipPath`, filtros e cores
  também valem.
  - Barra que cresce é `scaleX` com `transform-origin`.
  - Caixa que abre é `clipPath: inset(...)`.
  - Posição é `x`/`y` a partir do lugar do CSS.
- **Sem animar `left`, `top`, `width` ou `height`.**
  - `left` e `top` dão erro no check (`gsap_non_transform_motion`).
  - `width` e `height` passam no check, mas tremem do mesmo jeito no render, porque o navegador arredonda o pixel. O
    gancho-base animava `width` no placar.
- **Um tween por propriedade por vez** no mesmo alvo. Depois de um `fromTo`, os tweens seguintes dessa propriedade são
  `to`.
- **`autoAlpha`, `display` e `visibility`** vão nos filhos, nunca no `.clip`.
- **Vazamento de propósito leva marca:**
  - `data-layout-allow-overflow` no brilho que viaja, na frase que rola e na caixa com folga de halo;
  - `data-layout-allow-overlap` em texto sobre texto de propósito;
  - `data-layout-ignore` na marca d'água.
- O resto do contrato do render (timeline pausada, determinismo, `<audio>` com `id`, fontes) está em
  `referencias/gsap-hyperframes.md`.

## Conferência por snapshot

Depois de cada mudança, na raiz do projeto motion:

1. `npx hyperframes check`, sem erro. Os falsos positivos conhecidos estão na `_regua.md` da peça. O
   `first_frame_empty` pode acusar à toa mesmo com o título legível no quadro 0, e a miniatura com
   `data-layout-ignore` (o texto pequeno de propósito no CTA) passa no `text_below_floor`.
2. `node briefings/conferir-faixa.cjs`, sem erro: acusa texto de cena abaixo de y 1430, na faixa da legenda e da
   interface do Instagram. Texto escondido sob máscara também conta: no Reel das pistas, «OU» e «REPETE?» tiveram de
   nascer de um recorte, em vez de esperar sob a máscara na faixa da legenda.
3. Snapshot no **tempo real**. Converta os tempos do código com `node briefings/tempo-real.cjs <tempos>` e passe o
   resultado ao `npx hyperframes snapshot --at <t1>,<t2>,… --no-end`.
   - Tire um quadro em cada palavra-gatilho, mais um na entrada e um na saída da cena.
   - Abra cada PNG; o comando diz a pasta.

Em cada quadro, confira:
- **texto com texto:** nada se cruza nem encosta (título e subtítulo, rótulo e número, legenda e cena);
- **texto com barras:** respiro entre o texto e barra, cartão, moldura, traço ou halo;
- **zona:** tudo dentro de y 250–1430 e x 72–1008, nada cortado na borda;
- **restos:** nada da cena anterior; nada da cena depois da saída dela;
- **hierarquia:** um protagonista;
- **número:** o travado é o do `fatos-verificados.md`, e no quadro do início ele já gira.

Quadro parado não mostra ritmo: para a roleta, tire quadros a cada 0,03 s em volta das travas (`referencias/roleta.md`).
A conferência fecha quando cada batida do briefing foi vista no quadro dela e o `check` e o `conferir-faixa` passam.
