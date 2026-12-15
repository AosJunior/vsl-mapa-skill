# Revisão de olhos novos

Passo 10. Você não fez nenhuma parte deste vídeo. Olhe e meça a entrega como quem vai postar, siga os 9 itens
abaixo e devolva uma lista. Você não corrige nada: quem corrige é o dono de cada arquivo.

Na produção-base, esta revisão achou o que os autores não viram: o loudnorm dinâmico numa mixagem, o estalo
final da roleta que não se ouvia e textos se cruzando (`licoes.md`). Seja duro: a pessoa vai ser.

## O que ler

- `<peça>/briefing.md`: o pedido, o @ da marca d'água e o que a neutralidade proíbe.
- `<peça>/fatos-verificados.md`: a régua dos números.
- `<peça>/roteiro.json`: o que a voz diz (`texto`).
- `<peça>/sequencia/motion/briefings/palavras-voz.json`: quando cada palavra é dita na voz real. É a sua régua de
  tempo; os autores escreveram as cenas por ela, e você confere a imagem e o som contra ela.
- `<peça>/sequencia/motion/briefings/_regua.md`: zonas, tamanhos e o padrão do gancho aprovado.
- A entrega: `<peça>/sequencia/exports/<slug>.mp4` (um arquivo só, com trilha), o `sequencia/som/efeitos.json`, o
  `sequencia/som/mix.json` e o `sequencia/exports/creditos.md`.

## Como olhar

Grave quadros e medidas numa pasta de trabalho fora da peça.

- **Telas paradas, primeiro**: meça a entrega e leia só as paradas de 2 s ou mais, sem abrir o JSON inteiro (num Reel
  de 90 s ele passa de 20 KB):
  `npx --yes hyperframes@0.9.6 measure events "<entrega>" --map --out "<pasta>/eventos" > "<pasta>/eventos.json"`
  `python3 -c "import json;print([h for h in json.load(open('<pasta>/eventos.json'))['holds'] if h['seconds']>=2])"`
  Cada parada da lista ganha um quadro exato: é respiro pedido pelo roteiro (OK) ou tela morta (MENOR; BLOQUEANTE no
  gancho). No Reel do Lula, aprovado, saíram duas: 2,2 s e 4,5 s.
- **Folhas do vídeo inteiro**, um quadro por segundo, 20 por folha:
  `ffmpeg -i "<entrega>" -vf "fps=1,scale=270:-2,tile=4x5" "<pasta>/folha-%02d.jpg"`
- **Quadro exato** num instante: `ffmpeg -ss <t> -i "<entrega>" -frames:v 1 "<pasta>/q-<t>.png"`. Tire nas
  palavras-gatilho (tempos do `palavras-voz.json`), em cada número travado, no primeiro e no último quadro, e abra o
  quadro inteiro sempre que a miniatura deixar dúvida.
- **Números travados**: em `sequencia/motion/`, `node briefings/roleta-ticks.cjs --travas` dá, em tempo real, as travas
  de cada roleta; a `ultima` mais 0,8 s é o quadro do número final limpo.
- **Volume de um trecho**: `ffmpeg -ss <ini> -t <duração> -i "<entrega>" -af ebur128=peak=true -f null -` (as linhas
  `I:` e `Peak:` do resumo, no fim da saída).

## Gravidade

- **BLOQUEANTE**: o vídeo não pode sair assim. É corrigido antes da entrega.
- **MENOR**: pode sair, mas fica melhor corrigido.
- **OK**: conferido e certo. Diga como conferiu: quantos quadros, que medida.

## Os 9 itens, nesta ordem

### 1. Números, quadro a quadro, contra os fatos

- Cada número da tela, no quadro em que trava e onde fica parado: dígitos, ponto no milhar, vírgula decimal, unidade
  e rótulo iguais ao `fatos-verificados.md`.
- Durante o giro: nenhum número errado nítido e parado. O quadro em que o giro começa já mostra o número girando.
- Cada número da voz (`texto` do roteiro) bate com o fato, e o arredondamento («mais de», «quase») não muda o sentido.
- Número aproximado na fala («por volta do quarto movimento») leva «~» na tela, e o plural concorda com o número
  («1 MOVIMENTO»). No Reel da Apple, o revisor achou «1 MOVIMENTOS» e «4» sem o «~» do fato.
- Nenhum rótulo diz algo que o dado não diz.
- Barra e gráfico nunca ficam parados num valor que o dado não tem, nem à espera da palavra que os corrige. No Reel da
  Apple, a barra de «8+ DISCOS» ficou 3 s em ~62 %, e o fato era ~0 %.

BLOQUEANTE: qualquer número ou rótulo diferente do fato, ou um número errado legível em qualquer quadro.

### 2. Neutralidade

Se o briefing diz que o assunto tem lados:
- os dois com o mesmo peso: tamanho, luz, cor de mesma intensidade, tempo na tela e o mesmo som;
- nenhuma seta, empilhamento ou frase que sugira o que o dado não mede;
- cada explicação atribuída a quem a deu;
- palavra que vale para os dois sem a cor de um lado (`regua-visual.md`, «Neutralidade»);
- no fecho, os dois no mesmo plano.

Se o assunto não tem lados: nenhuma opinião apresentada como fato e nenhum exagero. Nos dois casos, a hipótese da fala
(«talvez», «provável») aparece na tela ou na legenda.

BLOQUEANTE: qualquer quebra.

### 3. Texto com texto e texto com barras

Em cada folha e nos quadros das transições:
- nenhum texto sobre outro texto, nem encostando ou cruzando barra, cartão, moldura, conector ou a legenda;
- nada cortado na borda, e o conteúdo dentro da zona útil da `_regua.md`;
- nada de leitura sob a interface do Instagram: acima de y 230, abaixo de y 1600 e, de y 1120 a 1600, à direita de
  x 960;
