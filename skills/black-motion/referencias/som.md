# Som

A régua de som aprovada: trilha, efeitos, mixagem, medidas e entrega. O formato de cada arquivo (`planta.json`,
`eventos/<cena>.json`, `mix.json`) está no `--help` do script que o lê. O porquê de cada número está em
`licoes.md`, itens 16 a 21.

## A régua

- **A voz manda.** A voz recebe só passa-altas e compressor suave. Trilha e efeitos ficam abaixo dela.
- **A trilha faz efeito nas subidas e nos golpes**, e não no volume sob a fala. A v3, a −19 LU sob a fala, «não
  fazia efeito»; o piloto seguinte, a −15,5, ficou «muito alto, eu não consegui ouvir».
- **Efeito é pontuação com motivo:** cada um nasce de algo que acontece na imagem, e é um som pronto.

## Trilha

### Escolher

A música vem de uma referência real (os Reels que a pessoa aponta, ou o áudio em alta) ou é a que conta a história do
assunto. Antes de buscar, escreva em uma frase o que ela precisa contar neste vídeo. A trilha vem de biblioteca
licenciada (Epidemic) e a entrega é só com trilha, num arquivo só.

Sem referência da pessoa, a busca por estilo no catálogo já foi reprovada duas vezes: no Reel do 2º turno e no da
Apple, cuja «Mysterious Anticipation» saiu da frase «enigma que vai se revelando» («mais com formato de rede social»).
Procure pelo dado real, nesta ordem:

1. **A música do Reel de referência.** Separe a voz (Demucs) e passe a música no Shazam em várias janelas. Se nenhuma
   reconhece, é música de biblioteca e esse caminho acaba: no Reel da Apple, 15 janelas não deram nada.
2. **O áudio em alta** no Instagram, quando houver como medir (a chave de um serviço de dados no ambiente, ou o
   navegador conectado).
3. **Parecida com uma que já deu certo.** No conector do Epidemic, `SearchExternalReferences` acha a música em alta
   conhecida, e `SearchSimilarToRecording` traz as parecidas do catálogo. No Reel da Apple, de «Imperius (Slowed)»
   saíram «Spots» e «Rituals» (Cushy), e «Spots» foi ao ar.

Mande duas ou três para a pessoa ouvir no piloto do gancho, e ela escolhe. A música de referência que não é do
catálogo fica só local, para comparar, e nunca entra no export.

Versão sem trilha só se a pessoa pedir com todas as letras (foi o caso da versão invertida do Reel da Apple). Aí ela
sai do mesmo `mix.json`, com `mixar.py mix.json --sem-trilha`, e a medida da trilha não se aplica a ela.

### Editar no compasso

`montar_trilha.py` corta a música no compasso para a estrutura do vídeo:

1. Rode com `--grade` para listar os compassos da música (índice e segundo).
2. Ouça os trechos candidatos.
3. Escreva a `planta.json`: um trecho por momento do vídeo, cada um começando num compasso.
4. Rode sem `--grade`, para montar.

A estrutura que funcionou:

- **O golpe mais forte da música** (um estrondo, uma entrada de metais) cai na palavra-chave do gancho.
- **A música muda junto com a cena:** cada trecho entra na virada (emenda `compasso`).
- **Revelação com emenda `mergulho`:** a música afunda logo antes e o trecho novo entra no ataque, que vira o golpe da
  revelação.
- **O CTA repete os compassos mais intensos, em crescendo.**
- **O golpe forte de novo depois da última palavra,** com a cauda até o fim.
- **Esticar só o necessário para caber em compassos inteiros:** a produção-base usou 0,97 e 0,98.
- **Depois de uma pausa inserida** (SKILL.md, «Segurar a tela»), a emenda da trilha anda em tempos inteiros da música
  (no Reel do Flávio, 2 tempos = 1,319 s a 91 bpm), para o respiro ter música cheia.

Na produção-base, todas as emendas caíram a até 20 ms de um tempo da música.

### Nivelar

O `mixar.py` não abaixa a música por igual. Um nivelador segue o volume da própria música, de 400 em 400 ms, e a leva
a uma curva-alvo, medida em LU abaixo da voz:

