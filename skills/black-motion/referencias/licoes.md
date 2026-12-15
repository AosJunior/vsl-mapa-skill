# Lições: por que cada regra existe

A base desta skill é o Reel «como o Lula venceu», de 26/10/2026: 97 s, 100 % motion, narrado pelo «Victor Power» do
ElevenLabs e postado na v5, depois de quatro versões. Cada erro abaixo virou uma regra; a seta diz qual e onde ela
mora. Antes de mudar uma regra, leia o erro que ela evita.

## Processo

1. **A sessão principal fez tudo sozinha.** Gerou a narração, cortou os sons da roleta e escreveu o mixer à mão.
   Foram 4 compactações de contexto, e o Junior ficou sem nenhuma prévia para ver ("você não está usando subagents
   nem orquestrando"). → A sessão orquestra desde o começo: decide e registra; agentes em paralelo executam; prévia a
   cada passo; o `README.md` da peça guarda o estado (SKILL.md, «Orquestração»; `orquestracao.md`).
2. **O workflow do roteiro passou do julgamento.** Três roteiristas e dois juízes, e ainda uma síntese e três
   conferências: "os outros itens são dispensáveis e gasto de token à toa". → Roteiro com opções termina no
   julgamento; a pessoa escolhe e ajusta (`orquestracao.md`, passo 2).
3. **O piloto na raiz quebrou o `check`.** Um segundo `.html` na raiz do projeto deu `multiple_root_compositions`
   enquanto outros agentes trabalhavam nele. → O piloto e as prévias renderizam numa cópia do projeto
   (`orquestracao.md`, «Render numa cópia»).
4. **Os autores não viram os próprios erros.** No fim, a revisão de olhos novos achou o loudnorm dinâmico na versão
   sem trilha, o estalo final da roleta que não se ouvia e textos se cruzando: o título do mapa sobre o subtítulo, a
   legenda «na frente.» ainda na tela em «Então», a moldura da urna sobre a legenda. → Passo 10 obrigatório, com um
   agente que não fez nenhum passo, em max, e o checklist de `revisao.md`.

## Voz e tempo

5. **A voz do dono não ficou.** As versões 1 a 3 usaram a voz do Junior; na v4 ele trocou pelo narrador do
   ElevenLabs, e as cenas, presas à voz antiga, tiveram de ser levadas ao tempo novo. → A voz se decide primeiro, com
   amostras de 2 ou 3 narradores, antes de qualquer cena (passo 3).
6. **O eleven_v3 lê devagar e ignora a velocidade.** Ele leu uns 31 % mais devagar que o Junior e não aceita o
   `speed` da API. → `velocidade` no `roteiro.json`, aplicada depois, sem mudar o tom (`modelos/roteiro.md`). O v3
   saiu depois, e o ritmo subiu para 1,25 (item 28).
7. **Reticências viraram repetição.** Na pausa das reticências, o v3 repetiu palavra. → Pausa é vírgula, ponto ou
   bloco novo (`modelos/roteiro.md`).
8. **O Whisper errou o tempo das palavras.** As cenas foram presas ao tempo do Whisper, que erra até 0,6 s em trechos
   longos: do meio do vídeo ao CTA, a tela vinha atrasada e a legenda acendia a palavra depois de dita. Nas pausas da
   onda, 7 palavras do Whisper começavam dentro de silêncio, contra 1 do alinhamento forçado. O Junior aprovou a
   prévia sem notar, e o revisor também não pegou, porque conferia pelo mesmo arquivo dos autores. → O tempo vem do
   alinhamento forçado, validado nas pausas de 120 ms ou mais, e a revisão confere pelo `palavras-voz.json` (passo 3;
   `tempo-da-voz.md`; `revisao.md`).
9. **Trocar a narração ameaçava reescrever todas as cenas.** → As cenas passam os tempos pelo `VOZ.w`, e o
   `ancorar.py` leva as âncoras ao tempo da narração nova sem tocar nelas (SKILL.md, «Narração mudou depois das
   cenas»).

## Imagem

10. **O gancho foi reprovado duas vezes.** A v1 não tinha régua visual, hierarquia, brilho, referência Apple nem
    margem. A v2 foi chamada de "preguiçosa": os dois candidatos com a mesma hierarquia e um pulinho de escala no
    número, chamado de vergonhoso. A v3 passou com protagonismo por profundidade e luz, número em roleta com física
    contínua, cada batida presa a uma palavra, elementos de iOS que viajam e margem: "Esse é o padrão do vídeo todo".
    → Gancho piloto aprovado com som antes das cenas (em max até o item 35, hoje em high); o aprovado vira a régua de
    todas; número nunca anima por escala (passo 5; `regua-visual.md`).
11. **Um número errado se lia no quadro 0.** Antes da primeira troca, a roleta mostrava «4.291.058» parado e nítido,
    que não era o do fato. → A roleta nasce girando (`roleta.md`; item 1 da `revisao.md`).
12. **Números lado a lado pareciam empate.** Com a mesma semente, giravam na mesma sequência. → Sementes diferentes
    para números vizinhos (passo 6; `roleta.md`).
13. **As travas de uma cascata se embolaram.** Com um pouso por dígito, a narração nova espremeu quatro travas em
    57 ms. → Em cascata, os pousos vão de uma palavra a outra (`roleta.md`).
14. **A tela retratou o vídeo com dado velho.** A régua do CTA, que desenha a linha do tempo do próprio Reel, ficou com
    a duração da versão anterior. → O que mostra o próprio vídeo sai dos arquivos reais (SKILL.md, «Dado real»; item 6
    da `revisao.md`).
15. **A marca d'água a 12 % competia com as barras.** → 10 %, no centro, do primeiro ao último quadro (passo 4;
    item 5 da `revisao.md`).

