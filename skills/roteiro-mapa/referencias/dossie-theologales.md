# Relatório: por que o @theologales funciona e o que o Mapa da Fé pode fazer com isso

Base: 68 reels de 06/10 a 31/10/2026 (`meta/reels.json`), decupagem dos 15 mais vistos (`analise/`, conferida contra `bundle/`), 15 de menor desempenho (`bundle/_controle_bottom15.md` e `ctrl/*.info.json`, que trazem a legenda completa) e `contexto_mapa.md`.

## 0. Antes de ler: limites e correções dos dados

Correções feitas sobre os dados brutos:

1. **A "taxa de referência" de 9,4% de curtidas por view é a taxa agregada** (total de curtidas dividido pelo total de views dos 68 reels, que pesa mais os reels grandes). A **mediana por reel é 8,3%**. Uso as duas. A classificação "acima ou abaixo" muda pouco: acima de 12% (02, 09, 11, 12, 15) e abaixo de 8% (03, 08, 10) são claros nas duas réguas; os demais ficam perto da mediana.
2. **O controle tem 5 reels de 31/10 (hoje)**, não 1. Têm horas de vida, legenda vazia e duração "0s" (falha da coleta). Descartei os cinco. Sobram **10 reels maduros** (6/10 a 28/10). Nenhum dos 15 do controle tem duração medida, então **não dá para comparar duração entre top e controle**.
3. **"Nenhum CTA" tem uma exceção que a decupagem não contou**: no #02 há um comentário do próprio autor (342 curtidas, 19 respostas) dizendo "Esse vídeo foi feito pois a uma seguidora me perguntou no direct. Caso queria que eu responda sua dúvida em um reels, deixe aqui nos comentários". É um CTA por comentário fixado, não falado. Só o #13 tem CTA falado.
4. **As legendas dos reels de controle não são legendas: são o roteiro colado**. Uma delas (`DeKFVekoFxl`, 6/10) termina com "Se quiser, eu também posso reduzir mais, para uma narração de cerca de 35 a 40 segundos." Vazamento de resposta de chatbot, publicado. As legendas do top 15 já são outra coisa: uma tese curta mais lista de fontes.

Limites que valem para o relatório inteiro:

- **n = 15 contra 10.** Qualquer "tipo de gancho X correlaciona com Y" abaixo é descrição de uma amostra minúscula, não lei.
- **Sem dados de retenção, compartilhamento, salvamento nem proporção de seguidores x não seguidores.** Quase tudo sobre "por que segurou" é inferência.
- **Efeito de calendário.** Os 5 maiores saíram em 22 a 25/10, quatro dias seguidos. Entre o #5 (907 mil) e o #6 (332 mil) há um degrau de 2,7x. Isso tem cara de onda de distribuição da conta, não só de tema. Os reels de 26 a 30/10 ficaram em 164 a 174 mil (4x a mediana): a onda baixou, não sumiu.
- **Viés de seleção.** Só conheço o texto dos 15 do topo e dos 10 do fundo. Os 38 do meio (ranks 16 a 53) não foram decupados: o @theologales pode já ter feito terço, purgatório ou cânon bíblico. **Conferir o perfil antes de gravar qualquer tema abaixo.**
- A decupagem foi feita por um modelo menor. Conferi no `bundle/` os tempos de gancho, as métricas e os comentários que cito. Onde o modelo "parece", "provavelmente" ou "imagem de IA", mantive como impressão não verificada.

---

## 1. Resumo em 5 linhas

1. O perfil abre com uma **objeção que o espectador já tem na cabeça**, em 3 a 6 segundos, quase sempre no molde "Se Deus/a Igreja..., por que/então...?", com uma palavra-chave que se monta na tela.
2. O roteiro é **uma pergunta que se paga em camadas**: resposta-isca cedo, virada por volta de 30% do tempo, três provas, "o que isso não significa" e um slogan final que o público repete nos comentários.
3. O visual é de **galeria**: pinturas e gravuras reais com crédito na tela, pergaminho, diagramas simples, dissolves lentos, nenhum rosto. Os comentários elogiam a ausência de IA e a arte (320, 207 e 164 curtidas).
4. O tom é de **catequista sem inimigo nomeado**: a palavra "protestante" não aparece em nenhuma das 15 falas; a briga nasce nos comentários, a aprovação nasce do fechamento e da aplicação pessoal.
5. Ressalva: 15 vídeos, uma onda de 4 dias, zero dado de retenção. O que é robusto é o contraste com o controle (hooks abstratos que já entregam a conclusão ficaram em 2 a 13 mil views); o que é frágil é qualquer ranking entre os subtipos de gancho.

---

## 2. Os 15 em tabela

Mediana do perfil: 40.334 views; curtidas/view: 8,3% (mediana por reel) e 9,4% (agregada); comentários/view: mediana 0,079%.

| # | Tema | Views | Curt/view | Com/view | Tipo de gancho | Duração |
|---|---|---|---|---|---|---|
| 1 | Karol Wojtyła contra o regime | 1.447.524 | 8,2% | 0,098% | Promessa narrativa (lacuna histórica) | 146 s |
| 2 | Por que Deus criou Lúcifer | 1.396.695 | 12,4% | 0,084% | Condicional-objeção ("Por que Deus... se sabia") | 128 s |
| 3 | Quem criou Deus? | 1.304.663 | 7,6% | 0,079% | Pergunta íntima em 1ª pessoa | 96 s |
| 4 | Por que a Igreja tem imagens | 954.212 | 10,3% | 0,102% | Condicional-objeção | 176 s |
| 5 | Por que Deus não enviou Cristo logo | 907.065 | 8,7% | 0,049% | Condicional-objeção | 110 s |
| 6 | Por que Deus não só perdoou | 331.716 | 10,2% | 0,089% | Condicional-objeção | 164 s |
| 7 | Maria, Mãe de Deus | 310.612 | 10,5% | 0,250% | Condicional (consequência absurda) | 93 s |
| 8 | As 24 igrejas católicas | 283.760 | 7,5% | 0,129% | Número / curiosidade | 116 s |
| 9 | Anjos, demônios e tempo | 242.700 | 12,1% | 0,057% | Pergunta de contraste em 2ª pessoa | 103 s |
| 10 | Católico e comunista | 188.694 | 6,2% | 0,160% | Condicional-objeção (política) | 88 s |
| 11 | A figueira amaldiçoada | 173.881 | 13,2% | 0,055% | Afirmação estranha ("parece absurdo, mas está na Bíblia") | 131 s |
| 12 | Pecado mortal e venial | 167.775 | 12,7% | 0,056% | Provocação em 2ª pessoa ("está apostando") | 138 s |
| 13 | Halloween | 164.275 | 8,6% | 0,032% | Pergunta direta + binário visual | 101 s |
| 14 | De onde veio o mal | 148.381 | 8,2% | 0,124% | Afirmação contraintuitiva | 90 s |
| 15 | Maria sem pecado | 146.858 | 12,4% | 0,095% | Pergunta em cadeia (regresso) | 144 s |

Duração: mínima 88 s, mediana 116 s, média 122 s. **Nenhum dos 15 tem menos de 88 s.** Como o controle não tem duração medida, não sei se vídeo curto foi pior ou se simplesmente nunca foi tentado.

Controle maduro (10 reels, 6 a 28/10), para contraste:

