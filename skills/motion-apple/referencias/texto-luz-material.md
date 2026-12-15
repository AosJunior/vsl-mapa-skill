# Texto, luz e material

Leia quando a cena tiver título, palavra-chave, número herói, materializar, destaque, brilho, sombra ou vidro.

## Texto que entra

- **Por linha ou por palavra.** A opacidade sobe, o desfoque vai a 0 e o y assenta por mola (`wwdc2024-10151`).
- **Tempo.** Para o caso dela, a Apple achou 0,9 s para um bloco entrar, com ritmo linear entre os elementos. Os
  formatos aprovados são mais curtos, e vale o token do formato; 0,9 s é o teto de um bloco:
  - cartão: o título de abertura digita em até 0,6 s (`titulo_digitado_max_s`), cada palavra de 0,35 a 1 de opacidade
    com o desfoque saindo (`tipo()`);
  - black-motion: o título entra por palavra em 0,13 s, com blur de 6 px → 0 e stagger de 60 a 120 ms.
- **Palavra-chave.** A animação completa fica só nela; o resto entra com fade de 0,2 s (`wwdc2024-10151`). Animar
  glifo a glifo deixa pouco tempo para cada um e fica «mais do mesmo».
- **Nada que dependa do número de linhas.** A linha muda com o texto e com o tamanho, e a animação quebra junto
  (`wwdc2024-10151`).
- **A linha sobe de dentro de um recorte**, e o recorte sai quando ela termina de subir (aprovado: régua da
  black-motion, «Filme Apple», item 3).
- **Texto pousado fica parado.** O movimento passa para o próximo elemento (repouso quieto; aprovado: black-motion).
- **O texto segue legível enquanto a câmera anda** (aprovado: VOX).
- A palavra gigante que vira rótulo é emenda: ver `emendas-e-continuidade.md`.

## Destaque

- **Profundidade, tamanho, cor e luz.** O protagonista fica maior, na frente e aceso; o resto recua, menor, mais escuro
  e desfocado, com `--luz` e `--desfoque` (aprovado: gancho do «como o Lula venceu», 26/10/2026; «Um protagonista
  por vez», no cartão).
  - A troca de protagonista cai na palavra que vira a história. Os dois trocam de escala e de luz juntos, com a mola
    `estado`.
  - É o Scale da Apple, que muda e persiste para destacar o que foi escolhido (`hig/sf-symbols`).
- **Nunca bump de escala.** Número e texto mudam por roleta, cor, luz e posição, nunca por um bump de escala (cresce e
  volta). O «pulinho do 4» derrubou a v2 do gancho como «vergonhoso» (aprovado: 26/10/2026).
  - Por isso o Bounce dos SF Symbols (escala breve que volta ao estado inicial) não entra em número nem em texto.
  - O número em roleta segue `<black-motion>/referencias/roleta.md`.
- **Comparação em escala.** Comparar valores vira área ou barra em escala, ocupando a zona, com a câmera revelando o
  tamanho do pequeno ao gigante. Número em texto pequeno, com enfeite sem função, foi «preguiçoso» (aprovado: AD «mar
  de anúncios», 26/10/2026).
  - O gráfico cresce do zero, com a origem na base (`wwdc2022-110340`; aprovado: black-motion).
- **Teste de apertar os olhos.** O olho vai para o que pesa mais. Se não for o que importa, falta hierarquia
  (`wwdc2025-359`).

## Aparecer e sumir por luz: materializar

- **A Apple não faz fade.** O Liquid Glass se materializa variando a dobra de luz (lensing), e não com fade
  (`wwdc2025-219`).
- **Em vídeo**, materializar é desfoque de 6 a 10 px → 0, escala de 0,9–0,96 → 1 por mola e opacidade curta (leitura
  nossa). Aprovado assim:
  - cartão, `entra()`: opacidade em 0,22 s linear, escala de 0,9 pela mola `entra`, blur de 6 px saindo em 0,4 s;
  - black-motion: `--desfoque` de ~10 px → 0, com escala de 0,96 → 1.