## Som

16. **A roleta montada tique por tique ficou ruim.** As 302 trocas de dígito viraram tiques agrupados, com estalo
    elétrico, zumbido de neon e trava por dígito: "ficou bem ruim… é uma roleta normal no Epidemic Sound". → Efeito
    com nome comum é o som pronto, usado como está. A roleta é a roda de prêmios do Epidemic («Mechanical, Roller, Wheel
    Spin, Wheel Of Fortune Style 01», ID 97caed1c-c294-44b7-924a-e39906605838), alinhada pelo fim, e um som serve ao
    grupo de números que gira junto (passo 8; `som.md`).
17. **O estalo final sumiu.** A revisão achou o fim da roda inaudível. → A roda é ancorada no último estalo forte, em
    14,096 s do arquivo; o tique fraco depois dele fica só de assentamento (`efeitos.py`; item 7 da `revisao.md`).
18. **A trilha ficou baixa, depois alta.** A v3, a uns −19 LU sob a fala e −13 nos respiros, "não fazia efeito". O
    piloto da v4, a −15,5 sob a fala, ficou "muito alta, eu não consegui ouvir", e o `ouvir.py` tinha dado 100 %. →
    −20 LU sob a fala com nivelador, −7 a −9 nos respiros e nas viradas, e um mergulho antes de cada revelação: o
    efeito vem das subidas e dos golpes, e não do volume sob a fala (passo 9; `som.md`).
19. **O `ouvir.py` não ouve como gente.** O Whisper entende a fala no meio da música; o ouvido do Junior, não. E uma
    janela cortada no meio da frase fez o Whisper inventar uma repetição e cair para 89 %, enquanto a mesma janela
    cortada nas pausas deu 100 %. → Fala a 95 % numa janela que começa e acaba em pausa, e quem manda é o volume
    medido (passo 9).
20. **Os efeitos ficaram exagerados.** Dos 105 efeitos postos à mão, o Junior achou a v4 exagerada, com swoosh
    repetitivo, e pediu variação no "plin fino", um ting metálico agudo. Na v5 ficaram 42: swooshes 6 dB mais baixos,
    só nas viradas e em até 3 câmeras, a 5 s ou mais um do outro; som repetido a menos de 2 s sai; cascata ganha um
    som só; o plin virou 3 variações quentes, alternadas. → As regras de quantidade moram dentro do `efeitos.py`
    (passo 8).
21. **O volume escapou da régua.** O loudnorm virou dinâmico na versão sem trilha (o ganho mudava ao longo do vídeo),
    e, com menos efeitos, a v5 caiu para −15,3 LUFS: o loudnorm linear não chegava a −14 sem passar do pico da voz.
    A voz de IA não tem ruído de fundo, então um limitador no master não sobe o piso. → Loudnorm linear a −14 LUFS,
    limitador de pico verdadeiro só no master, e a variação do ganho da voz medida na entrega (passo 9).

## Entrega

22. **A versão errada foi ao ar.** O post provavelmente saiu de uma v5 anterior aos três últimos acertos. → Em
    `exports/` fica só o par atual, com nome fixo e sem número de versão, e a pessoa só recebe depois da revisão
    (passos 10 e 11).
