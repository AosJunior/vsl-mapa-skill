---
name: motion-apple
description: Movimento no método Apple para vídeo renderizado em HyperFrames + GSAP (Reel), com a mola pronta em `assets/mola.js`. Use ao animar ou revisar o movimento de uma cena, escolher ease ou mola, emendar cenas ou atos com velocidade herdada, ou sincronizar som ao movimento.
---

# /motion-apple

O método de movimento da Apple traduzido para Reel renderizado. Vídeo é keyframe por natureza: tudo é pré-definido e
nada se redireciona ao vivo. O ganho está em simular a **mola** dentro da timeline, cuidar de cada **emenda** e dar a
cada propriedade o seu tempo.

A base é a pesquisa `<pesquisa>/sintese/06-videos-motion.md` (o núcleo), com as sínteses 02 e 07. Os números de mola
foram calculados por nós e o `node assets/mola.js` os reproduz.

Esta skill dá o método e a mola. A skill que produz a peça (/black-motion, /inserir, /reel-ana, /vox-mapa) traz os
tokens do formato (cores, zonas, molas nomeadas, adianto) e o contrato do render (`referencias/gsap-hyperframes.md`
dela). Quando um número do formato difere do daqui, vale o do formato.

**Marcas** nos arquivos:
- `wwdcAAAA-NNN` ou `hig/…`: regra da Apple, com a fonte na pesquisa.
- **(leitura nossa)**: tradução nossa para GSAP ou vídeo.
- **(aprovado: peça, data)**: regra de peça aprovada. Onde ela diverge da Apple, ela manda.

**Caminhos:**
- `<pesquisa>`: `~/Developer/claude-descomplicado/pesquisa/2026-11-03-apple-design`
- `<black-motion>`: `~/.claude/skills/black-motion`
- `<inserir>`: `~/.claude/skills/inserir`
- `<reel-ana>`: `~/Developer/claude-descomplicado/.claude/skills/reel-ana`
- `<vox-mapa>`: `~/.claude/skills/vox-mapa`

## Regras fixas

- **O método, nunca os ativos.** Vídeo público não leva nada da Apple: as fontes (SF Pro, SF Compact, SF Mono, New
  York, `-apple-system`), o logo da maçã, os SF Symbols e as molduras de aparelho (bezels). A licença veta. Copie o
  comportamento (mola, emenda, luz) e desenhe com as fontes e os ícones do formato.
  - No «A IA pensa?» (05/11/2026), o estudo era da Apple, e o logo entrou como fonte do fato, igual a qualquer logo
    real (`<black-motion>/referencias/exemplos/filme-apple-ato.html`). Esse é o único uso que se conhece.
- **Kit pago.** Esta skill faz parte do kit de vídeo da imersão. Conteúdo público (Reel, carrossel, aula aberta)
  ensina com as ferramentas do mercado, não com ela.
- **Estrutura antes de curva.** Aplicar o estilo Apple muda a estrutura da peça: plano só, câmera, palavra gigante
  que vira rótulo, vidro, respiro. Mola e desfoque são acabamento. A versão só de curvas foi reprovada: «foi bem no
  detalhe mesmo, será que daria para ir além?» (aprovado: «A IA pensa?», 05/11/2026). Quando pedirem o estilo,
  proponha a estrutura e faça um piloto curto antes do vídeo inteiro.

## O que faz o movimento parecer Apple

Os oito princípios da seção 6 da síntese 06, com os ajustes do aprovado:

1. **Nada espera.** Cada gesto começa na palavra que o causa, sem esperar o anterior acabar. Na régua da
   black-motion, o próximo entra quando o anterior está 30–50 % feito.
2. **Mola de bounce 0 por padrão.** Bounce só com motivo: o momento de quem chega, ou o caráter lúdico. Texto e número
   não quicam.
3. **Velocidade contínua em toda emenda.** O fim de um movimento é o começo do próximo.
4. **Cada propriedade no seu tempo.** Posição e escala assentam primeiro; luz e desfoque terminam depois.
5. **Continuidade espacial.** O mesmo objeto atravessa os estados (zoom, morph, gigante → rótulo), e a saída volta
   pelo caminho da entrada.
6. **Material com física.** As coisas aparecem por luz e desfoque, e o brilho nasce do ponto de contato. O protagonista
   se destaca por profundidade e luz, nunca por bump de escala (aprovado: gancho do «como o Lula venceu», 26/10/2026).
7. **Som no quadro do impacto**, curto e discreto, um por marco, com silêncio nos respiros.
8. **O movimento desaparece.** Repouso quieto e um protagonista por vez: nada flutua nem pulsa sem motivo.

## Ordem de trabalho por cena

