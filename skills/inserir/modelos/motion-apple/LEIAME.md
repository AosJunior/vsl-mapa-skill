# Motion do Reel "o Claude dá um pau no ChatGPT" (mods do Claude Code)

Reel de 92 s do Junior (@claudedescomplicado). Ele abre falando para a câmera (selfie), depois filma a tela do Mac mostrando
dois **mods** que criou para o Claude Code (a faixa de frameworks "kit-trilha" e o painel "Árvore de delegação"), e fecha de
novo em selfie, ensinando a pedir o mod ao Claude e pedindo para seguir o perfil. A decupagem está pronta.

Conceito: **tudo o que ele fala acontece na tela, no instante em que ele fala** (metalinguagem), com acabamento de
estúdio: linguagem Apple (HIG, iOS 26), suave e precisa, **sem cara de IA**. A filmagem da tela do Mac é tremida e com o dedo
na frente: nós redesenhamos os mods de verdade, limpos e legíveis, a partir do código-fonte deles e dos quadros da filmagem.
Os dados reais estão em `dados/reais.json`. A filmagem continua visível numa janela embaixo, como prova de que é real.

**A correção que o Junior trouxe do Reel anterior:** o único defeito foi o gancho. Um rosto falando sozinho não parou o
scroll. Este gancho precisa de emoção e inserção desde o quadro 0, com um título chamativo que desliza e uma tela dividida
em que o ChatGPT e o Claude brigam. Ele pediu para ser surpreendido.

## Como a peça funciona

- `index.html` monta o palco 1080×1920 e carrega `motor.js`, depois as cenas (`cenas/<nome>.js` + `.css`).
- `motor.js` desenha o vídeo (quadro do instante t) e o **palco**: nos trechos de `dados/roteiro.json → palco` o vídeo vai
  para uma janela com a geometria do trecho (`geometrias`), e o mesmo vídeo desfocado vira o fundo. Fora desses trechos o
  vídeo fica em tela cheia. As transições usam mola. **Quem decide janela, tela cheia e enquadramento é o motor; as cenas só
  ocupam a zona de conteúdo.**
- Cada cena registra: `M.cena("nome", { z, init(raiz) { /* monta o DOM */ }, update(t, L) { /* estilos em função de t */ } })`.
  `raiz` é um `div.cena` absoluto sobre o palco inteiro (1080×1920). `L` é o layout do instante (abaixo).
- O render chama `renderiza(t)` quadro a quadro (30 por segundo). **Tudo é função pura de t**: nada de `transition` ou
  `animation` do CSS, `setTimeout`, `Date.now()` ou `Math.random()` (use `M.aleatorio(seed)`). Quadros podem ser pedidos fora
  de ordem e por vários processos ao mesmo tempo.
- Fora da janela de tempo da sua cena, deixe tudo `display:none` (inclusive filhos que você moveu): nada pode vazar.

## Rodar e conferir (de dentro de `motion/`)

```
node render.mjs --tempos 2.2,3.1,3.4 --saida ../revisao/<cena>/r1 --folha                 # quadros + folha.jpg
node render.mjs --tempos 3.1 --saida ../revisao/<cena>/r1-debug --folha --debug             # com zonas e rosto
node render.mjs --video ../previas/<cena>.mp4 --de 0 --ate 6 --escala 0.5                   # trecho em vídeo, sem som
node render.mjs --pagina index-gancho-a.html --tempos 1,3.1 --saida ../revisao/gancho-a/r1 --folha   # outra página
```
Abra as imagens com Read. `--debug` pinta em vermelho as áreas cobertas pela interface do Instagram, em ciano a zona de
conteúdo, em amarelo a linha de base da legenda e a caixa do rosto. O render imprime "avisos da página" com erros de
console: zere todos os da sua cena (404 de arquivo de outra cena que ainda não existe pode ser ignorado). O padrão é
`--escala 0.5` (540×960); a final sai em 1080×1920 com `--escala 1 --fundo 1080`, então nada pode depender da escala.
Para ver movimento, gere o trecho em vídeo e faça uma rajada de quadros (`--tempos` a cada 0,033 s) nas entradas.