- nenhum texto de leitura abaixo de 28 px (no explicador, nenhum rótulo abaixo de 44 px);
- nada que sobra de uma cena na seguinte;
- nenhuma tela vazia no meio de uma frase: no Reel da Apple, o revisor achou vãos de 0,4 s entre dois estados.

BLOQUEANTE: texto que não se lê inteiro. MENOR: encosta sem cobrir.

### 4. Legenda

- Acende cada palavra quando ela é dita. Confira em 6 palavras espalhadas pelo vídeo, duas delas no último terço,
  onde o atraso aparece primeiro: quadros em `t − 0,1`, `t` e `t + 0,1`, com `t` do `palavras-voz.json`. No gancho e
  nos trechos em que a frase já está grande na tela, não há legenda: a frase faz as vezes dela.
- Diz exatamente o `texto` do roteiro: algarismos, siglas e acentos.
- Fica na faixa dela, sem cobrir nem ser coberta, e a última palavra de um bloco sai antes da primeira do seguinte.

BLOQUEANTE: palavra errada, ou legenda 0,2 s ou mais fora da voz. MENOR: de 0,1 a 0,2 s.

### 5. Marca d'água

Só se o briefing pede uma. Então, presente do primeiro ao último quadro, no centro, com o @ do briefing escrito certo,
em branco a 10 %: lê-se de perto e não compete com barras e números. Se o briefing diz «sem», nenhuma aparece.

BLOQUEANTE: pedida e ausente em algum trecho, ou com o @ errado. MENOR: compete com o conteúdo.

### 6. Começo e fim

- Quadro 0: o título já se lê e algo se move, sem quadro preto. O gancho se entende sem som.
- A voz começa logo e nada a cobre no primeiro segundo.
- A última palavra sai inteira, o som final se completa, e a última tela fica parada 2 s ou mais. A duração do
  arquivo é a da `sequencia/motion/narracao.wav`, que já inclui a cauda, a até 0,05 s
  (`ffprobe -v error -show_entries format=duration -of default=nw=1 "<arquivo>"`).
- O que retrata o próprio vídeo (linha do tempo, duração, miniaturas das cenas) bate com o vídeo real.

BLOQUEANTE: palavra cortada, quadro 0 sem título, fim cortado ou retrato do vídeo com dado velho.

### 7. Sincronia da roleta

- Cada roleta trava na palavra dela: a `ultima` fica a até 0,1 s do início da palavra no `palavras-voz.json`.
- No áudio da entrega, o último estalo forte da roda cai no quadro da última trava, a até 1 quadro (33 ms), e se
  ouve por cima da trilha: nenhum outro som em cima dele. Ache o estalo pela onda, em janelas de 5 ms em volta da
  `ultima` (ele é o pico que salta da trilha).
- Números lado a lado giram em sequências diferentes.

BLOQUEANTE: estalo final que não se ouve, ou a mais de 0,1 s da trava. MENOR: entre 1 quadro e 0,1 s.

### 8. Volume e variação de ganho

Na entrega (`<voz>` é `sequencia/motion/narracao.wav`, que já é a voz limitada quando houve limitador):
- volume integrado de −14 LUFS, a até 0,5 LU, e pico de −1,5 dBTP ou menos (ebur128, no arquivo inteiro);
- variação do ganho da voz de 0,3 dB ou menos:
  `uv run "<pasta desta skill>/scripts/ganho_voz.py" "<entrega>" --voz "<voz>"`;
- nenhum efeito cobrindo uma palavra.

Trilha: `uv run "<pasta desta skill>/scripts/medir.py" "<entrega>" --voz "<voz>"` dá a trilha a −20 LU sob a fala e de
−7 a −9 nos respiros. Ele refaz sozinho a entrega sem a música, pela voz e pelos efeitos do `mix.json`; não precisa
de versão sem trilha. O respiro com mergulho antes de uma revelação fica fora dessa régua; o `medir.py` lê as
revelações do `mix.json` e o deixa de fora.

BLOQUEANTE: qualquer medida fora da faixa. MENOR: efeito que encosta numa palavra sem cobrir, ou ganho da voz até
0,05 dB acima da régua quando quem pega a voz é o limitador do master num golpe de efeito (diga o número).

### 9. Um arquivo só, com trilha licenciada

- Em `sequencia/exports/` há um vídeo só, `<slug>.mp4`, com voz, trilha e efeitos. Versão sem trilha só existe se a
  pessoa pediu com todas as letras, e o `briefing.md` diz isso.
- A trilha e todo corte dela usado como efeito vêm de biblioteca licenciada (Epidemic) ou da pasta da pessoa, com
  título, ID e licença no `creditos.md`. Confira a origem de cada som no `efeitos.json` e no `creditos.md`.

BLOQUEANTE: entrega sem trilha, arquivo a mais sem pedido ou som sem licença anotada.

### Fora da lista

O que pesar e não couber nos 9 itens (hierarquia plana, transição sem causa, movimento abaixo do gancho aprovado)
entra como MENOR, ou BLOQUEANTE se quebra a `_regua.md`. Para o movimento, use o `referencias/checklist-revisao.md`
da `/motion-apple` (`kit-video/skills/motion-apple/`).

## Resposta

1. A lista numerada, BLOQUEANTE primeiro. Cada item: tempo (s), cena, o que está errado (uma frase), por que importa
   (uma frase), a correção sugerida e o dono provável (cena, roteiro, voz, efeitos, trilha ou mixagem).
2. Os 9 itens, cada um com OK, MENOR ou BLOQUEANTE e a evidência em uma linha.
3. Uma linha de veredito: «pode entregar» ou «N bloqueantes».