| Momento | Alvo | Campo do `mix.json` |
|---|---|---|
| Sob a fala | −20,3 (nenhum trecho de 400 ms passa de −20) | `trilha.sob_fala` |
| Respiros de 0,5 s ou mais, viradas de cena e depois da última palavra | −7,5. A música sobe 0,15 s depois da palavra e desce 0,15 s antes da seguinte | `trilha.respiro` |
| Os 0,35 s antes de cada revelação | −36 (o mergulho). A música volta no ataque, junto com o golpe | `trilha.revelacoes` |
| Um trecho em crescendo (ex.: o CTA) | rampa entre dois valores | `trilha.crescendos` |

- **Segundo gancho:** a música volta cheia na palavra da virada. No Reel da Apple, o baixo voltou inteiro no «Mas» de
  «Mas foi em outro desafio» (44,08 s).
- **Crescendo** sob a fala vai até −18,5 LU, no máximo: a revisão do Reel da Apple achou a trilha a −18,1 e mandou
  refazer.
- **Revelações:** 3 ou 4 a cada 90 s, nos momentos em que a tela dá a resposta. Cada uma precisa de uma emenda
  `mergulho` na planta, ou de um ataque forte da música, no mesmo instante.
- **Respiro logo antes de uma revelação não sobe:** o mergulho manda.
- **As viradas saem do `narracao-blocos.json`:** é o fim de um bloco quando o seguinte é de outra cena.
- A curva calculada fica em `sequencia/som/.dados/curva-trilha.json`.

Correções que a pessoa pede:

| Pedido | Ajuste |
|---|---|
| «Música mais baixa» | `sob_fala` −21 ou −22 |
| «Música mais alta» | `sob_fala` −19,5; nunca acima de −19 |
| «A música não faz efeito» | `respiro` −6,5, ou mais revelações com golpe |

## Efeitos

### Sons prontos

Efeito é sempre um som pronto, usado como está: só cortado e alinhado. A roleta montada tique por tique, com estalo,
zumbido e trava por dígito, foi reprovada como «bem ruim». Para efeito com nome comum (roleta, máquina de escrever,
aplauso), procure o som pronto no Epidemic.

- **Baixar:** pelo conector do Epidemic (`DownloadSoundEffect` com o ID). O link vale minutos; baixe na hora, com o
  nome que a paleta pede:
  `uv run "<pasta desta skill>/scripts/sons.py" --baixar "<link>" "<peça>/sequencia/som/sons/<arquivo>"`.
  O `efeitos.py` lista o que falta, com o título e o ID.
- **Som novo, fora da paleta:** anote o título e o ID para o `creditos.md`.

### Paleta inicial

A fonte da verdade é o `scripts/paleta.json`: arquivo, corte, ponto que alinha e volume de cada tipo. Para mudar numa
peça, copie para `sequencia/som/paleta.json` e edite lá. A família é uma só: seca, moderna, de dados e telejornal, sem
desenho animado.

| Tipo | Quando usar | Vol |
|---|---|---|
| `virada` | Troca ou saída de cena: o pico cai no fim da saída, dentro do respiro. A var 2 já começa forte (corte seco). | −3 |
| `camera` | Câmera ou objeto que viaja. O pico vai no meio do movimento: `desloc` = metade da duração. Var 1 é ar, var 2 é digital. No máximo 3 no vídeo. | −5 |
| `golpe` | A resposta, o dado que pousa, a frase que bate. Leva whoosh curto (−9) e impacto grave. | +4 |
| `grave` | Só o impacto: reforço de uma batida da música (`so_com_trilha`) ou grave junto de um número. | +2 |
| `subida` | Tensão antes de uma revelação: corta seco no instante do evento. | +1 sob a fala, +3 no respiro |
| `cartao` | Entra cartão, bloco, selo, rótulo ou ponto. Var 1: clique seco (dado, placar). Var 2: toque grave (bloco que assenta). Var 3: pop de vidro (selo, destaque). | +1 |
| `brilho` | Algo acende com motivo forte. Sem `var`, alterna três tons quentes. | −3 |
| roleta | O número principal de cada cena (`"principal": true`), com a roda curta. Sai sozinha, do `roleta-ticks.cjs`. | −2 |