## Coordenadas, zonas e geometrias

- Tudo em px de 1080×1920. 1 pt do iPhone ≈ 2,6 px.
- **Interface do Instagram**: nada importante acima de y 230 nem abaixo de y 1600; de y 1120 a 1600, x ≥ 960 fica sob os
  botões de curtir, comentar e enviar.
- **Geometria "dividida"** (gancho, de t < 0 até 4,40): o vídeo ocupa a metade de baixo, `{x:0, y:960, w:1080, h:960}`, sem
  canto, na escala 1,0 com o rosto centrado. A zona da cena é a metade de cima `{x:0, y:0, w:1080, h:960}` (o útil vai de
  y 240 a 960). Emenda em y 960.
- **Geometria "palco"**: o vídeo fica na janela `{x:108, y:866, w:864, h:744, r:70}` na escala 0,80 (com o rosto, ou o foco da
  tela do Mac, no centro). O conteúdo vive **dentro da zona `{x:80, y:236, w:920, h:536}`** (y 236 a 772). A faixa entre a
  zona e a janela (y ≈ 790–860, base 838) é da legenda.
- **Tela cheia** (32,62–34,95, tela do Mac; 63,36–65,90, selfie): só legenda, no alto (base 330). Há zoom seco do motor nesses
  trechos (`roteiro.zoom`).
- De 4,40 a ~5,0 a geometria se transforma de "dividida" em "palco" (mola): a metade de baixo vira a janela arredondada.
  O vídeo corta da selfie para a tela do Mac em 5,03, dentro da janela.

## API do motor (`window.M`)

| Função | O que faz |
|---|---|
| `M.mola(dt, {resposta, amortecimento})` | mola no modelo do SwiftUI; 0 em dt ≤ 0, tende a 1 |
| `M.MOLA.agil / suave / viva / saida` | molas prontas: entrada (.snappy), movimento (.smooth), com graça (use pouco), saída |
| `M.presenca(t, de, ate, {entra, sai})` | 0→1 com mola em `de`, volta a 0 com mola em `ate` (null = não sai) |
| `M.passos(t, [[t0,v0],[t1,v1,mola?],...])` | valor que muda de alvo em vários instantes, cada mudança com mola, sem salto |
| `M.materializa(el, p, {y, x, escala, desfoque})` | aparecer à Apple: opacidade, subida curta, escala |
| `M.entre`, `M.mapa`, `M.lerp`, `M.clamp`, `M.ease.saida/entrada/meio`, `M.bezier(...)` | utilidades |
| `M.fmt(115000)` | "115.000" |
| `M.aleatorio(seed)` | gerador determinístico |
| `M.palavras`, `M.acha("pau")`, `M.acha("claude", 2)` | palavras com tempo (s): `{w, ini, fim}` (já corrigidas: Claude, ChatGPT, subagents) |
| `M.roteiro.deixas` | os tempos combinados de cada evento (tabela abaixo) |
| `M.rosto("junior", t)`, `M.naTela(caixa, t)`, `M.camera(t)` | rosto no vídeo, o mesmo na tela com o palco aplicado, posição/escala do vídeo |
| `M.layout(t)` → `L` | `{s, quadro, zona, legendaBase, geo, trecho, escala}`: `s` é o peso do palco (0 tela cheia, 1 janela); `geo` é "dividida", "palco" ou "cheia" |
| `M.precarrega(urls)` | o motor espera essas imagens decodificarem antes do primeiro quadro |

Imagens em `/brutos/imagens/`: `icone-claude.png`, `icone-chatgpt.png`, `icone-instagram.png` (1024², ícones oficiais da
App Store, quadrados: aplique a máscara de canto do iOS, raio ≈ 22,4% do lado) e `claudedescomplicado-perfil.jpg` (1080²).
Fontes (já em `estilo.css`): SF Pro Display (400–900, itálicos 700–900), SF Pro Text, SF Pro Rounded (600–900), New York,
SF Mono (400–700). Tokens de cor em `estilo.css` (iOS, Claude escuro `--cc-*`, mod árvore `--av-*`).