| Data | Views | Curt/view | Primeira frase |
|---|---|---|---|
| 06/10 | 3.658 | 5,7% | "Por que estamos neste mundo?" |
| 07/10 | 2.258 | 6,6% | "Ou Jesus era um louco, ou um mentiroso, ou Ele é realmente Deus." |
| 07/10 | 2.866 | 5,8% | "Se tudo o que você mais ama pode acabar, então isso nunca poderia ser a sua felicidade definitiva." |
| 08/10 | 2.866 | 4,7% | "Existem muitos motivos pelos quais alguém pode acreditar em Deus." |
| 10/10 | 7.970 | 5,7% | "Eu acredito em Jesus, mas não acredito na Igreja." |
| 11/10 | 8.940 | 7,2% | "Se existem razões para acreditar em Deus, por que nem todo mundo acredita?" |
| 12/10 | 12.645 | 7,8% | "Você sabia que Nossa Senhora Aparecida não é uma aparição mariana?" |
| 19/10 | 11.395 | 5,9% | "Existe uma ligação entre Portugal e Brasil muito mais profunda do que a língua." |
| 28/10 | 10.177 | 8,7% | "Quantas pessoas adiam a Confissão porque têm medo de não estar suficientemente arrependidas?" |
| 28/10 | 13.845 | 6,8% | "A Confissão não surgiu porque a Igreja resolveu colocar um intermediário entre o pecador e Deus." |

Mediana de curtidas/view: top 15 = 10,2%; meio (16 a 53) = 8,6%; fundo (54 a 68) = 6,6%. Mediana de comentários/view: 0,089%, 0,081% e 0,070%. **A taxa de curtidas separa os grupos; a de comentários quase não separa.**

---

## 3. Padrões com evidência

### 3a) Gancho

**Tipologia** (classificação minha, uma por reel):

| Tipo | Reels | Views (mediana) | Curt/view (mediana) |
|---|---|---|---|
| Condicional-objeção: "Se X, por que/então Y?" ou "Por que Deus..., se...?" | 02, 04, 05, 06, 07, 10, 15 (7) | 332 mil | 10,3% |
| Pergunta curta ou íntima (1ª ou 2ª pessoa) | 03, 09, 13 (3) | 243 mil | 8,6% |
| Afirmação contraintuitiva ou provocação | 11, 12, 14 (3) | 168 mil | 12,7% |
| Promessa narrativa ou número | 01, 08 (2) | 866 mil (média) | 7,9% (média) |

Leitura, com a ressalva de n pequeno:

- **Alcance:** 3 dos 5 maiores são condicional-objeção (02, 04, 05) e os outros dois são a promessa narrativa (#1) e a pergunta íntima (#3). Mas o mesmo tipo contém o #10, o pior em curtidas, e o #15, o menor em views do top 15. O tipo não garante alcance; ele é o molde dominante.
- **Aprovação (curtidas/view):** as três afirmações contraintuitivas/provocações têm 13,2%, 12,7% e 8,2%. O #11 e o #12 terminam em **aplicação pessoal** ("Deus não procura apenas folhas bonitas. Ele espera frutos de uma fé verdadeira"; "a verdadeira felicidade só pode ser encontrada em Deus"). Os dois de menor aprovação entre os cinco de maior alcance (#3 7,6%, #1 8,2%) são os de tema mais abstrato ou histórico-político. Hipótese: curtida acompanha **fechar a questão e devolvê-la à vida de quem assiste**, mais do que o formato do gancho.
- **Correlações (descritivas):** entre os 15, views x curtidas/view tem rho = -0,24 (nada); curtidas/view x comentários/view tem rho = -0,40 (**debate e aprovação puxam em direções opostas**). Nos 68 reels, views x curtidas/view tem rho = 0,58, mas parte disso é circular: reel que estoura chega a gente mais ampla e é contado nas duas pontas. Os 5 maiores têm curtidas/view mediana de 8,7%; os ranks 6 a 15, 10,4%. Estourar mais não significou aprovar mais.

**Características comuns do gancho do top 15** (verificadas nos SRTs, tempos do primeiro bloco):

- A frase falada termina entre 2,1 e 7,4 s (média 4,6 s; mediana 4,3 s), com 7 a 18 palavras.
- **Duas crenças do espectador colidem na mesma frase**: "Deus criou" x "sabia que ele iria traí-lo"; "Deus proibiu imagens" x "a igreja está cheia delas"; "Todo-Poderoso" x "não perdoou"; "Maria não é mãe de Deus" x "Jesus não é Deus". O espectador sente a lacuna antes de ouvir a resposta.
- **O vilão é uma pergunta ou uma leitura rasa**, nunca uma pessoa. A palavra "protestante" não aparece em nenhuma das 15 falas.
- **Personagem ou episódio concreto na 1ª frase** (Lúcifer, Adão e Eva, Maria, a figueira, o mandamento das imagens, um polonês que vira Papa): 12 de 15 claros, 2 limítrofes (#8 e #14). Critério subjetivo.
- **A tela monta a frase em 3 estágios** (texto aos 0,2, 1,5 e 3 s, palavra-chave em dourado ou vermelho) em 14 dos 15. A exceção é o #10, cartão estático de 3 s idêntico em três quadros, e é justamente o de menor curtida/view (6,2%). n = 1, mas coerente.
- Cinco ganchos usam um **binário ou contraste visual** que ajuda a ler a dúvida em 1 s: "Céu / inferno?" (#2), "caveira? / ou santos?" (#13), "Maria sem pecado → Jesus" (#15), Mãe de Deus riscado (#7), contador 19 para 24 (#8).

**Comparação com o controle** (o que os reels de baixo desempenho fazem diferente):

1. **Abstração.** Os ganchos do controle falam de conceitos (felicidade, razão, fé, Igreja, Confissão) e não de um personagem ou episódio. Na 1ª frase: 12 de 15 do topo trazem figura ou episódio concreto; no controle, 2 ou 3 de 10 (Aparecida, Portugal e Brasil, e Jesus no trilema).
2. **Entregam a conclusão no gancho.** "Se tudo o que você mais ama pode acabar, então isso nunca poderia ser a sua felicidade definitiva" já é a tese, sem lacuna. O mesmo vale para "Ou Jesus era um louco, ou um mentiroso, ou Ele é realmente Deus" (trilema de C. S. Lewis que o público já conhece) e "Existem muitos motivos pelos quais alguém pode acreditar em Deus" (abertura genérica, sem tensão).
3. **Tom de sermão ao espectador.** "Eu acredito em Jesus, mas não acredito na Igreja. Tem um problema sério nessa frase." (7.970 views, 10/10). O mesmo tema, mais concreto e sem repreensão, poderia ter funcionado melhor; não sei.
4. **O molde sozinho não basta.** "Se existem razões para acreditar em Deus, por que nem todo mundo acredita?" (8.940) tem exatamente a forma dos ganchos de sucesso. Difere em dois pontos: não tem personagem nem imagem forte, e a resposta é abstrata (graça, dom). E foi publicado em 11/10, quando a conta fazia 2 a 13 mil.
5. **Experimento natural no dia 10/10:** o "católico e comunista" fez 188.694 e o "Jesus sem a Igreja" fez 7.970, no mesmo dia. Conflito identitário concreto vence abstração em alcance (mas o comunista teve a pior aprovação).
6. **Tema pastoral/sacramental fraco, mesmo na semana quente.** Dois reels de Confissão em 28/10 (10.177 e 13.845), no meio da onda de 20 a 26/10, enquanto a figueira (26/10) fez 173.881 e o Halloween (30/10) fez 164.275. Isso importa para o Mapa, que tem a área de Confissão: **Confissão como tema de abertura não validou aqui** (n = 2).
7. **Data litúrgica em tom informativo não vira alcance** (Aparecida, no dia da festa, 12.645). Data com controvérsia vira (Halloween, 164 mil).
8. **Confound de maturidade:** 6 dos 10 reels maduros do controle são de 6 a 12/10, quando a conta ainda era pequena. A conta também mudou de estilo nesse intervalo (legenda = roteiro colado até 19/10; legenda = tese + fontes depois). Parte do contraste é "conta nova x conta aquecida", não só gancho.

### 3b) Roteiro

Estrutura mais comum, com tempo médio em um vídeo de ~120 s (percentuais da duração, calculados dos SRTs):

| Bloco | Janela típica | O que faz | Evidência |
|---|---|---|---|
| 1. Gancho | 0 a 5 s | objeção em uma frase | os 15 |
| 2. Resposta-isca ou promessa | 5 a 15 s | dá um pedaço da resposta cedo, ou diz onde ela está | #2 "Por amor." (13 s); #5 "Não." (8,7 s); #13 "A resposta está no próprio nome." (2,3 s) |
| 3. Premissa e definição | 15 a 35% | situa o episódio, define o termo, reformula a objeção na versão forte | #4 "É preciso ler o mandamento inteiro." (23 s); #15 "esse raciocínio parte de uma ideia equivocada" |
| 4. Virada | mediana 31% (de 13% a 70%) | muda o ângulo: de "regra" para "relação"; de "doença genética" para "privação"; de Maria para Cristo | #5 "Nós precisávamos." (14,5 s); #7 "Quem nasceu de Maria? Jesus. E quem é Jesus? Deus." (31 a 37 s) |
| 5. Três provas | 35 a 70% | enumeração de três itens, cada um com imagem própria | #4 Êxodo 25 + Números 21 + glossário; #5 Abraão, Isaac, Moisés, Davi; #6 "profeta / anjo / pessoalmente"; #12 "três condições" |
| 6. Desarme ("o que isso não significa") | 65 a 85% | fecha a objeção secundária antes de ela aparecer | #7 "Isso não significa que Maria criou Deus" (42 s); #4 "Mas atenção!" (158 s); #11 "Jesus não estava ensinando que devemos destruir..." |
| 7. Fecho do loop do gancho | mediana 58% do vídeo (de 17% a 89%) | devolve a palavra-chave do gancho com a resposta | #1 fecha em 74,7 s; #3 em 74,6 s; #9 em 82 s |
| 8. Tese-slogan | últimos 10 a 15 s | uma frase simétrica e citável | #2 "Quem pode dizer sim de verdade também precisa poder dizer não."; #3 "Deus é a fonte da existência."; #5 repete "Cristo não precisava de preparação" aos 9 s e aos 103 s (anel) |

**Loops.** Há micro-loops a cada 10 a 20 s, quase sempre uma frase curta isolada ("Mas não foi." #1, 34 s; "Mas espere um pouco." #11, 35,7 s; "E aqui está a parte mais incômoda." #11, 75 s; "Só havia um problema." #1, 56 s). Exemplo de dois loops encadeados: #2 abre "Por que Deus criou Lúcifer" (0 s), responde parcialmente em 13 s ("Por amor."), abre um segundo ("Se Deus sabe tudo, então ele já sabe se eu vou para o céu ou para o inferno?", 34 s), responde "Sim." em 39,5 s e só fecha os dois entre 87 e 97 s.

**Virada.** Quase sempre uma frase de transição reconhecível: "Mas Deus, na fé cristã, não começou a existir." (#3, 25,7 s); "Porque aquele episódio não era simplesmente sobre uma árvore." (#11, 42 s); "Mas a igreja ensina que nem todos os pecados possuem a mesma gravidade." (#12, 33 s); "O problema é que esse raciocínio parte de uma ideia equivocada." (#15, 25 s).

**Fechamento.** Slogan ou aplicação, sem CTA. Exemplos literais: "Nenhum Estado é dono do homem." (#1); "Mas somente Deus merece ser adorado." (#4); "O coração humano precisava aprender a esperá-lo." (#5); "E você ainda pode se arrepender." (#9); "Porque sem liberdade, não existe amor verdadeiro." (#14).

**Densidade.** 212 a 428 palavras, 2,3 a 2,9 palavras/s (mediana 2,5), frases de 7,5 a 12,4 palavras. O #3 tem as frases mais curtas (7,5) e o menor tempo (96 s); o #4 as mais longas (12,4) e o maior tempo (176 s).

### 3c) Temas

| Família | Reels | Views (mediana) | Curt/view (mediana) | Observação |
|---|---|---|---|---|
| Deus e a pergunta metafísica ("por que Deus..." / quem criou Deus / de onde vem o mal) | 02, 03, 05, 06, 14 | 907 mil | 8,7% | maior alcance, aprovação média; 3 dos 5 maiores |
| História com herói | 01 | 1,45 milhão | 8,2% | n = 1; comentários viram política |
| Apologética bíblica clássica (imagens, Mãe de Deus, Imaculada) | 04, 07, 15 | 311 mil | 10,5% | gera debate (04, 07) e devoção (15) |
| Anjos e demônios, livre-arbítrio | 02, 09, 14 | 243 mil | 12,1% | aprovação alta, debate baixo no 09 |
| Vida cristã prática (pecado, conversão, Halloween) | 11, 12, 13 | 168 mil | 12,7% | menos alcance, mais aprovação; o 13 é exceção (8,6%) |
| Eclesiologia informativa | 08 | 284 mil | 7,5% | aprovação baixa; vira briga católico x protestante |
| Política | 10 (e a leitura política dos comentários do 01) | 189 mil | 6,2% | pior aprovação do top 15 |

- **Estouram:** pergunta sobre o caráter de Deus (liberdade, onipotência, tempo, eternidade) e história com herói e vilão claro. São temas que o não católico também se pergunta (comentário no #6: "Muito conveniente, mas pergunto se Deus conhece passado-presente-futuro...").
- **Maria** aparece duas vezes e não no topo (07 em 310 mil e 15 em 146 mil). Tem alta aprovação e muita devoção, mas não é o tema de maior alcance neste recorte.
- **Anjos e demônios** aprovam bem (12,4% e 12,1%) e rendem, mas só o #2 chegou ao topo, e o #2 é de liberdade/presciência, não de demonologia.
- **Não estouram:** sentido da vida e felicidade em abstrato (2.866 e 3.658), argumentos filosóficos clássicos (Pascal, trilema: 2.258 e 2.866), eclesiologia sem conflito, devoção em data (Aparecida), identidade nacional (Portugal e Brasil), Confissão (n = 2).
- **Sazonal com controvérsia** funcionou (Halloween). **Sazonal só devocional** não.

### 3d) Execução

- **Duração:** 88 a 176 s. Todos longos. Duração x curtidas/view: rho = 0,43; duração x views: rho = 0,26. Fraca; não indica que mais longo seja melhor, só que não atrapalhou nesta amostra.
- **Fala:** 2,3 a 2,9 palavras/s. O mais rápido (#13, 2,9) é o único com CTA e tem aprovação mediana; o mais lento (#4, #5, #8, #12, #15: 2,3 a 2,4) inclui três dos cinco com maior aprovação absoluta ou de alcance. Sem tendência clara.
- **Corte:** quase tudo por dissolve e zoom lento sobre imagem fixa. Cortes secos detectados: 0 a 2 por vídeo nos reels 11 a 15. Troca de elemento a cada 3 a 6 s (mais rápido no #1: blocos de 2,3 s).
- **Legenda na tela:** não é corrida. São palavras-chave isoladas em cartões ("fome", "aposta", "1º pecado"), crédito da obra em itálico pequeno, rótulos em caixa-alta ("ÊXODO 20", "NÃO ESTÁ ESCRITO NA BÍBLIA?"). Cores com função: dourado para o termo central, vermelho para o negativo, azul-noite estrelado para o divino, pergaminho para a explicação, vinho para a tensão.
- **Imagem:** pinturas e gravuras com atribuição na tela (Blake, Tissot, Salvator Rosa, Dürer, Gerard David, Zuccaro...). O público percebe e premia: "Parabéns pelo conteúdo da pagina, principalmente por não utilizar imagens geradas por IA" (320 curtidas, #5); "Que edição linda, como a fizeste?" (207, #9, comentário mais curtido do post); "hipnotizado nessas artes sacras" (164, #12); "Quem edita seus vídeos?" (66, #5). Único reel com imagens que a decupagem descreve como "genéricas ou de cara de IA" (aquarela de fábrica, bandeira, frade): o #10, pior curtida/view. A origem das imagens do #10 não foi verificada.
- **Diagramas simples** para ideia difícil: caixas e setas (#3), linha do tempo (#14), lista com o "mal" borrado (#14), "regulamento art. 1" x diagrama de relação (#6), analogia do buraco (#15).
- **Som:** não analisado. Há um comentário sobre música de fundo relaxante (#4, 46 curtidas). Não sei se a voz é humana ou sintética.
- **CTA:** 14 de 15 sem CTA falado. Exceção: #13 ("Manda este vídeo para aquela mãe que está em dúvida sobre a fantasia do filho."), que teve o menor número de comentários (53). No controle, Aparecida terminou com "compartilhe este vídeo com alguém que ainda não sabia disso" e fez 12 mil. **CTA não explica alcance aqui.**
- **Legenda do post:** 11 de 15 trazem lista de fontes ("Fontes:", "Para aprofundar"), com Catecismo por parágrafo, versículos e às vezes Padre da Igreja ou concílio. O #13 tem legenda vazia; o #8 traz só a lista das 24 igrejas; o #9 não traz fontes (e um comentário pediu: "Concordo cm tudo, mas eu gostaria d ver fontes").

### 3e) Comentários: o que gera alcance (debate) e o que gera aprovação (curtidas)

Os comentários mais curtidos formam seis motores. Números conferidos nos bundles.

1. **Slogan e assombro (aprovação).** O público escreve a síntese que o vídeo não escreveu: "Não há amor sem liberdade, liberdade te dá direito de escolha, escolhas têm consequências." (5.984 curtidas, 24 respostas, #2); "Isso vai além do raciocínio humano, doi até a cabeça de pensar" (4.402, 46 respostas, #3); "ELE disse. 'EU SOU' isso nos basta" (2.271, #3). Respostas baixas em relação às curtidas: gente concordando.
2. **Devoção e intercessão (aprovação).** "Santa Maria Mãe de Deus, rogai por nós pecadores." (825, #7); "São João Paulo II rogai por nós!" e variações com "pelo Brasil" (#1); "Nossa Senhora, rogai por nós!" (146, o mais curtido do #15); "Gente, rezem para que eu me confesse na sexta, por favor" (#12).
3. **Conflito católico x evangélico (debate).** "Obrigado pelo retorno, más tem passagem na bíblia que fala para não adorar anjos." (1.054 curtidas, **65 respostas**, #4); "Jesus eh o único intercessor entre o homem e o pai pra que querem pegar atalho?" (66 curtidas, 19 respostas, #4); "Imagina ter que explicar para evangélicos que eles praticam heresia Nestoriana pleno século atual!" (885, 36 respostas, #7); "Protestantes estragando os comentários...kk" (101, #7); "O mesmo se aplica aos protestantes" (13 curtidas, **51 respostas**, #8). Padrão: o comentário que **abre** a briga tem poucas curtidas e muitas respostas; o que a **encerra do lado católico** tem muitas curtidas e poucas respostas.
4. **Política (debate e risco).** "E hj o comunismo é crime na Polonia." (6.752 curtidas, 41 respostas) e "Catolico não vota em comunista!" (4.433, **101 respostas**, #1). O vídeo é histórico e não fala em voto. Mesmo assim, o comentário mais curtido do reel de maior alcance do perfil é político. No #10 (que fala de comunismo diretamente), o mais curtido rejeita a premissa: "Por que precisa ser comunista pra ajudar os pobres?" (258).
5. **Pedido de fonte, de definição e de tema (fila de conteúdo).** "Oq é um pecado mortal??" (118 curtidas, 22 respostas, #2); "Onde está escrito isso ?" e "Como os teólogos e doutores da igreja chegam a essas conclusões?" (#15); "Concordo cm tudo, mas eu gostaria d ver fontes" (#9); "Tem um versículo bíblico que diz que ele criou Isaías 45:7" (#14); "Faça um vídeo sobre a mudança do Sábado para o Domingo" (91, 10 respostas, #4); "Faz um vídeo sobre a comunhão dos santos" (#12). **É o motor de que o Mapa mais pode se beneficiar**, porque cada pedido de fonte é uma porta para "leia X".
6. **Elogio de produção.** 320, 207, 164, 66 curtidas (ver 3d).

**O que dá alcance e o que dá aprovação.**

- Comentários/view maior que 0,10%: #7 (0,250%, Mãe de Deus), #10 (0,160%, política), #8 (0,129%, "divisão"), #14 (0,124%, "Deus não criou o mal"), #4 (0,102%, imagens). Todos têm um **alvo implícito** (protestante, esquerda, objeção bíblica pronta).
- Aprovação mais alta (maior que 12%): #11, #12, #15, #2, #9, com comentários/view de 0,055% a 0,095%. **Sem alvo externo**; a pergunta se resolve e se aplica a quem assiste.
- **Debate gera comentários, não necessariamente alcance.** Entre os 15, views x comentários/view tem rho = 0,09. O #7 tem 2,5 vezes mais comentários por view que o #1 e fez 4,7 vezes menos views. Os maiores alcances (#1 a #5) têm comentários/view entre 0,049% e 0,102%, na faixa média. Não é possível afirmar que briga puxa o algoritmo; o que dá para afirmar é que **briga não custou alcance** e que **aprovação alta não dependeu de briga**.
- Compartilhamento e salvamento (que provavelmente explicam o alcance) não estão no material.

### 3f) O que NÃO funcionou e riscos

**Desempenho:**

- **Política.** O #10 (6,2%) é o pior do top 15 em curtidas, com a premissa do gancho rejeitada no comentário mais curtido. O #1 tem alcance máximo, mas o fio de comentários vira leitura partidária que o vídeo não fez. Comentários desviados para candidatos (#4: "Por que os evangélicos adoram Bonsonaro kkkkk"; #13: "...votou em Lula") têm 1 a 2 curtidas, mas mostram a porta aberta.
- **Gancho estático, conceito abstrato, tom de sermão** (controle, 2 a 13 mil).
- **Resposta ambígua.** O #13 pergunta "pode?" e responde "o problema é celebrar aquilo que Cristo veio vencer". O comentário mais curtido (496) devolve a pergunta: "então desde que se comemore de maneira saudável, com amigos, música, sem celebrar o ocultismo, tudo bem?". Aprovação 8,6%, abaixo da mediana. O público quer um veredito.
- **Termo técnico sem definição.** "Pecado mortal" no #2 (gerou "Oq é um pecado mortal??", 118 curtidas, 22 respostas); "São Marcos" no #11 ("Só não entendi o porquê de SÃO MARCOS??? ERA JESUS.."); "graça" no #6.

**Erro doutrinário ou histórico possível** (o que um crítico hostil teria para explorar; nada disso foi tratado como erro certo, e o que marquei "conferir" eu não verifiquei):

- #2: "Deus sabe porque você, livremente, escolhe" é a formulação mais disputável do top 15. A tradição tomista costuma afirmar que a ciência de Deus não é causada pela escolha da criatura. Três comentários reagiram ("Calvinista vendo esse video", "Não faz o menor sentido..." com 7 respostas).
- #4: cita Números 21 (serpente de bronze) sem dizer que foi destruída depois (2 Reis 18,4). Um comentário apontou. O trecho "São João afirma," está cortado sem continuação no SRT. A legenda diz "primeiros séculos" e "séculos VIII e IX" no mesmo texto. A identificação do quadro "Lorenzo Monaco, Moisés" não foi verificada.
- #13: "Logo depois veio o dia 2 de novembro" sugere sequência imediata; Finados é atribuído a Santo Odilo de Cluny, por volta do ano 998, bem depois de Gregório IV (conferir). O SRT traz "All Relus Eve"; na tela, "All Hallows' Eve" (provável erro de transcrição). Reconheceu honestamente que "os historiadores ainda discutem" a ligação com Samhain, e os comentaristas atacaram ("Halloween é o festival de Samhain").
- #1: o discurso "Vocês não pertencem ao Estado. A dignidade de vocês não vem do partido." está em fala direta sem ser citação documentada (é paráfrase); "Milhões de pessoas foram às ruas" sem fonte. A moderação "não derrubou sozinho a União Soviética" protege.
- #6: o enquadramento "por que foi necessário" soa a necessidade absoluta; Santo Tomás trata a Encarnação e a Paixão como conveniência máxima, não necessidade absoluta (Suma III, q. 1, a. 2 e q. 46, a. 2; conferir).
- #10: afirmação de que "um católico não pode ser comunista" apoiada no CIC 2425 (que rejeita as ideologias totalitárias e ateias ligadas ao comunismo). O número do Catecismo está certo, mas a legenda sem fonte visível na tela deu base ao "pesquisem também".
- #5/#15: comentários estendem a tese ("Platão e Aristóteles também fizeram parte dessa preparação", 151 curtidas, 18 respostas). A ideia tem tradição patrística (São Justino, sementes do Verbo; Eusébio, Preparação Evangélica), mas o vídeo não a afirmou.

**Risco de imagem e de produção:**

- Estética sacra lida como "ocultismo" por parte do público evangélico (#11: "Video cheio de simbolismo ocultista... Típico do catolicismo.", 15 curtidas, 9 respostas).
- **IA visível.** O público elogia a ausência de IA nas imagens. Para o Mapa, que planeja narração e edição com IA, o risco é reputacional: usar obras reais de domínio público com crédito na tela, e não imagens geradas.
- Vazamento de prompt em legenda (ver seção 0).
- Divergências legenda x fala (#4 séculos; #5 "reconhecê-Lo" na legenda x "esperá-lo" na fala) e legenda vazia (#13) são sinais de revisão ausente.

---

## 4. Fórmula replicável

### 4.1 Template de roteiro (60 a 120 s)

Referência de fala: 2,4 a 2,6 palavras/s; frases de 8 a 12 palavras; uma ideia por frase. Versão A: ~90 s (~225 palavras). Versão B: ~120 s (~300 palavras).

| # | Bloco | A (90 s) | B (120 s) | Regra |
|---|---|---|---|---|
| 1 | Gancho | 0 a 4 s | 0 a 5 s | Duas crenças que colidem + personagem ou episódio concreto. Palavra-chave na tela em 3 estágios (0,2 / 1,5 / 3 s). |
| 2 | Resposta-isca | 4 a 12 s | 5 a 15 s | Dar um pedaço da resposta ("Por amor.", "Não.") ou dizer onde ela está ("A resposta está no próprio nome."). Nunca a conclusão inteira. |
| 3 | Premissa | 12 a 28 s | 15 a 35 s | Definir em uma frase o termo difícil; apresentar a objeção na versão mais forte; um versículo, concílio ou episódio concreto. |
| 4 | Virada | 28 a 34 s | 35 a 45 s | Frase-pivô: "Mas há um detalhe." / "O problema é que esse raciocínio parte de uma ideia equivocada." Muda o ângulo. |
| 5 | Três provas | 34 a 62 s | 45 a 85 s | Três itens, uma imagem cada. Um micro-loop ("Mas espere um pouco.") a cada 10 a 20 s. |
| 6 | Desarme | 62 a 72 s | 85 a 98 s | "Isso não significa que..." Fechar a objeção secundária que o crítico faria. |
| 7 | Fecho do loop | 72 a 82 s | 98 a 110 s | Devolver a palavra-chave do gancho com a resposta. Anel de composição (repetir a frase de 5 a 15 s). |
| 8 | Tese-slogan e aplicação | 82 a 90 s | 110 a 120 s | Uma frase simétrica e citável, em 2ª pessoa ou 1ª do plural. |
| 9 | Ponte do Mapa (card de 3 s, sem fala ou fala curta) | +3 s | +3 s | "Quer entender isso a fundo? Comece por [livro]. Seu mapa está no link da bio." Sem travessão, sem promessa de cura. |

Checklist de qualidade (derivado das falhas observadas):

- Todo termo técnico (pecado mortal, hiperdulia, união hipostática) definido em uma frase na fala.
- Toda citação bíblica com livro e capítulo na tela; versículo literal só se o Gustavo liberar a tradução (há `docs/pedido-autorizacao-cnbb.md` pendente). Catecismo por parágrafo na legenda.
- Dar o veredito. Se a resposta é "depende", dizer de que depende.
- Fala igual à legenda nos números e nas palavras-chave.
- Obras de arte com autor, título e data na tela; origem verificada.
- Revisão da legenda do post antes de publicar (vazamento de prompt).

### 4.2 Dez modelos de gancho em português

Os cinco primeiros têm evidência direta no top 15; os cinco últimos são adaptações ou hipóteses minhas, marcados.

1. **Se [atributo de Deus ou da Igreja], por que [fato que parece contradizer]?**
   "Se Deus é bom, por que existe o purgatório?" (base: #4, #6, #10)
2. **Se [negação de uma doutrina], então [consequência absurda]?**
   "Se a Bíblia não precisa da Igreja, quem decidiu quais livros entram nela?" (base: #7)
3. **Por que [Deus/a Igreja] [ação estranha], se [sabia/podia/proibiu]?**
   "Por que Deus pediu a Abraão o filho, se já tinha prometido uma descendência?" (base: #2, #5)
4. **[Cenário opressor ou perdido] até [personagem improvável] [feito].**
   "Ninguém lia Agostinho até um menino cantar 'toma e lê' num jardim." (base: #1)
5. **O primeiro/único [X] não foi [o que todos pensam].**
   "O primeiro a falar de Big Bang foi um padre." (base: #14)
6. **[Figura santa] [ato escandaloso em uma linha]. Parece [absurdo/errado], mas está [na Bíblia/no Catecismo].**
   "Jesus virou as mesas do Templo e expulsou os vendedores a chicotadas." (base: #11)
7. **Toda vez que você [ação comum], está [escolha oculta].**
   "Toda vez que você adia a confissão, está dizendo a Deus 'mais tarde'." (base: #12; cuidado: Confissão rendeu pouco no controle)
8. **[Pergunta que o fiel faz baixinho em 1ª pessoa].**
   "Eu rezo o terço, mas não sei por que repito tanto a mesma oração." (base: #3)
9. **[Santo] rezava assim: "[frase humana e inesperada]".** (hipótese: personagem + humor; sem equivalente direto no top 15)
   "Santo Agostinho rezava assim: Senhor, dá-me castidade, mas não agora."
10. **Se você nunca [fez X], não comece por [Y famoso].** (hipótese, tomada da proposta do Mapa: conselho contraintuitivo para iniciante)
   "Se você nunca leu um livro católico, não comece pela Suma Teológica."

---

## 5. Temas para o Mapa da Fé

Critérios: (a) pergunta que o público já tem, com tensão e figura concreta; (b) fecho com veredito e aplicação; (c) sem política partidária; (d) ponte natural para um livro da trilha, para a Biblioteca ou para uma área do app; (e) não copiar os temas já cobertos pelo @theologales nos 25 reels que conheço (Lúcifer, quem criou Deus, imagens, Mãe de Deus, Imaculada, 24 igrejas, anjos e demônios, comunismo, figueira, pecado mortal, Halloween, mal, Aparecida, Fátima/Portugal, Confissão). **Não cobri os 38 reels intermediários; conferir antes de gravar.**

Regras de citação neste capítulo: só cito número de Catecismo ou passagem de que estou seguro; marquei **conferir** o resto. Todas as obras citadas como ponte devem ter o status checado no app (os estados abaixo vêm de `docs/specs/biblioteca/spec-leitor.md`, de setembro, não do banco).

Resumo da recomendação (você escolhe 5): **T1, T2, T4, T5 e T8**. Mistura: dois motores de debate (T1, T2), um de data (T8, Finados), um de aprovação narrativa (T4) e um de "comece por aqui" (T5). Reservas: T3, T6 e T7.

---

### T1. "Quem decidiu quais livros entram na Bíblia?"

- **Gancho (literal, ~3 s):** "Quem decidiu quais livros entram na Bíblia?" Na tela: "73 ou 66?" como binário.
- **Tese:** A Bíblia não caiu do céu em lista pronta: a Igreja discerniu o cânon, e foi isso que deu ao mundo o livro que todos citam.
- **Esboço:**
  1. Gancho + binário "73 / 66".
  2. Resposta-isca: "Não foi Lutero, nem um papa sozinho. Foi um processo de séculos."
  3. Premissa: Jesus não deixou livro escrito; circulavam vários evangelhos e cartas; era preciso saber quais eram dos apóstolos.
  4. Virada: "Em 367, Santo Atanásio lista os mesmos 27 livros do Novo Testamento que você tem hoje."
  5. Antigo Testamento: os cristãos liam a Septuaginta; sínodos de Hipona (393) e Cartago (397) listam os 46 livros; Trento confirma em 1546 (conferir a confirmação de Inocêncio I em 405).
  6. Desarme honesto: "Lutero separou sete livros em apêndice; as igrejas da Reforma ficaram com o cânon hebraico. O debate é real. Mas a lista de 27 vocês aceitam porque a Igreja a reconheceu."
  7. Tese-slogan: "A Bíblia nasceu na Igreja. A Igreja não a criou. Reconheceu-a."
- **Fonte:** Catecismo 120 (a Igreja discerniu o cânon pela Tradição apostólica; 46 + 27 livros). Carta Festal de Santo Atanásio (367). Concílio de Trento, sessão IV (1546). Dei Verbum 8 a 10 (conferir). Lutero e o apêndice: conferir ano (1534) e redação.
- **Padrão do theologales:** condicional-objeção com binário visual (#13), desarme "o que isso não significa" (#7), três provas (#4).
- **Previsão de comentários:** muito debate católico x evangélico ("sola scriptura", "Apocalipse 22,18", "Jâmnia"), pedido de fonte, "faça um vídeo sobre a Septuaginta". Expectativa: comentários/view acima da mediana (como #4 e #7); aprovação média. Risco: tom triunfalista; manter "o debate é real".
- **Ponte para o Mapa:** área Bíblia do app; Catecismo (link oficial na Biblioteca) no parágrafo 120; na trilha, "Catolicismo e Protestantismo" (Pe. Leonel Franca, m. 1948; estado: publicado em 06/09, conferir) como leitura de aprofundamento. Frase de ponte: "Quer ver os dois lados com calma? Comece por Franca. O mapa traz o capítulo certo."

### T2. "Jesus é o único mediador. Por que passar por Maria?"

- **Gancho (literal, ~4 s):** "Jesus é o único mediador. Então por que passar por Maria?" Na tela: 1 Timóteo 2,5 em dourado.
- **Tese:** Maria não é um atalho que ignora Cristo; é o caminho pelo qual Cristo quis vir e que ele deixa aberto para quem quer ir a ele.
- **Esboço:**
  1. Gancho com o versículo na tela.
  2. Concessão: "A objeção tem razão em uma coisa: só Cristo é mediador."
  3. Virada: o mesmo São Paulo, no mesmo capítulo, manda fazer orações por todos (1 Tm 2,1). Pedir orações a alguém não rouba o lugar de Cristo; é participar da mediação dele.
  4. Cana (João 2): Maria não faz o milagre; diz "Fazei o que ele vos disser".
  5. Montfort: Deus veio ao mundo por Maria uma vez; o caminho de volta é o mesmo. Comentário-semente: "pra que querem pegar atalho?" (#4) vira a objeção exata do vídeo.
  6. Desarme: "Maria não substitui Jesus. Aponta para ele."
  7. Fecho: "Quem a consagra não vai a Maria em vez de ir a Jesus. Vai a Jesus pelas mãos dela." Card: consagração em 33 dias.
- **Fonte:** Catecismo 970 (a função materna de Maria "de modo algum obscurece nem diminui" a única mediação de Cristo; cita Lumen Gentium 60). 1 Tm 2,1 e 2,5; João 2,5. São Luís de Montfort, *Tratado da Verdadeira Devoção* (citar com número de parágrafo: **conferir**). Lumen Gentium cap. VIII, nn. 60 a 62 (conferir 62).
- **Padrão do theologales:** condicional-objeção (#4, #7), pergunta do comentário vira vídeo (#2), fecho com slogan (#7).
- **Previsão de comentários:** briga católico x evangélico forte (65 respostas no #4 são o teto de referência), devoção ("Totus tuus"), pedido de fonte. Aprovação alta no meio católico (Maria rendeu 10,5% e 12,4%).
- **Ponte para o Mapa:** **Consagração a Nossa Senhora** (prevista para 1/1 ou 2/2); *Tratado da Verdadeira Devoção* (Biblioteca, ed. Vozes 1943, tradução anônima, art. 44; estado: pronto, conferir publicação); Terço no app. Esta é a ponte mais forte de produto da lista.

### T3. "Jesus proibiu repetir orações. Então por que o terço repete a Ave-Maria?"

- **Gancho (literal, ~4 s):** "Jesus proibiu repetir orações, então por que o terço repete a Ave-Maria?"
- **Tese:** Jesus condenou o falar sem coração, não a repetição; ele mesmo repetiu a oração no Getsêmani.
- **Esboço:**
  1. Gancho com Mateus 6,7 na tela.
  2. Ler o versículo inteiro: o alvo é o pagão que acha que será ouvido por falar muito.
  3. Virada: Mateus 26,44, no Getsêmani, "orou pela terceira vez, repetindo as mesmas palavras".
  4. Mais três exemplos: Salmo 136 (o refrão repete 26 vezes), Apocalipse 4,8 ("Santo, santo, santo", sem cessar), Lucas 18,1.
  5. O que é o terço: as palavras da Ave-Maria são do Evangelho (Lucas 1,28 e 1,42); a repetição é o fundo, a meditação dos mistérios é a figura.
  6. Desarme: "Não é contador mágico. Quem reza sem atenção cai exatamente na crítica de Mateus 6,7."
  7. Fecho: "Repetir é como dizer 'eu te amo' todo dia: só é vão quando você não quer dizer."
- **Fonte:** Mt 6,7; Mt 26,44; Sl 136; Ap 4,8; Lc 1,28 e 1,42. Catecismo 2676 a 2678 sobre a Ave-Maria e o Rosário (**conferir** o 2678). João Paulo II, *Rosarium Virginis Mariae*, 2002 (cita "compêndio do Evangelho"; **conferir** número).
- **Padrão:** condicional-objeção que cita o texto do mandamento (#4), três provas, desarme.
- **Previsão de comentários:** versículo de volta (Mt 6,7 é comentário garantido), "terço é ocultismo/idolatria" (já houve no #11), devoção, pedidos de "como rezar o terço".
- **Ponte:** **Terço no app** (inclusive em latim); card final: "Reze o terço do dia no Mapa."

### T4. "Santo Agostinho rezava assim: dá-me castidade, mas não agora"

- **Gancho (literal, ~4 s):** "Santo Agostinho rezava assim: Senhor, dá-me castidade, mas não agora."
- **Tese:** o maior teólogo do Ocidente começou como você: pedindo a Deus que esperasse, com medo de ser ouvido depressa demais.
- **Esboço:**
  1. Gancho com o rosto de Agostinho (retrato de domínio público; há um em `src/lib/retratos-autores.ts`, conferir).
  2. Quem é: bispo de Hipona, Doutor da Igreja. Mas aos vinte e poucos anos: retórico ambicioso, maniqueu, vivendo com uma mulher, pai de Adeodato (conferir tempo).
  3. A oração: ele confessa que pedia pureza e pedia que Deus esperasse: "Eu temia que Deus me ouvisse depressa demais" (conferir tradução).
  4. Virada: o jardim em Milão (386), uma voz de criança "toma e lê", a carta aos Romanos 13,13 a 14.
  5. Resultado: batizado por Santo Ambrósio na Vigília Pascal de 387.
  6. Aplicação: "O que você está pedindo a Deus que espere?"
  7. Fecho: o livro que ele escreveu contando tudo isso está na Biblioteca.
- **Fonte:** Santo Agostinho, *Confissões* VIII, 7, 17 (a oração) e VIII, 12, 29 (o jardim); **conferir numeração** da edição em português. Catecismo 1427 a 1429 sobre conversão (conferir).
- **Padrão:** promessa narrativa com personagem (#1); aplicação em 2ª pessoa e devolução ao espectador (#9, #11, #12, que tiveram 12,1% a 13,2% de aprovação).
- **Previsão de comentários:** testemunho pessoal ("eu era assim"), humor, citação de "Tarde te amei", pedido de "faça um da Santa Mônica". Baixo debate, aprovação alta. Alerta: Confissão-tema rendeu pouco (n = 2); aqui a história vem antes da prática.
- **Ponte:** **Confissões** (Biblioteca, trad. anônima de Lisboa 1783, reed. 1905; estado: pronto em setembro, conferir). Frase: "Leia só o livro VIII. Quinze minutos." Depois, área Confissão e exame de consciência.

### T5. "Se você nunca leu um livro católico, não comece pela Suma Teológica"

- **Gancho (literal, ~4 s):** "Se você nunca leu um livro católico, não comece pela Suma Teológica."
- **Tese:** a ordem importa mais que o título: três portas de entrada (coração, história e perguntas) abrem a leitura que a Suma só recompensa depois.
- **Esboço:**
  1. Gancho com o rosto da Suma (obra, séc. XIII).
  2. O erro: começar pelo mais famoso; por isso muita gente larga na terceira página. Sem inventar estatística.
  3. Virada: "Ler é como entrar numa casa: tem porta da frente."
  4. Porta 1, coração: *Imitação de Cristo*, capítulos curtos que cabem em um café.
  5. Porta 2, história: *Confissões*, uma vida real (liga com T4).
  6. Porta 3, perguntas e respostas: Catecismo de São Pio X (ou Catecismo da Suma).
  7. Só depois a *Suma*. Ironia: Tomás a escreveu para iniciantes, mas iniciantes de teologia na universidade em 1270 (**conferir** o prólogo). Fecho: "A ordem certa muda tudo. O Mapa monta a sua em 2 minutos."
- **Fonte:** Prólogo da *Suma Teológica* (Santo Tomás, "para a instrução dos principiantes"; **conferir** a tradução). Catecismo de São Pio X (Papa Pio X, 1905).
- **Padrão:** afirmação contraintuitiva com aplicação em 2ª pessoa (#11, #12); lista em três (#6); desarme "o que isso não significa".
- **Previsão de comentários:** a pergunta de sempre ("qual livro eu leio primeiro?"), discordância (alguém dirá que começou pela Suma), pedido de lista. **Gera o comentário de pedido de fonte, que é o motor de conversão do Mapa**; responda com o link do quiz.
- **Ponte:** é a ponte. Quiz de entrada e trilha personalizada; Biblioteca com *Imitação* (ed. Paris/Rio 1848, anônima, pronto), *Confissões*, Catecismo de São Pio X (publicado em tradução própria, conferir texto de crédito). Hipótese minha: funciona como série de 3 partes, uma por porta.

### T6. "Santa Mônica rezou anos por um filho que só se afastava. E Deus respondeu de outro jeito"

- **Gancho (literal, ~5 s):** "Santa Mônica rezou durante anos por um filho que só se afastava mais."
- **Tese:** Deus responde ao desejo profundo, não necessariamente à cláusula do pedido.
- **Esboço:**
  1. Gancho.
  2. Mônica em Tagaste: marido pagão, filho brilhante e perdido no maniqueísmo.
  3. Um bispo lhe diz que o filho de tantas lágrimas não se perderá (Confissões III, 12, 21; conferir redação).
  4. Virada trágica: ela reza para que ele não vá a Roma; ele embarca de noite (Confissões V, 8, 15).
  5. A frase de Agostinho: Deus "não fez o que ela pedia, para fazer em mim o que ela sempre pedia" (conferir tradução).
  6. Milão, Ambrósio, conversão (386), batismo (387); Mônica morre em Óstia pouco depois.
  7. Aplicação: "Se você reza há tempos por alguém e nada muda, continue. Talvez a resposta não tenha o formato que você pediu."
- **Fonte:** *Confissões* III, 12, 21; V, 8, 15; IX (Óstia). Catecismo 2734 a 2737 sobre as dificuldades da oração (**conferir** a numeração fina).
- **Padrão:** aplicação pessoal e fecho que consola (#11, #12, #15: 12,4% a 13,2%).
- **Previsão de comentários:** pedidos de oração e testemunho, como "Gente, rezem para que eu me confesse na sexta" (#12), muita devoção, quase nenhum debate. Aprovação alta, comentários/view baixo. Oportunidade: comentário fixado do Mapa "deixe aqui o nome de quem você reza".
- **Ponte:** *Confissões* (livros III, V e IX); Terço; Novenas.

### T7. "O primeiro a propor o Big Bang foi um padre católico"

- **Gancho (literal, ~4 s):** "O primeiro a propor o Big Bang foi um padre católico."
- **Tese:** a ideia de que fé e ciência brigam é mais nova que a Igreja, e o padre que propôs o começo do universo recusou-se a transformá-lo em prova de Deus.
- **Esboço:**
  1. Gancho com um céu estrelado (sem fotografia de direitos duvidosos).
  2. Georges Lemaître, padre belga e físico: em 1927 propõe um universo em expansão; em 1931, o "átomo primitivo" (conferir datas).
  3. O nome "Big Bang" é do rival Fred Hoyle, em rádio, 1949, quase como ironia (conferir).
  4. Virada: em 1951, Pio XII disse na Pontifícia Academia de Ciências que a ciência confirmava a Criação; Lemaître não gostou da mistura (conferir) e a Igreja recuou.
  5. Tomás de Aquino já tinha escrito que o começo do mundo é questão de fé, não de demonstração (Suma I, q. 46, a. 2; conferir).
  6. Desarme: "A física não prova Deus. A fé não substitui a física."
  7. Fecho: "Fé e razão são duas asas." (João Paulo II, abertura de *Fides et Ratio*).
- **Fonte:** Catecismo 159 (nunca pode haver divergência verdadeira entre fé e razão), 283 a 284. João Paulo II, *Fides et Ratio* (1998), abertura. Suma I, q. 46, a. 2 (conferir).
- **Padrão:** história com herói (#1) e afirmação contraintuitiva (#14, #12); tema de alcance amplo, atinge não católico.
- **Previsão de comentários:** "e Galileu?" (muita discussão, prepare vídeo-resposta), ateus, "Hawking disse...", pedido de fonte. Aprovação média, comentários médios a altos (como #14).
- **Ponte:** *Fides et Ratio* por link oficial (vatican.va, nunca copiado) na Biblioteca, *Suma Teológica* (Lírio Católico, publicada). **Não é "comece por aqui"**: para o leitor curioso, não o recém-chegado.
- **Cuidado:** é o tema com mais risco de erro factual. Enviar o roteiro a quem entenda de história da cosmologia antes de gravar.

### T8. "Se Cristo já pagou tudo na cruz, por que existe o purgatório?"

- **Gancho (literal, ~4 s):** "Se Cristo já pagou tudo na cruz, por que existe o purgatório?"
- **Tese:** o purgatório não é uma segunda cobrança, é a purificação de quem foi salvo e ainda não está pronto para ver a Deus.
- **Esboço:**
  1. Gancho + "Tudo está consumado" (João 19,30) na tela.
  2. A objeção em versão forte: se a dívida foi paga, não resta nada a purificar.
  3. Virada: culpa é uma coisa, purificação é outra. Hebreus 12,14 ("sem a santidade ninguém verá o Senhor") e Apocalipse 21,27 ("nada de impuro entrará").
  4. 1 Coríntios 3,12 a 15: o fogo que prova a obra de cada um, e o que é salvo "como através do fogo".
  5. 2 Macabeus 12,43 a 46: rezar pelos mortos. Ligação com T1: esse livro está entre os sete que a Reforma separou.
  6. Desarme: "Não é um lugar com calendário, não é segunda chance, não diminui a cruz: é o efeito da cruz terminando o trabalho."
  7. Fecho (Finados): "Rezar por quem partiu é o amor que continua." Santa Mônica pede a Agostinho: "lembrai-vos de mim diante do altar do Senhor" (Confissões IX, 11, 27; conferir).
- **Fonte:** Catecismo 1030 a 1032. Hb 12,14; Ap 21,27; 1 Cor 3,12 a 15; 2 Mc 12,43 a 46. Concílio de Florença (1439) e Concílio de Trento, sessão XXV (1563): **conferir** documentos e trechos.
- **Padrão:** condicional-objeção "Se..., por que...?" (#4, #6), três provas, desarme, tese final.
- **Previsão de comentários:** debate católico x evangélico forte (muita citação de Hebreus 9,27 e 1 João 1,7), devoção pelos mortos, pedidos de oração por parentes, "faça um vídeo sobre as indulgências" (alerta: assunto delicado).
- **Ponte:** novenas pelos defuntos e oração pelos mortos no app (conferir se existem); *Manual da Missa e da Confissão* (Roquette, ed. 1837, domínio público, estado: pronto); Confissões IX. **Janela:** Finados (2/11). Se não der para 2/11, perde a data.

---

## 6. Recomendações de produção para os 10 primeiros vídeos

### 6.1 Cadência e metas realistas

- O @theologales publicou 68 reels em 31 dias (≈2,2 por dia). **15 de 68 (22%) passaram de 140 mil views (3,5x a mediana); 53 de 68 (78%) ficaram abaixo.** Se o Mapa replicar a fórmula, o esperado é que a maioria seja comum e um ou dois sobressaiam. Não julgue a fórmula pelos 3 primeiros.
- **Conta nova:** nos primeiros 15 dias do @theologales só dois reels passaram de 180 mil (#10 em 10/10 e #8 em 15/10); os cinco acima de 900 mil vieram na quarta semana. A hipótese razoável é composição (seguidores, confiança do algoritmo), mas eu não tenho os seguidores por data. **Planeje 10 vídeos como uma bateria de aprendizado, não como lançamento.**
- Cadência sugerida: **1 por dia nos primeiros 10 dias**, em horário fixo. O material não traz horário de publicação (`taken_at` vazio), então não sei qual hora funciona.
- Depois do #10, olhe: views 48 h, 3 s de retenção, tempo médio assistido, % até o fim, compartilhamentos, salvamentos, visitas ao perfil, cliques no link da bio. **Registre tudo; a análise acima só se completa com esses números.**

### 6.2 Sequência e duração

Mistura de durações para criar o dado que falta (no top 15 não existe vídeo abaixo de 88 s):

| Dia | Tema | Tipo de gancho | Duração-alvo |
|---|---|---|---|
| 1 (2/11, Finados) | T8 Purgatório | Condicional-objeção | 90 s |
| 2 | T4 Agostinho | Promessa narrativa com personagem | 75 s |
| 3 | T5 Por onde começar (parte 1) | Contraintuitivo / aplicação | 60 s |
| 4 | T1 Cânon | Condicional + binário visual | 110 s |
| 5 | T6 Santa Mônica | Narrativa + aplicação | 90 s |
| 6 | T2 Maria e a mediação | Condicional-objeção | 100 s |
| 7 | T3 Terço | Condicional-objeção com texto | 90 s |
| 8 | T5 parte 2 ("as 3 portas, em ordem") | Lista curta | 60 s |
| 9 | T7 Big Bang | Contraintuitivo | 120 s |
| 10 | Resposta a comentários: o pedido mais votado dos vídeos 1 a 9 | Pergunta do público | 75 s |

Alterne tipos de gancho de propósito para ter comparação. Pelo menos dois vídeos com menos de 80 s. Se um vídeo curto render tanto quanto um longo, ficará claro que a duração longa do @theologales não é requisito.

### 6.3 Visual coerente com a marca

Antes de desenhar, ler `.agents/skills/marca-mapa-da-fe/` e `docs/design/brandbook.html` (regra do projeto).

- **Base:** fundo carvão; dourado `#c9a227` como cor de ênfase; carmim só para o negativo (o equivalente do vermelho do @theologales). Manuscrito iluminado: capitulares, bordas, vinhetas.
- **Diferenciação:** o @theologales usa pergaminho creme e vinho. O Mapa fica no escuro (carvão + ouro), com a **estrela-guia como dispositivo recorrente**: acende quando um loop abre, brilha quando fecha. É a ponte visual com o nome "Mapa", e é hipótese minha que ajude a segurar atenção.
- **Texto na tela:** 3 estágios no gancho (0,2 / 1,5 / 3 s); palavra-chave em dourado; crédito pequeno da obra; rótulos em caixa-alta. Sem legenda corrida, como o referencial.
- **Obras:** arte real de domínio público (Wikimedia Commons, museus), com autor, título e data na tela. Evite imagem gerada por IA: o público do nicho premia a ausência e punirá a presença. `src/lib/retratos-autores.ts` já tem retratos conferidos de Agostinho, Tomás de Aquino, Montfort, Franca e outros.
- **Diagramas:** caixas, setas, linha do tempo, binário "A / B", em ouro sobre carvão.
- **Card final de 3 s:** estrela + "Quer entender isso a fundo? Comece por [livro]. Seu mapa está no link da bio." Sem travessão, em português pessoal ("seu mapa", "pra você").
- **Execução:** a skill `black-motion` cobre fatos com fonte, roteiro, narração, motion e mixagem. A narração por IA é aceitável, mas **a legenda, a revisão doutrinária e a conferência de cada citação ficam com humano**.

### 6.4 Legenda, comentário fixado e CTA

- Legenda: tese em uma linha + "Para aprofundar:" com Catecismo por parágrafo, versículos e, quando houver, Padre da Igreja ou concílio. **Nunca colar o roteiro. Ler a legenda inteira antes de publicar** (vazamento de prompt no controle).
- **Comentário fixado** do Mapa: a pergunta mais provável do vídeo ("qual livro eu leio primeiro?") com a resposta e o link do quiz. É onde o Mapa colhe o motor de "pedido de fonte" sem pôr CTA falado.
- CTA falado: nenhum até o vídeo 5. Depois teste uma única variação (um vídeo com CTA falado "Comente 'mapa' e eu mostro por onde começar") para medir. O @theologales, sem CTA, chegou a 1,4 milhão; mas ele não vende nada.

### 6.5 Regras de segurança editorial (derivadas da seção 3f)

- Zero política partidária. Se um tema ficar perto (comunismo, voto, governo), o Mapa não faz.
- Cada afirmação histórica ou doutrinária com fonte marcada; as marcadas "conferir" acima só vão ao ar depois de conferidas.
- Nada de termo técnico sem definição na fala.
- Domínio público: citar só obra com tradutor comprovadamente em domínio público, ou linkar o texto oficial (regra do projeto). Tradução de Escritura: ver pendência com a CNBB antes de ler versículo literal.
- Revisão por uma segunda pessoa antes de publicar, com checklist de 4.1.