| Arquivo em `sequencia/som/sons/` | Título no Epidemic | ID | Tipo |
|---|---|---|---|
| `whoosh-grave.wav` | Swooshes, Whoosh, Deep, Low, Cinematic | 689b1489-8811-4963-a9af-28187d5c7486 | virada |
| `whoosh-ar.wav` | Swooshes, Whoosh, Designed, Generic, Air | c406a00b-d4b3-42e9-ba76-707ba5174543 | camera 1 |
| `whoosh-digital.wav` | Swooshes, Whoosh, Designed, Digital, Wide | 042c787b-68bb-41da-849c-c8ec42b16763 | camera 2 |
| `whoosh-curto.wav` | Swooshes, Whoosh, Short, Deep Reversed, Dry | 14f0f3a4-cc2b-4d8b-b453-49fd070c591d | golpe |
| `impacto-grave.wav` | Designed, Boom, Low Hit | 6d82b75c-2d2f-40b3-9e1b-4d822c1173d5 | golpe, grave |
| `subida.wav` | Designed, Riser, Metal Hit, Reverse, Build, Crescendo | 0e565244-d80e-4d88-801e-5183a6335937 | subida |
| `clique-seco.wav` | User Interface, Click, Hard, Short | db6b8aed-e2b5-4597-af29-088f0a3bd988 | cartao 1 |
| `toque-grave.wav` | User Interface, Alert, Pops, Plastic, Tap, Pops | ba6ef87a-a4ea-4901-bf6e-1311b3e3ddfa | cartao 2 |
| `pop-vidro.wav` | User Interface, Click, Pops, Glass, UI, Pops | 9da883ac-6b03-4df0-b8e6-cd85c7c926a5 | cartao 3 |
| `acorde-quente.wav` | Games, Video, GUI Menu Button, Select OK, Warm, Chorus, Chord | e40b6261-bc09-408b-94f5-e6a32b6ec0ae | brilho 1 |
| `tom-confirma.wav` | User Interface, Alert, Tonal, Digital Button Confirm | 36f8a2b1-9eb9-4928-96f9-17f44e7c72fa | brilho 2 |
| `bipe-quente.wav` | User Interface, Alert, Notification, Beep, Confirmation, Warm | 5a7fde22-95f5-496a-962d-f8ee9369a270 | brilho 3 |
| `roda-de-premios.wav` | Mechanical, Roller, Wheel Spin, Wheel Of Fortune Style 01 | 97caed1c-c294-44b7-924a-e39906605838 | roleta |
| `tecla.wav` | Computers, Keyboard & Mouse, Keyboard, Apple Magic, Key Press | 67dabac0-00ae-485e-acfa-c2e45b11cb4d | som avulso: a palavra do CTA digitada letra a letra |

### Roleta

Todo número gira na tela, mas a roda de prêmios soa só no **número principal de cada cena**, no máximo um por cena.
Datas, páginas, números de apoio e o CTA giram mudos. Marque o principal no `eventos/<cena>.json`:
`"roletas": {"<nome>": {"principal": true}}`. Um grupo de números que giram juntos soa uma vez só. Cena com roleta e
sem principal gira muda, e o `efeitos.py` avisa.

A roda é curta: 0,55 s de giro antes do último estalo forte, mais 0,14 s de cauda com saída suave (`giro`, `cauda`,
`entrada` e `saida` na paleta). O estalo (14,096 s nesta roda) cai na última trava do número. Giro mais curto que
0,55 s toca só o que cabe. A revisão já achou um estalo final que não se ouvia, então nada de outro som em cima da trava.
Para trocar a roda, use `"parada": "auto"` na paleta: o script mede o último estalo forte. Confira de ouvido.

Número que gira não leva efeito à mão. Volume de uma roleta: `"vol"` ao lado do `"principal"`; `"vol": -60` também
deixa muda.

### Quantidade

Na v4 foram 105 efeitos à mão, «exagerados», com swoosh repetitivo. A v5 ficou com 42 em 97 s. O `efeitos.py` aplica
sozinho e relata o que tirou:

- **Swoosh** (virada, câmera e o whoosh do golpe) só nas viradas e em até 3 câmeras, a 5 s ou mais um do outro. O
  volume da paleta já é 6 dB abaixo da v4. Quando dois brigam, ficam primeiro o `fixo`, depois a virada, o golpe e a
  câmera. No golpe, sai só o whoosh.
- **Repetição:** o mesmo arquivo a menos de 2 s do anterior sai.
- **Variações:** o evento sem `var` alterna sozinho; com `var`, vale a escolhida.
- **Som repetido varia de tom:** depois de cada `efeitos.py`, o `variar.py` dá a cada cartão um tom e um volume
  levemente diferentes (±1 semitom, ±1,5 dB, com semente fixa). Objeto grande soa mais grave (`"tamanho": "grande"` no
  evento); os dois lados de um par neutro ficam iguais (`"neutro": true`):
  `uv run "<pasta desta skill>/scripts/variar.py" "<peça>"`
- **Pico** da soma dos efeitos em −1 dBFS ou menos.

O que fica com você, ao escrever os eventos:

- uns 40 a 50 efeitos à mão a cada 90 s;
- linhas que entram em cascata ganham um som só;
- **`"fixo": true`** no golpe da revelação principal, que nunca sai;
- **`"repetir": true`** em som que repete de propósito, como uma tecla por letra.

### Do movimento ao efeito

| Na imagem | Evento |
|---|---|
| Selo pousa, destaque aparece | `cartao` var 3 |
| Dado ou placar acende | `cartao` var 1 |
| Bloco, cartão ou linha assenta | `cartao` var 2 |
| A câmera viaja pelo mapa, zoom | `camera`, pico no meio do movimento |
| A cena sai | `virada`, pico no fim da saída, dentro do respiro |
| Emenda entre atos (filme Apple) | `virada` que sobe e corta seco no T da emenda, uma por emenda |
| A resposta pousa na tela | `golpe` |
| A tensão sobe até a virada | `subida`, cortando no instante |
| Algo acende com motivo forte | `brilho` |
| Uma palavra é digitada | `som: "tecla"` a cada letra, com `"repetir": true` |
| Uma batida da música pede reforço | `grave` com `"so_com_trilha": true` |

Efeito não cai em cima da palavra que carrega a frase («conclusão», «bio»): ele vai para o respiro logo depois. No
Reel da Apple, o `tom-confirma` em «conclusão» subiu 3,2 dB na faixa da fala e foi bloqueante na revisão.

Volume (`vol`): o pico do efeito fica em −12 + vol dBFS. Golpe a +4 ou +5; em cima da fala, mais baixo. Abaixo de −6
o efeito some.

## Mixagem

Um mapa só (`sequencia/som/mix.json`) faz a entrega: `mixar.py mix.json`, com voz, trilha e efeitos, em
`exports/<slug>.mp4`. O `--sem-trilha` fica só para quando a pessoa pedir essa versão.

- **Voz:** passa-altas e compressor suave 2:1, nada mais. Tratamento pesado já subiu o ruído e foi reprovado.
- **Trilha:** o nivelador da curva-alvo.
- **Efeitos:** limitador só no barramento deles (−1 dBFS). Ele também cede onde a soma passaria do teto.
- **Master:** ganho linear até −14 LUFS e limitador de pico verdadeiro (−1,5 dBTP). A voz de IA não tem ruído de
  fundo, então o limitador não sobe o piso. O loudnorm dinâmico mudava o volume ao longo do vídeo e saiu.
- **Prévia de um pedaço:** `--trecho INÍCIO FIM`, em `sequencia/previas/previa-trecho.mp4`. O nível dela é o mesmo
  do vídeo inteiro. Mude tudo o que foi pedido e mixe uma vez; uma mixagem a cada ajuste gasta tempo.

### Voz com pico

Uma palavra dita com força (no Reel do Flávio, «fraude») passa do pico que o limitador do master segura, e o ganho da
voz varia mais de 0,3 dB. Guarde a narração do projeto em `brutos/narracao/narracao-pre-ganho.wav`, ponha um limitador
suave só nela e mixe de novo:

```
ffmpeg -i "<peça>/brutos/narracao/narracao-pre-ganho.wav" -af "alimiter=limit=0.6:attack=3:release=50:level=false:latency=true" -c:a pcm_s16le "<peça>/sequencia/motion/narracao.wav"
```