23. **A prévia abriu no app errado.** A amostra de voz aberta com `open` caiu em outro programa; o Junior pediu o
    QuickTime, onde ele vê e controla. → Prévia abre no QuickTime no Mac (SKILL.md, «Conversa»).

## Herdadas dos Reels anteriores

24. **Gancho sem nada na tela.** No Reel de 23/10, 1,4 s só de rosto não segurou o scroll. → Quadro 0 com título que
    já se lê e algo que se move; o gancho se entende sem som (passo 5).
25. **A trilha não tinha a ver com o assunto.** No Reel do 2º turno (25/10), a música do ranking de outro nicho foi
    reprovada: "não fez sentido nenhum para esse conteúdo". → A trilha vem de referência real ou da música que conta a
    história do assunto, escrita em uma frase antes de buscar (passo 1).
26. **Cortar fala para ganhar tempo.** No mesmo Reel, tirar duas frases do Junior para acelerar foi reprovado: "tu
    cortou tudo e ficou bem ruim". → Texto aprovado só muda com outro sim; acelerar é rodar menos, nunca cortar fala
    (passos 1 e 2).
27. **Max em tudo e auditoria gigante.** O max em todas as etapas custou uns 6,4 milhões de tokens num Reel (24/10).
    Agentes de cena de 250 turnos e uma auditoria de quadros com 176 agentes levaram uns 44 % da cota semanal (25/10).
    → Esforço por passo, teto de turnos por agente e um revisor só (SKILL.md, «Esforço»; `orquestracao.md`).

## Voz, depois da produção-base

28. **O v3 ficou sem emoção, lento e com a voz variando.** No AD «mar de anúncios» (26/10/2026), a narração no
    eleven_v3 foi reprovada: "tá sem emoção e muito devagar", depois "tem muita variação de voz... estamos usando os
    melhores modelos do eleven labs?" e "gancho ainda está com problemas". Foram quatro causas. O Victor Power é
    verificado em português no eleven_v4 e no multilingual_v2, não no v3. Cada bloco era uma geração separada, então
    a voz mudava de bloco para bloco. A estabilidade 0, posta para dar emoção, aumentou a variação. E o `conferir`
    dava o texto como dica ao Whisper, que completava a palavra engolida: o gancho disse «brigou com seu anúncio», sem
    o «o», e passou como texto igual. No teste no mesmo ritmo (v3, v4 e multilingual_v2), o Junior escolheu o v4: "2 é
    a melhor, 100% deixe padrão na skill sempre usar ela". → eleven_v4 a 1,25× (régua 1,2 a 1,3); cada take é o
    roteiro inteiro numa geração só, cortado nos blocos; um take só para o vídeo todo; estabilidade 0,5; respiro e
    pausa interna de 0,35 s, pausa do gancho de 0,45 s; ênfase pelas marcas, sem maiúsculas; `conferir` sem dica
    (`narracao-elevenlabs.md`; `modelos/roteiro.md`; passo 3).

## Circuit breaker e Flávio nos EUA (27 a 29/10/2026)

29. **A roda tocou em todo número.** No Reel do circuit breaker, a roda de prêmios soou em cada grupo de roletas, 38
    vezes em 2:14: "a única coisa que eu achei ruim foi o excesso do sound effect de roleta: está demais". → Todo
    número gira, mas a roda soa só no número principal de cada cena, marcado `"principal": true`; datas, páginas e
    CTA giram mudos (`som.md`, «Roleta»; `efeitos.py`).
30. **A roda ainda era longa.** No Reel do Flávio, só nos números principais, a roda de até 2 s foi "demais. tem que
    ser mais curto, enxuto, rápido e direto". Aprovado: 0,55 s de roda antes da trava e 0,14 s de cauda com saída. →
    `giro` e `cauda` na paleta, e o `efeitos.py` corta a roda sozinho.
31. **«Segurar um segundinho a mais».** O Junior pediu mais tempo no fim do gancho do Flávio. Narrar de novo gastaria
    crédito e mudaria a voz aprovada. → 1 s de silêncio na narração e dois `--fixa` no `ancorar.py`, que congelam a
    tela (`pausa.py`; SKILL.md, «Segurar a tela»). A emenda da trilha andou 2 tempos para o respiro ter música cheia.