## Linha do tempo (tempos do vídeo cortado; palavra → s)

| t (s) | fala | o que acontece | cena |
|---|---|---|---|
| 0,00–4,40 | «É exatamente por isso que o Claude dá um pau no ChatGPT» | tela dividida: em cima, a luta ChatGPT × Claude com título deslizante; embaixo, o Junior | gancho |
| 2,24 / 2,46 | «Claude» / «dá» | o Claude se prepara / avança | gancho |
| 3,06–3,32 | «pau» | **impacto**: o ChatGPT apanha | gancho |
| 3,32–4,16 | «no ChatGPT» | nocaute | gancho |
| 4,30–4,92 | «presta atenção» | a tela dividida vira palco; o ícone do Claude vencedor vai para o centro da zona | gancho |
| 4,95 | — | o ícone do Claude abre o app (Claude Code, escuro) | claudecode |
| 5,12–7,46 | «Todo mundo já sabe que o Claude lançou os mods» | aviso de "mods" no app | claudecode |
| 8,44 / 8,92 | «alterar» / «interface» | a interface muda ao vivo: entra a faixa de frameworks e o painel lateral | claudecode |
| 10,76–12,58 | «Mas como que isso ganha uma vantagem?» | a câmera aproxima da faixa | claudecode |
| 16,98 / 17,66 / 18,44 | «vídeo» / «site» / «código» | três pílulas, uma por palavra | claudecode |
| 19,74–20,72 | «coloco eles aqui» | as pílulas entram na faixa (seletor de trilha) | claudecode |
| 23,92–27,20 | «como eles funcionam e o que cada um desses itens faz» | a faixa abre a lista numerada; os itens acendem um a um | claudecode |
| 28,16–30,82 | «não perco nenhuma das skills» | cada etapa ganha ✓ | claudecode |
| 31,92 | «atualizadas» | a faixa se atualiza ("próximo:" muda) | claudecode |
| 32,62–34,95 | «E o melhor deles é esse aqui» | tela cheia da filmagem real (ele aponta o painel); zoom seco 1,12 em 33,70 | — |
| 35,86–38,44 | «controlar a janela de contexto do orquestrador» | quadro do Orquestrador: barra até 258k de 1.0M | arvore |
| 39,02 / 40,84 | «subagents» / «rodando agora» | 31 agentes / 3 rodando | arvore |
| 42,22–45,30 | «quantos tokens foram queimados» | 3.7M Σ janelas sobe; 437k Σ gerados | arvore |
| 45,34–50,28 | «como eles estão orquestrando e a função de cada um» | a árvore de delegação desce; os tipos acendem | arvore |
| 50,28–54,12 | «Esse agente aqui… 720 mil tokens» | a linha do workflow em destaque, contador até 720k | arvore |
| 54,80 / 55,64 / 56,32 | «implementador» / «revisor» / «crítico» | os filhos aparecem, um por palavra | arvore |
| 57,14–58,36 | «o crítico devolve para o implementador» | seta do crítico de volta; entra o implementador "ajuste…" | arvore |
| 58,56 | «ele abre outro» | entram revisor 2 6 e crítico 2 6 (rodando) | arvore |
| 60,06–63,40 | «sempre gerindo uma bela janela de contexto» | os contextos ficam na faixa verde "genialidade" | arvore |
| 63,36–65,90 | «Ah, mas como que eu faço aqui, não sei o quê?» | tela cheia (selfie, emoção); zoom seco 1,14 em 65,20 | — |
| 65,92–68,70 | «É simples, o Claude é descomplicado, só pede para ele.» | palco; o campo de digitar do Claude aparece | prompt |
| 68,80–76,44 | o prompt falado | o prompt é digitado palavra a palavra, junto com a fala | prompt |
| 78,64 | «print» | captura de tela à iOS: flash e miniatura no canto | prompt |
| 79,96–86,46 | «…nunca mais vai ter uma resposta ruim… melhor da sua janela de contexto» | medidor da janela de contexto na faixa "genialidade" | prompt |
| 86,64–89,42 | «continuar usando IA do jeito certo» | cabeçalho do perfil @claudedescomplicado | final |
| 89,66 | «seguir» | toque no Seguir → Seguindo | final |
| 91,14–91,72 | «Vai, segue aí.» | ênfase final | final |