1. **O que se move e por quê.** Liste cada elemento que muda na cena, a palavra que o causa e o que o movimento diz:
   entra, sai, troca de estado, vira protagonista, câmera.
   - Uma ideia por movimento: entrar, sair, confirmar, selecionar, atividade, troca de estado ou progresso (`hig/sf-symbols`).
   - Elemento sem palavra nem motivo fica parado.

   Pronto quando cada movimento tem palavra-gatilho e significado numa linha.
2. **Mola e bounce.** Primeiro a duração, pelo ritmo (o espaço até a próxima batida); depois o bounce, pelo caráter.
   Use os presets do `assets/mola.js` ou as molas nomeadas do formato (`referencias/molas.md`).

   Pronto quando todo movimento de posição, escala e câmera tem uma mola com papel, ou um ease in-out ou linear da
   tabela «Fora da mola».
3. **Tempos por propriedade.** Posição, escala, opacidade, desfoque, luz e sombra vão em tweens próprios, cada um com
   a sua mola e o seu início. Uma propriedade, um tween por vez.

   Pronto quando nenhum tween mistura posição com luz ou desfoque, e opacidade e cor assentam com bounce 0.
4. **Emendas com velocidade herdada.** Escreva o **ledger de emendas** (tempo, objeto, eixo, sentido, v0) no topo da
   composição, antes do código. Movimento que continua outro parte com `v0Herdado()`, e o redirecionamento usa
   `trecho()` (`referencias/emendas-e-continuidade.md`).

   Pronto quando cada emenda do ledger tem v0 ou o motivo de partir do repouso, e nenhum alvo tem dois tweens
   sobrepostos na mesma propriedade.
5. **Continuidade espacial.** Cada troca de estado passa pelo mesmo objeto: zoom, morph, matched geometry ou gigante →
   rótulo. A saída inverte a entrada. O objeto que só existe num estado é copiado para o outro. Corte seco só onde não
   há relação.

   Pronto quando cada emenda tem o objeto que atravessa, ou o motivo do corte.
6. **Luz e material.** As coisas entram por luz e desfoque (**materializar**). O destaque vem de profundidade e luz, e
   o brilho nasce do ponto de contato. O vidro fica só onde a régua do formato o põe (`referencias/texto-luz-material.md`).

   Pronto quando nenhuma entrada é só fade, nenhum destaque é bump de escala e não há vidro sobre vidro.
7. **Som no quadro do impacto.** Cada som nasce de um marco do movimento e cai no quadro dele. A família e os volumes
   são os da skill do formato (`referencias/som-e-ritmo.md`).

   Pronto quando cada evento de som aponta o seu marco e o seu quadro, e os respiros ficam sem efeito.
8. **Conforto e movimento reduzido.** Confira oscilação, travelling, giro, passagem do escuro ao claro e flashes. Se
   pedirem a versão reduzida, monte-a (`referencias/conforto.md`).

   Pronto quando nenhuma linha da tabela de conforto acusa algo e a versão reduzida, se pedida, existe.
9. **Conferir no tamanho do celular.** Tire snapshots nas palavras-gatilho e em T ± 0,2 de cada emenda, amostre o
   movimento do protagonista e passe a folha a 360 px no teste de apertar os olhos (`referencias/checklist-revisao.md`).

   Pronto quando cada item do checklist foi visto num quadro ou numa medida, e o protagonista é a primeira coisa lida
   a 360 px.

## Revisar o movimento («/motion-apple revisa…»)

Rode o `referencias/checklist-revisao.md` inteiro na composição ou no render e devolva só os achados, sem editar
(salvo se pedirem). Cada achado leva o tempo, o item, o que se vê e a correção com a regra de onde ela vem.

Pronto quando cada item tem «ok», «não se aplica» ou um achado com tempo.

## Referências

| Arquivo | Leia quando |
|---|---|
| `referencias/molas.md` | for escolher duração, bounce, preset, ease in-out ou linear |
| `referencias/emendas-e-continuidade.md` | for escrever o ledger, herdar velocidade, redirecionar, fazer zoom, morph, gigante → rótulo ou a saída |
| `referencias/texto-luz-material.md` | tiver título, palavra-chave, materializar, destaque, brilho, sombra ou vidro |
| `referencias/som-e-ritmo.md` | for pôr som num movimento ou acertar batidas e respiros |
| `referencias/conforto.md` | tiver câmera, travelling, loop, passagem do escuro ao claro ou versão reduzida |
| `referencias/checklist-revisao.md` | for conferir a cena, revisar a de outro ou abrir a revisão de olhos novos |
| `assets/mola.js` | for mover qualquer coisa: copie para o `assets/` da composição e carregue antes do script da cena. Quem já tem cópia está em `molas.md`, «Formatos com molas próprias» |
| `<pesquisa>/sintese/06-videos-motion.md` | precisar da regra da Apple inteira, com a fonte (02 e 07 completam) |

Teste da mola: `node <esta skill>/assets/mola.js`. Para comparar com outra cópia (a do formato):
`node <esta skill>/assets/mola.js --compara <arquivo.js>`.