- **Sumir** é o inverso, curto: `some()` em 0,35 s no cartão; saída em `power3.in` (aprovado).
- **Transição feita sob medida.** A «Twirl» da Apple soma escala de 0,5 → 1, opacidade, blur, rotação e brilho na
  entrada, e na saída continua girando no mesmo sentido. «Uma boa transição se encaixa no contexto e não parece
  enxertada» (`wwdc2024-10151`).

## Brilho

- **Brilho do ponto de contato.** O brilho nasce sob o dedo e se espalha pelo elemento e pelos vizinhos de vidro
  (`wwdc2025-219`). Aprovado na régua da black-motion («Acabamento», «Toque»):
  - um radial em `mix-blend-mode: screen` no ponto do polegar;
  - escala de 0,6 → 1,4 e opacidade de 0,5 → 0.
- **Highlight que corre.** Na interação, as luzes se movem no espaço e percorrem a silhueta (`wwdc2025-219`). No filme
  Apple, a borda especular corre quando o objeto se move (aprovado).
- **O brilho que varre o número herói** depois da última trava é uma faixa em overlay a 100° (aprovado). Dentro do palco
  3D ela vira um retângulo branco, então ali o brilho sai.
- O blend `screen` sempre clareia: as sobreposições brilham (`wwdc2021-10021`).

## Sombra e profundidade

- **Quanto maior, mais espesso.** O elemento maior tem sombra mais profunda, refração mais forte e luz mais suave
  (`wwdc2025-219`).
- **Sombra por fundo.** A sombra fica mais opaca sobre texto e mais leve sobre fundo claro liso (`wwdc2025-219`).
- **No escuro, a frente é mais clara** (`wwdc2019-808`). Aprovado na black-motion: `#000`, depois `#1c1c1e`, depois
  `#2c2c2e`.
- **Três planos rasos:** a frente maior, o meio de referência, o fundo menor (`wwdc2023-10197`).
  - No VOX: fundo a 0,25×, mesa a 1× e primeiro plano a 3× (aprovado).

## Vidro

- **A regra da Apple** (`wwdc2025-219`):
  - vidro só na camada de navegação, nunca no conteúdo;
  - nunca vidro sobre vidro;
  - Regular é o padrão; Clear só sobre mídia rica e com escurecimento por baixo;
  - tint só na ação primária.
- **Em vídeo** não existe camada de navegação. O vidro fica nos objetos que fazem papel de interface no filme
  (aprovado: régua da black-motion, «Filme Apple», item 2; cápsula do cartão):
  - pílula, chip, rótulo e cartão, com refração real do que passa atrás;
  - o texto de leitura e o gráfico ficam sem vidro;
  - o rótulo em vidro escuro sobre vídeo é o Clear com escurecimento: `rgba(16,16,18,.55)` com `blur(14px)`, no cartão.
- **O vidro se materializa.** O lensing cresce do zero, e nunca entra em fade (`wwdc2025-219`; aprovado).
- O movimento reduzido desliga a elasticidade do vidro: ver `conforto.md`.
- **Limites do render.** Leia `<black-motion>/referencias/regua-visual.md`, «Filme Apple», itens 2 e 4, antes de pôr
  vidro ou brilho num palco 3D. Lá estão:
  - os filtros pesados por ato, com quadros pretos perto de 40;
  - o plano chapado no Chrome;
  - o overlay que vira retângulo no 3D;
  - o snapshot clareado para achar a borda reta.

## Luz ambiente e fundo

- **Fundo vivo é a luz ambiente.** Uma cor só, vinda do protagonista, que se move e muda de cor com ele (aprovado:
  régua da black-motion, «Filme Apple», item 6, com as variáveis `--lx --ly --lr --la --cr --cg --cb`).
- **Peça da marca:** fundo liso, sem grão nem ruído (`CLAUDE.md` do repo).
- **Ainda não testado:** mesh gradient e ruído lento (domain warping) movidos pelo tempo da timeline são técnicas da
  Apple para fundo vivo (`wwdc2024-10151`, `wwdc2026-322`). Nenhuma peça aprovada as usou; só entram com piloto
  aprovado.
- Passar do escuro ao claro pede transição lenta: ver `conforto.md`.