32. **Citação em primeira pessoa numa voz em terceira.** "por que a gente não coloca no motion como se fosse um balão
    de texto com a imagem dele falando? aí é escrita em primeira pessoa, mas a narração é normal mesmo, em terceira".
    O balão do Lula saiu diferente do balão do Flávio e foi refeito. → Citação literal num balão preso à foto, o
    mesmo componente para os dois lados (`regua-visual.md`, «Citação em balão»).
33. **A checagem corrigiu o pedido.** O pedido dizia que a ordem de Moraes veio «4 minutos» depois da confirmação do
    Lula: eram 7, entre o TSE e o pedido da PF. A versão com «Brazil» com Z era de um aliado, e a fala de Lula veio
    antes da carta, não depois. → O que a pessoa afirma no pedido também entra no `fatos-verificados.md` antes do
    roteiro (passo 1).
34. **Uma palavra forte mexeu no ganho da voz.** O pico de «fraude» fez o ganho da voz variar 0,85 dB; reduzir o
    volume palavra por palavra deu 0,49. → Limitador suave só na narração (`alimiter`, `limit=0.42` no Flávio: 0,17 dB)
    (`som.md`, «Voz com pico»).
35. **A cota estourou duas vezes.** O circuit breaker custou o equivalente a uns US$ 133 de API, e o Flávio, uns
    US$ 74. Foram uns 10 agentes Opus ao mesmo tempo, que bateram o limite de 5 h e o semanal, e cada agente retomado
    regravou o contexto inteiro. O gancho em max custou US$ 9,80 no Flávio e US$ 26 no circuit breaker (com duas
    reprovações). A sessão principal chegou a 513 mil e 623 mil tokens de contexto e custou uns US$ 25 e 43: cada turno
    relia tudo, inclusive as composições e os quadros que ela abriu. O Junior aprovou duas mudanças: "Gostei das 2
    ultimas sugestões" (29/10). → Gancho em high e cenas simples no Sonnet (SKILL.md, «Esforço»); sessão enxuta e
    uma conversa por fase, retomada pelo `README.md` (SKILL.md, «Orquestração» e «Fases»; `orquestracao.md`).
36. **Tween de duração 0 quebrou o render.** No circuit breaker, a régua do dólar apareceu por cima da do BTG: um
    tween com `duration: 0` pôs o estado final antes da hora no render do vídeo inteiro, e o snapshot não mostrava.
    → Toda mudança de estado com duração (`gsap-hyperframes.md`).

## Filme Apple: «A IA pensa?» (03 a 05/11/2026)

37. **Só curvas ficou no detalhe.** O teste A/B de movimento Apple (molas, materializar, concentricidade) mudou só como
    as coisas se moviam: «foi bem no detalhe mesmo, será que daria para ir além?». O piloto estrutural de 15 s (plano
    só, Liquid Glass, tipografia de keynote, profundidade 3D, respiro, fundo preto com luz) foi aprovado: «gostei,
    faça inteiro agora». → Aplicar um estilo de referência é mudar a estrutura, não só as curvas (`regua-visual.md`,
    «Filme Apple»).
38. **Retângulos atrás dos brilhos.** No Chrome, elementos coplanares dentro de um `preserve-3d` são ordenados sem
    garantia da ordem do DOM: o plano de «A IA» cortava em linha reta o brilho de «PENSA?». → Texto e diagramas num
    plano chapado (`transform-style: flat`, sem z próprio); só o que atravessa a câmera ganha z real; o clip da máscara
    sai assim que a linha termina de subir. O primeiro dono que achou o defeito avisou, e a regra foi repassada aos
    outros três no meio do trabalho (`orquestracao.md`, «Filme Apple: agentes por ato», item 6).
39. **Tipografia gigante não cabe em 9:16.** 300–400 px de keynote estouram a largura. → O máximo útil foi 166–216 px,
    na largura toda.
40. **Atos em paralelo só emendam com contrato.** Os 4 atos, feitos por agentes ao mesmo tempo, viraram um plano só
    porque cada fronteira tinha um contrato fixo: em T só a luz na tela, saída avançando em `power3.in` e entrada do
    fundo com `MOLA("camera", {v0: 2.5})`. → `orquestracao.md`, «Filme Apple: agentes por ato».
41. **Um ato de referência antes dos outros.** O piloto aprovado (`ousado.html`) virou a implementação de referência
    copiada pelos outros três atos. → Piloto curto primeiro (`orquestracao.md`; `referencias/exemplos/filme-apple-ato.html`).
