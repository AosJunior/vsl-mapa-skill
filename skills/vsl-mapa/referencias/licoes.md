# Lições: por que cada regra existe

A base é a VSL do Mapa, em sete versões de 11 a 14/12/2026: a v1, a v2 e a v3 no bot da VPS, a v4, a v5, a v5.1 e a
v5.2 no Mac. Cada erro abaixo virou uma regra; a seta diz qual e onde ela mora. Antes de mudar uma regra, leia o erro
que ela evita. Horários na hora de Brasília.

Fontes, todas em `docs/vsl/` do repositório do app:
- **R**: `relatorio-vps-vs-mac.md` (as causas, por peso);
- **A**: `aprendizado-edicao-vsl.md` (linha do tempo e erros por categoria);
- **AB** e **AI**: `anexos/achados-bot-vps.md` e `anexos/achados-infra-vps.md` (evidência com horário e citação).
- **padrão**: `padrao-edicao-video.md`.

## Processo e canal

1. **O pedido chegava parafraseado, por quatro camadas.** Na VPS, o caminho era o dono, o grupo no Mac, o COO, o bot,
   um plano, uma spec e o worker. Às 12:46 de 11/12 o dono pediu "vários workers"; às 12:49 o COO mandou "no máximo 2",
   e o bot obedeceu sem levar o conflito a ele. Um só worker fez os 7 atos em série, das 17:46 às 22:47. As 4 imagens do
   feedback da v1 viraram texto ("ÍCONES feios: refaça mais bonitos"), e às 13:43 de 12/12 o dono perguntou se o prompt
   "se perdeu". → Canal direto, pedido literal e conflito ao dono antes de executar (SKILL.md, "Regras que valem
   sempre"; `bot-vps.md`, "Canal"). Fonte: R, causa 5; AB, seção 3.
2. **Autonomia virou ausência de piloto.** "vou sair isso precisa rodar sozinho" (11/12) levou as specs a tirar os
   portões das skills: "Ninguém vai confirmar o mapa de cortes". O Mac repetiu na v4: "Como você saiu, ninguém vai parar
   para pedir aprovação", e pulou o piloto dos 5 min que o próprio kickoff previa; a abertura voltou na v5. → Portões
   não somem; com o dono fora viram revisão densa (SKILL.md, "Fases"). Fonte: A, seção 3, "Processo".
3. **O revisor ficou acima do dono.** Na v3, o revisor reprovou duas vezes a foto do pastor que o dono tinha pedido e
   mandou trocar por silhueta; o orquestrador trocou sem perguntar, e o LEIA-ME não contou. Na v4 o dono: "tem que
   continuar". → Ordem de autoridade e `PEDIDOS-DO-DONO.md` (SKILL.md; `regras-do-mapa.md`, "Imagem"). Fonte: R, causa 7;
   A, v3.
4. **Corrigia-se o ponto, não a classe.** Imagem sem relação com a fala voltou em três rodadas: na v2, 3:25, a feira de
   "Cresceu na Igreja" e a noiva de "Voltou pra Igreja"; na v3, a porta desgastada (1:35) e a vela apagada (9:20); na v4,
   o zoom de 3:03. Só se trocava a imagem apontada. → Varredura da classe (`rodada-de-correcao.md`). Fonte: R, causa 4;
   A, seção 3, "Imagem".
5. **A correção era feita na parte, não na VSL montada.** A lead ficou fora da passada de motion da v2 ("O motion da lead
   não muda"), e a entrega garantiu "Aspas: nenhuma « »". Era falso: a similaridade da imagem deu 1,000 contra a lead
   antiga. → Conferência na VSL montada, no minuto novo, e manifesto por versão (`rodada-de-correcao.md`;
   `modelos/MANIFESTO.md`). Fonte: R, causa 4.
6. **O LEIA-ME da v2 tinha cerca de 40 pontos "para o Junior conferir".** → No máximo 5 decisões por entrega (SKILL.md,
   fase 9). Fonte: A, v2.
7. **O dono teve de cobrar andamento.** Na v4 perguntou "como estamos?" às 21:56, 23:34 e 00:23, e "não acabou ainda?" à
   01:36. Na v5: "muito tempo, usa o máximo que puder de poder do mac, vamos acelerar!" e "vamos acelerar está parado
   demais...". → Recebimento em 5 min, previsão honesta e status a cada 20 a 30 min (SKILL.md). Fonte: A, seção 3,
   "Status".
8. **Pedido ambíguo foi investigado em vez de perguntado.** Na v5, quase 1 h procurando imagem repetida, áudio duplicado
   e loop de trilha, até a resposta: "Áudio falado duas vezes, a mesma palavra". → Dez minutos de hipótese, depois
   pergunta com opções (SKILL.md). Fonte: A, v5.
9. **Decidiu conteúdo sozinho e perguntou o que não importava.** O bot cortou o resumo do ato 7 e a frase "Isso não tem
   preço", pôs a mesma trilha não ouvida nos atos 1 a 6 e matou processos do CI; e perguntou três vezes se dividia o lock
   em duas faixas, uma dezena de vezes sobre os resumos dos atos 6 e 7, e "Quer que eu priorize algum ato?". → Decisão
   técnica é do diretor; ao dono, gosto e negócio, de uma vez (SKILL.md). Fonte: R, causa 7.

## Modelo, revisão e agentes

10. **Quem decidia era o modelo mais fraco.** Os orquestradores da v1, da v2 e de quase toda a v3 (472 requisições)
    rodaram em Sonnet com esforço médio porque o perfil do Claude na VPS não definia modelo; ninguém escolheu isso. →
    Diretor em Opus high (SKILL.md, "Quem faz o quê"). Fonte: R, causa 2.
11. **A sessão guarda o modelo com que abriu.** O bot passou para Opus high às 08:59 de 12/12, e o orquestrador da v3
    seguiu em Sonnet até 14/12. → O modelo se confere no primeiro status; mudou, sessão nova (SKILL.md; `bot-vps.md`).
    Fonte: R, causa 2.
12. **O worker herda o perfil geral, não a pasta do bot.** A isenção de custo e o modelo da pasta não chegaram aos
    workers. → `--model` e `--effort` explícitos em todo `worker-start` (`bot-vps.md`). Fonte: AI, seção 1.3.
13. **A revisão era leve e não via.** Foram 27 vereditos e 21 aprovações, todos em Sonnet com esforço baixo, com um quadro
    a cada 2 s, sem som e a ordem "não reprove por gosto". Houve aprovação com cobertura parcial declarada, no ato 6:
    "Não extraí quadros de 2:00-2:55, 3:22-4:10 e 5:14-fim". O "revisor precisa ser em opus [...] tenho pé atras do sonnet
    quando o assunto é técnico" do dono (00:54 de 12/12) ficou num chat do Mac. Na v4, a revisão de olhos novos em Opus
    na VSL montada achou 2 bloqueantes: a roleta "12x de R$ 3.065" estourando a tela em 19:13 e o Guilherme olhando para
    o lado em 14:09. → Revisão em Opus, medium pelo roteador, na VSL montada, com cobertura declarada (`checklist.md`,
    "Revisão final"). Fonte: R, causa 1.
14. **O caro foi gasto lendo.** A v1 à v3 custaram cerca de US$ 414 a preço de API, uns US$ 299 em workers Opus, quase
    tudo motion em xhigh. Workers de motion passaram de 300 mil tokens só nos documentos obrigatórios. → Leitura fechada
    do worker (`modelos/briefing-agente.md`; `bot-vps.md`, "Leitura do worker"). Fonte: R, causa 2.
15. **Agentes demais, ninguém com a VSL inteira.** Na v2, 35 workers, de duas a três sessões por ato; no total, 82
    workers e 38 compactações. O Mac fez a v4 com um dono por área e a v5 com 3 agentes, um por parte. → Poucos agentes
    grandes, um dono por parte (SKILL.md). Fonte: R, tabela; padrão, seção 2.
16. **O kit trocou de skills no primeiro dia.** Às 12:58 de 11/12, o COO pôs no kit da VPS as versões de `decupar`,
    `inserir` e `sonorizar` do curso para alunos. A `sonorizar` do curso não tem o passo "Conferir a fala"; a `inserir`
    tem um terço do tamanho, e nenhum worker a leu. → Kit de vídeo nos dois lados, pela ferramenta Skill (SKILL.md;
    `bot-vps.md`). Fonte: R, causa 6; AI, seção 4.

## Fala

17. **A repetição que o turbo apaga.** Ficou repetição de fala na v1 (aos 24 s da lead, em 5:00, 11:00, 17:30 e 20:48), na
    v2 (3:09 e 5:30), na v3 (23 achados na varredura), na v4 (24:23, achada pela revisão) e na v5 (5 pontos). As
    varreduras da v2 e da v3 leram só a legenda, "sem ouvir o áudio", e o bot disse "pelo texto não deu para ver". Toda a
    transcrição saiu do `large-v3-turbo`. Na v5, o large-v3 em janelas de 12 s, com prompt literal, achou as cinco. →
    `regras-do-mapa.md`, "Fala"; `checklist.md`, item 7. Fonte: R, causa 3; A, seção 3, "Fala e decupagem".
18. **O olhar fora da câmera.** Do ato 5 da v1 ao da v3 o Guilherme aparece lendo, olhando para o lado; a v4 ainda tinha 10
    quadros assim em 14:09, bloqueante. O dono: "essas horas têm que ser 100% narradas". → Mapa do olhar na decupagem e
    item 8. Fonte: A, seção 3.
19. **A fala errada.** "mais de 11 jovens", sem o "mil", foi pedido na v2 e ainda estava na v4, em 7:46. → A tela cobre, e
    o `fala-x-tela.md` lista cada caso (SKILL.md, fase 2; item 12). Fonte: A, seção 3.
20. **Brutos com o nome trocado.** O conteúdo de `ato-6` e `ato-7` estava trocado; a decupagem da v1 percebeu. Os nomes das
    partes da v5.2 ainda seguem essas pastas. → Identificar pela primeira frase (SKILL.md, fase 1; `leads.md`). Fonte: A,
    v1.
21. **O corte que come palavra.** Na v4, um corte comeu o "O que" em 3:03. → Transcrever cada corte com 1 s de margem
    (`checklist.md`, "Por parte"). Fonte: A, seção 3.

## Imagem e ritmo

22. **Imagem feia ou sem relação com a fala.** "essa imagem dessa paróquia não tem condição [...] olha que paróquia feia,
    toda acabada. tem que colocar uma coisa bela" (12/12). As causas: a busca escolhia pelo título do arquivo e pela
    licença; a spec pedia volume ("uma imagem nova a cada 3 a 6 s"); o revisor tinha ordem de não reprovar por gosto. →
    Plano de tela com o "por que casa" e 3 candidatas (SKILL.md, fase 3). Fonte: A, seção 3, "Imagem".
23. **A prova do gancho, pequena demais.** O "efeito de TV de tubo antiga, mais escura" do briefing deixou a prova pequena,
    escura e às vezes toda borrada. Na v5 o dono pediu "mostrar o escândalo", e a v5 pôs 14 tomadas da missa nítidas,
    ocupando a largura, trocando a cada 1 a 2 s. → `regras-do-mapa.md`, "Abertura"; 2 tratamentos do gancho no piloto.
    Fonte: A, v5.
24. **Tela do app no começo.** Da v1 à v4 havia telas do app em 1:22 e 2:40. O dono não quer "mostrar o app no começo da
    VSL para não acharem que é só venda". → `regras-do-mapa.md`, "Abertura"; item 10. Fonte: A, seção 3.
25. **Rostos, em idas e vindas.** Desfoque forte na v1; "bem sutil" pedido na v2; silhueta por opinião do revisor na v3; a
    foto de volta na v4, quando a revisão achou a foto do Concílio com só a primeira fila desfocada. → Desfoque sutil por
    script e folha de quadros (item 9). Fonte: A, seção 3.
26. **O tranco no punch-in.** Em 5:33, o enquadramento mudava 2 quadros antes do corte da fala, em todas as emendas do
    trecho. → `checklist.md`, "Por parte". Fonte: A, v5.
27. **O começo fraco, em todas as rodadas.** "O começo não ficou bom" (v1), "os primeiros 5 minutos, está pouco chamativo
    [...] quero bastante jump cut" (v3), o gancho ainda sem impacto (v4). A régua usada era de vídeo horizontal e calmo
    ("Nunca acima de 1,12", uma mudança a cada 9 s), a lead aprovada na v1 ficou intocável, e a decupagem só tirou
    erros. A v4 refez a abertura com cerca de 130 planos em 288 s. → Piloto com som (SKILL.md, fase 4) e régua de ritmo
    (`regras-do-mapa.md`). Fonte: A, seção 3, "Ritmo e corte".

## Texto

28. **As aspas que voltavam.** Pedido de tirar 100% na v1; ainda no 0:16 da v2, porque a lead não foi reprocessada; 20
    ocorrências tiradas na v3; dentro de prints na v4. → Busca nas composições antes do render e prints olhados (item
    11). Fonte: A, seção 3.
29. **A roleta que estourou a tela.** "12x de R$ 3.065" em 19:13 da v4. → `check --json` e snapshot no meio e no fim de
    cada número animado (`checklist.md`, "Por parte"). Fonte: A, v4.
30. **O letreiro curto.** Depois do corte de 7:43 na v5, "Conferência dos Bispos da França, 2026" ficou 1,2 s na tela. →
    Letreiro de 2 s, a confirmar (`regras-do-mapa.md`). Fonte: A, seção 3.
31. **A Bíblia errada.** Na v4, a Bíblia em 25:33 era a King James. → Matos Soares. Fonte: A, v4.

## Som

32. **Trilha que ninguém ouviu.** As trilhas da v1 "não foram ouvidas por quem baixou", e a dos 3 min ficou "horrível". Na
    v5.1, o próprio Mac avisou "Nenhuma das três foi ouvida antes de entrar", e o dono reprovou a primeira. Quando
    recebeu prévias, ele escolheu em 9 min: "B, melhor de todas". → Prévias no piloto (SKILL.md, fase 4). Fonte: A,
    seção 3, "Som e trilha"; v5.
33. **Trilha alta do nada.** A v2 pediu "MUITO mais impacto" e vieram risers, impactos, coral e booms. Oito mixadores com
    alvos de −14 e −16 LUFS deixaram saltos nas emendas, o sidechain devolvia a música cheia nas pausas, e na v4 a
    entrada do ato 4 (9:33,6) subia 15 dB. O dono: "do nada, uma trilha sonora muito alta [...] mais atrapalhou do que
    ajudou". Dez relatórios diziam "Não ouvi". O Mac pôs a trilha a −22 dB da voz e deixou 14 de cerca de 230 efeitos.
    → Mixagem única, `saltos.py` e escuta humana (SKILL.md, fases 6 e 9). Fonte: R, causa 1; A, seção 3.
34. **O som congelado.** Na v3 valia "se a duração não mudar, só remux do áudio antigo": o som de trecho com imagem nova
    nunca era reavaliado. → Som refeito sobre o motion mais novo (SKILL.md, fase 6). Fonte: A, v3.
35. **O gancho sem tensão.** "cara primeiro música não pode ser, precisava ser uma mais forte sabe? algo mais tenso
    porque é um ABuso liturgico grave!" (14/12). Ficou a Suspension, cordas graves, a −19 dB da voz, com EQ de −6 dB
    entre 1 e 4 kHz. → `regras-do-mapa.md`, "Som". Fonte: A, v5.

## Montagem, máquina e entrega

36. **A correção não chegava ao arquivo montado.** Cada parte tinha duas cópias, `motion/` e `som/`, sincronizadas por
    remux manual; na v3, o ato 1 em `som/` estava na versão antiga. → Manifesto (`modelos/MANIFESTO.md`). Fonte: A,
    seção 3.
37. **As emendas.** O concat por partes deixava um vão de 21 ms em cada emenda, e a v4 tinha quase-pretos em 10:57 e
    20:54. → Vídeo sem recodificar, faixa AAC única e `blackdetect` (itens 5 e 6). Fonte: A, seção 3.
38. **A máquina dividida e a fila mudando.** O contêiner de 10 CPUs da VPS rodava junto com o StoryOS e o CI; a carga
    chegou a 51,7, e a RAM nunca passou de 34% ("48gb de ram 16 núcleos e demora em rapaz"). O cron do CI segurou o lock
    de render cerca de 30 min, e a regra de fila mudou quatro vezes. No Mac, 2 renders saturam o M4 de 16 GB. → Uma
    regra de fila do começo ao fim (SKILL.md, fase 0; `bot-vps.md`). Fonte: R, causa 6.
39. **O teto de custo parou os workers.** O bot era isento do hook de US$ 15, os workers não; na v3, o hook parou os
    quatro primeiros até o dono liberar US$ 400. → Teto combinado no kickoff, valendo para os workers (`bot-vps.md`).
    Fonte: AI, seção 1.3.
40. **O recorte do 4K a cada correção.** Na v3, só o recorte dos atos 2 e 6 do bruto 4K HDR passou de 34 min, embora o
    1080p estivesse pedido desde 11/12. → Mezanino gerado uma vez (SKILL.md, fase 1). Fonte: R, causa 6.
41. **O upload que travou.** Na v4 o Mac ficou cerca de 2 h preso no upload (o conector do Drive aceita cerca de 7 MB, e
    a extensão do Chrome estava desconectada), até o dono subir ele mesmo à 01:37: "to fazendo upload aqui no meu mac".
    Na v5, de novo. Na VPS, o bot criou um projeto no Google Cloud com app OAuth, gastou cerca de 1 h e descobriu que o
    envio do Orca aceita 570 KB. → O dono sobe o vídeo grande (SKILL.md, fase 9). Fonte: A, v4 e v5; R, causa 7.
42. **A limpeza apagou o trabalho.** Entre 19:18 e 19:25 de 14/12, uma sessão de limpeza apagou `v4/` e `trabalho/`, com
    os relatórios da v4 e da v5: "Meu comando mostrou isso mas não parou, e apagou assim mesmo. Erro meu". O dono: "vish
    ja apaguei, faça com o que tem". Por isso o corpo da v5.2 existe só como o MP4 montado. → Arquivar antes de limpar,
    e nada mexido nas últimas 24 h sem perguntar (SKILL.md, fase 10; `leads.md`). Fonte: A, v5.
43. **"A VPS não tinha Node, Chrome nem as fontes."** Falso: isso vale para o host, onde o `ssh vps-bots` cai. O
    contêiner do Orca renderizou a v1 à v3. → Render no contêiner (`bot-vps.md`). Fonte: R, "O que não foi culpa da
    VPS"; AI, seção 3.4.