- **A voz limitada fica no lugar da `sequencia/motion/narracao.wav`**, e a medida do `ganho_voz.py` é contra ela. No
  Reel da Apple, ela ficou num arquivo à parte, e a medida foi feita contra a narração sem limitador: deu 0,36 dB,
  contra 0,31 medida na limitada.
- **Varra nos dois sentidos**, de 0,06 em 0,06 em volta de `limit=0.5`: a curva não desce sempre. No Flávio, 0,42 deu
  0,17 e 0,19 dB. No Reel da Apple, nenhum valor de 0,36 a 0,60 fechou a régua, e o melhor foi 0,52.
- **Quando nenhum valor fecha**, quem pega a voz é o limitador do master, nos golpes de efeito: no Reel da Apple, em
  0 s e nas emendas dos atos. Baixar os impactos em 2 dB ajudou pouco. A até 0,05 dB acima da régua, a medida entra
  como MENOR, com o número na entrega (SKILL.md, passo 9).
- **No zsh, o limite vai entre chaves:** `limit=${L}:attack=3`. Com `$L:attack`, o zsh lê o `:a` como modificador
  de histórico, e o filtro quebra com «Undefined constant».
- O `latency=true` compensa o atraso do limitador, então o tempo das palavras não muda. Reduzir o volume palavra por
  palavra não bastou (0,49 dB).

## Medidas

A fala inteligível sozinha não basta: o `ouvir.py` deu 100 % numa trilha que a pessoa não conseguia ouvir por cima.
Quem manda é o volume medido. `<voz>` é `sequencia/motion/narracao.wav`.

| Medida | Como | Alvo | Produção-base |
|---|---|---|---|
| Volume e pico | o fim do `mixar.py` | −14 LUFS (±0,5); pico de −1,5 dBTP ou menos | −14,1 e −1,6 |
| Limitador do master | o fim do `mixar.py` | pouco: picos da voz, até uns 2 dB | 30 pontos, 10 % do tempo, no máximo −1,6 dB |
| Ganho da voz | `ganho_voz.py "<entrega>" --voz "<voz>"` | variação de 0,3 dB ou menos | 0,17 dB |
| Trilha sob a fala | `medir.py "<entrega>" --voz "<voz>"` | média de −21,5 a −19,5 | média −20,8; 95 % das janelas abaixo de −20,2 |
| Trilha nos respiros | o mesmo `medir.py` | −7 a −9 nos de 0,8 s ou mais | −7,6 a −9,4; os de 0,5 s ficam em −10 a −11,4; o que antecede uma revelação, em −21,8 (o mergulho) |
| Soma dos efeitos | o fim do `efeitos.py` | pico de −1 dBFS ou menos | −5,9 dBFS |
| Fala | `ouvir.py "<entrega>" --base "<voz>" --de MM:SS --ate MM:SS`, numa janela que começa e acaba em pausa | 95 % ou mais | 100 % |

O `medir.py` refaz sozinho a entrega sem a música, pela voz tratada e pelos efeitos do `mix.json`, e mede a
diferença, que é a música; os efeitos não entram na conta. Não precisa de versão sem trilha: num teste, a base refeita
deu a mesma medida da versão sem trilha mixada, a 0,2 LU. Ele separa fala e respiros pelo `palavras-voz.json` ao lado
da narração e lê as revelações do `mix.json` da peça: o respiro com mergulho sai marcado e fica fora da régua. O
`ouvir.py` compara a entrega com a própria narração. A revisão de olhos novos confere ainda o estalo final de cada
roleta e a licença da trilha (`revisao.md`, itens 7 e 9).

## Entrega

- **`<slug>.mp4`:** um arquivo só, com voz, trilha e efeitos. Se a pessoa pedir também a versão sem trilha, efeito
  cortado da própria trilha, ou que só faz sentido com ela, leva `"so_com_trilha": true` e some dessa versão.
- **`creditos.md`:**
  - a narração: narrador, modelo e velocidade;
  - a trilha: título, autor, fonte e licença;
  - cada efeito: arquivo, título, ID, licença («assinatura Epidemic Sound da conta conectada») e quantas vezes toca,
    contado no `efeitos.json`.