42. **O limitador do master pegou a voz.** A voz ficou com variação de 0,34 dB (régua 0,3), medida contra a narração
    sem limitador: o master pegou picos em 0 s e perto de 32 s, onde caem golpes de efeito. → Item 57.
43. **Correções da revisão entram no briefing do ato.** Os 5 bloqueantes da revisão de olhos novos (barras do difícil
    com valor que o dado não tinha, «talvez» fora da tela, estalo do «cem», efeito sobre «conclusão», trilha a −20 sob
    a fala) voltaram como regra escrita nos briefings antes de refazer. Os dois primeiros viraram regra da skill
    (`regua-visual.md`, «Neutralidade»; `revisao.md`, itens 1 e 2).

## «A IA pensa?»: didática e ordem (03 a 07/11/2026)

44. **A ordem invertida segurou muito mais gente.** Na versão postada antes (93 s), os dois tipos de IA eram
    explicados logo depois do gancho, de 5,7 a 15 s. O teste começava em 15,0 s, o primeiro resultado em 27,9 s e o
    segundo gancho em 44,0 s. A Ana achou o final mais interessante que o começo, e o Junior pediu: «faz o gancho, traz
    os testes e depois justifica o que é um modelo, o que pensa, o que não pensa». Na versão nova (95 s), o teste
    começa em 5,7 s, o resultado em 18,4 s e o segundo gancho em 29,3 s. Os tipos de IA entram em 52,7 s, como virada:
    «E o detalhe: o Claude é uma IA que pensa antes». Postada, ela «chamou beeem mais atenção», e a retenção «foi
    ótima». A versão nova também saiu sem trilha, então as duas mudanças foram ao ar juntas; o Junior atribui a
    diferença à ordem. → O conceito vem depois do resultado (`modelos/roteiro.md`, «A ordem do explicador»; passo 2).
45. **A v1 não ensinou o teste.** «eu não entendi o teste e um pouco da diferença entre esses dois modelos [...] o
    visual o deixou mais confuso do que didático». A v2 explicou as regras da Torre de Hanói, e por que cada disco
    dobra o trabalho, antes dos resultados: «ficou excelente». → O teste vem antes do resultado (`modelos/roteiro.md`).
46. **A tela cheia confundiu.** A v1 tinha kicker, HUD, rodapé de fonte, selo, texto de canto e marca d'água: «precisa
    de uma limpeza para ficar mais minimalista [...] pode tirar inclusive a marca d'água». A v2 ficou com um título, um
    desenho e um número herói por tela. → `regua-visual.md`, «Explicador: uma ideia por tela»; a marca d'água só
    quando o briefing pede (passo 4; `revisao.md`, item 5).
47. **O segundo gancho veio da pessoa.** «acho que o teste do rio podemos fazer um segundo gancho». Entrou como «Mas foi
    em outro desafio que tudo ficou interessante», com a trilha voltando cheia no «Mas». → `modelos/roteiro.md`;
    `som.md`, «Nivelar».
48. **O modo autônomo pulou o roteiro.** O pedido dizia «aja de maneira autônoma [...] eu aguardo o resultado final».
    A v1 inteira (roteiro, narração, cenas, mixagem e revisão, umas 2 h) saiu sem a pessoa ver o roteiro e foi
    refeita. → Mesmo no autônomo, o roteiro e a trilha esperam o sim (SKILL.md, «Conversa»).
49. **O texto da pessoa também tinha erro de fato.** Ela propôs que, no rio, «mesmo com as instruções, elas não
    resolveram o desafio», mas o passo a passo só tinha sido testado em dois dos quatro jogos, e o rio não estava
    entre eles. A sessão ajustou e explicou, e ela respondeu: «do resto perfeito, pode seguir». → O texto da pessoa
    também passa pelo `fatos-verificados.md` (passo 2).
50. **O violeta e o ciano não agradaram.** «naquele tom não me agradam [...] azul e laranja/amarelo façam mais
    sentido». → O par padrão é cobre `#E8B482` × azul `#A5C5E5`, e o esqueleto já vem com ele (`regua-visual.md`).
51. **A trilha por estilo caiu de novo.** «Mysterious Anticipation» foi achada no catálogo pela frase do briefing:
    «poderíamos usar algo melhor, mais com formato de rede social». O Shazam não reconheceu a música do Reel de
    referência, que era de biblioteca. A busca de parecidas no Epidemic, a partir de uma música em alta, deu «Spots», e
    ela foi ao ar. → `som.md`, «Escolher»; passo 1.