## Régua visual (Apple + anti-slop)

Leia antes de desenhar: `referencias/hig-motion.md`, `hig-materials.md`, `hig-typography.md` e, do /impeccable,
`~/.claude/skills/impeccable/reference/craft-floor.md` e `animate.md`.

- **Tipo**: SF Pro Display de 52 px para cima, SF Pro Text abaixo. Pesos Regular a Black; nada de Light/Thin. Tracking de
  títulos grandes entre -0,02 e -0,03 em. Algarismos que mudam usam `.tabular`. Texto mínimo de 30 px; o que precisa ser lido
  no celular, 40 px ou mais.
- **Cor**: cores de sistema do iOS, do app do Claude (escuro) e as cores reais do mod. Sem gradiente em texto, sem neon, sem
  halo brilhante, sem roxo de IA.
- **Material**: interface escura do Claude sobre o fundo desfocado ganha borda de 1 px `rgba(255,255,255,.10)` e sombra macia
  deslocada (`--sombra-cartao`). Liquid Glass só em controles, com parcimônia, nunca vidro sobre vidro. `backdrop-filter` só
  funciona se nenhum ancestral tiver `opacity < 1`, `filter`, `mask` ou `mix-blend-mode`.
- **Forma**: cartões com raio 44 px, janelas 36 px, controles em pílula. Sombra com deslocamento e desfoque.
- **Movimento**: entradas com `M.MOLA.agil` (0,35 a 0,6 s), deslocamentos com `.suave`, saídas mais rápidas (`.saida`).
  Materializar = opacidade + escala de 0,94 a 0,97 + subida de 20 a 40 px. Continuidade antes de corte: a forma que já está na
  tela se transforma na próxima. Sem quique de reflexo (amortecimento ≥ 0,8), sem giro 3D decorativo, sem partícula
  decorativa. Cada evento cai na palavra (±0,1 s); o movimento começa um pouco antes para **chegar** na palavra.
  **Exceção do gancho**: a luta pode e deve ter física de impacto (antecipação, pausa no golpe, tremor, arremesso), feita com
  a mesma precisão: é ela que para o scroll.
- **Interface real**: os mockups seguem a interface de verdade (app do Claude, mods dele, Instagram), redesenhada com precisão
  e maior para ler no celular. Nada de rótulo acima de título, numeração decorativa, emoji ou ícone de fonte Unicode
  (os glifos ◆ ● ◐ ▲ ↑ ├─ ╰─ ⇄ › ✓ são parte da interface real dos mods e podem ser usados).
- **Texto**: português do Brasil, só fato da fala ou dado real de `dados/reais.json`. Nada inventado.

## Antes de entregar a sua cena

1. Quadros de cada deixa e de cada entrada/saída (inclusive com `--debug`); olhe todos com olho de diretor de arte.
2. Rajada de quadros a cada 1/30 s em cada entrada e no movimento principal: curva suave, sem salto, sem piscar.
3. Um trecho em vídeo (`--video ... --de --ate`) da sua cena inteira; confira o ritmo contra a fala (a legenda.srt de
   `../../decupagem/legenda.srt` e `dados/palavras.json` dão os tempos).
4. Rosto nunca coberto; nada na interface do Instagram; texto exato e com acento; zero aviso de console da sua cena.
5. **Não edite** `motor.js`, `estilo.css`, `index*.html`, `render.mjs` nem `dados/`. Se precisar de algo deles, descreva
   no seu retorno. Só os seus arquivos de `cenas/`.