52. **A cor de um lado foi parar numa palavra neutra.** A revisão achou «LEMBRANDO» e «SÓ REPETE» em cobre, a cor de
    «respondem direto», quando quem errou o rio foi uma IA que pensa antes. → `regua-visual.md`, «Neutralidade»;
    `revisao.md`, item 2.

## «A IA pensa?»: a versão com outra ordem (05 a 07/11/2026)

53. **O «E» casou com o bloco errado.** Ao ancorar a narração nova na antiga, o «E» que abria a tese (67,88 s) casou
    com o «E o detalhe» do bloco que veio para antes dela (52,76 s): o `VOZ.w(67.4)` dava 61,17, e a tese ia nascer
    15 s antes. Resolveu com `--fixa 67.8=68.40 --fixa 67.88=68.48`. → O `ancorar.py` lista cada salto de
    deslocamento com as palavras e os tempos (SKILL.md, «Nova versão com outra ordem»; `tempo-da-voz.md`).
54. **O bloco que mudou de lugar não passa pelo `VOZ.w`.** Nos trechos que mudaram de lugar ou de texto, o `VOZ.w`
    interpola entre âncoras distantes e comprime ou estica o código. O resultado neutro, o ato dos modelos e a saída
    do ato 3 foram reescritos em tempo real, com um helper marcado (`const R = t => t`). → `tempo-da-voz.md`.
55. **Retomar os donos saiu barato.** Os quatro donos dos atos receberam por `SendMessage` a tabela de janelas nova e o
    que mudava em cada ato. O dono do ato 1 ganhou também o ato novo dos modelos, que reaproveitou o desenho dele.
    Foram de 15 a 33 chamadas por ato, contra 76 a 83 na primeira rodada. → SKILL.md, «Nova versão com outra ordem»;
    `orquestracao.md`.
56. **A limpeza apagou o que a versão seguinte precisava.** Depois de postar, a pasta perdeu `sons/` (20 MB), a voz
    limitada e a trilha editada. A versão invertida teve de baixar 14 efeitos de novo do Epidemic (um falhou na
    primeira vez) e refazer o limitador a partir do README. → SKILL.md, passo 11, «Depois de postada».
57. **A voz foi medida contra a referência errada.** A voz limitada ficou num arquivo à parte (`voz-limitada.wav`), e o
    `ganho_voz.py` mediu contra a narração sem limitador: 0,36 dB na versão invertida, 0,31 medida contra a limitada.
    A varredura do limitador não desceu sempre (0,40 → 0,38; 0,52 → 0,36; 0,60 → 0,38), porque o que sobrava era o
    limitador do master nos golpes de efeito. As duas versões foram ao ar assim, sem diferença audível. → A voz
    limitada substitui a `narracao.wav` do projeto e é a referência; a até 0,05 dB acima da régua, MENOR com o número
    na entrega (SKILL.md, passo 9; `som.md`, «Voz com pico»).
58. **A roleta antiga ficou ao lado da nova.** Quando os atos substituíram as cenas, o bloco `ts-mil` da cena antiga
    continuou no `roletas.js` ao lado do `a2-mil` do ato, e o estalo tocaria duas vezes. → `orquestracao.md`, «Filme
    Apple: agentes por ato», item 7.

## Um vídeo só, com trilha (30/11/2026)

59. **A versão sem trilha saiu do fluxo.** O dono pediu: «não quero sem trilha, somente 1 vídeo com trilha», em todas
    as skills de edição. A versão sem trilha existia para postar com música comercial pela biblioteca do Instagram,
    mas a trilha vem do Epidemic, licenciada, e a pessoa posta o arquivo com trilha. Mixar, medir e revisar a segunda
    versão gastava tempo em toda peça. → A entrega é só `<slug>.mp4`, com voz, trilha e efeitos (SKILL.md, passos 9
    e 11). O `medir.py` refaz a base sem música pela voz e pelos efeitos do `mix.json`, e o `ouvir.py` usa a
    narração como base. No primeiro teste, a base refeita leu 2 LU alta: o AAC da entrega corta o agudo de um
    whoosh de ruído, e a sobra virava música; um passa-baixas de 15 kHz nas duas pôs a medida a 0,2 LU da antiga.
    O `--sem-trilha` do `mixar.py` continua, só para quando a pessoa pedir essa versão.
