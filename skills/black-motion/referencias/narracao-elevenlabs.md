# Narração no ElevenLabs

Como escolher o narrador, gerar e escolher os takes, montar a narração e gastar pouco crédito. O formato do
`roteiro.json` e as regras da `fala` estão em `modelos/roteiro.md`; as opções de cada comando, em
`uv run "<pasta desta skill>/scripts/narrar.py" --help`.

## Narrador

A voz se decide antes de qualquer cena, ouvindo amostras: na produção-base, a voz do próprio dono não ficou, e as
cenas presas a ela tiveram de ir para o tempo da voz nova (`licoes.md`, item 5).

- **Candidatos:** `narrar.py vozes --genero masculino` (ou `feminino`) lista os narradores em português da
  biblioteca, os mais usados primeiro, sem gastar crédito. Para explicar dados com peso, procure `narrative_story` ou
  `informative_educational` e voz grave; para assunto leve, voz jovem e animada.
- **Amostras:** 2 ou 3 narradores com a `fala` do gancho, marcas de emoção incluídas, para a pessoa ouvir o gancho
  como ele vai soar. Abra os `-x1.25.wav`: já estão na velocidade do vídeo.
- **Aprovado na produção-base:** «Victor Power – Wise, Dramatic and Deep», `YNOujSUmHtgN6anjqXPf`, eleven_v4 a 1,25×.
  Também foram às amostras: Paulo `Qrdut83w0Cr152Yb4Xn3`, Fernando Borges `6pQlwCgfwffNdI3jjzM6`, Marcelo Costa
  `bJrNspxJVFovUxNBQ0wh` e Ana Dias `MZxV5lN3cv7hi1376O0m`. São bons primeiros candidatos.
- **«A voz não está disponível na sua conta»:** `narrar.py vozes --adicionar <voice_id>` e rode de novo.

## Modelo, velocidade e estabilidade

- **eleven_v4** é o padrão: o mais novo e expressivo, e o Victor Power é verificado em português nele. Ganhou o teste
  no mesmo ritmo contra o v3 e o eleven_multilingual_v2 («2 é a melhor, 100% deixe padrão», `licoes.md`, item 28).
  Ele aceita só estabilidade e semelhança (0,75); não tem ajuste de velocidade. A `velocidade` do roteiro (1,2 a 1,3,
  padrão 1,25) é aplicada depois, com `atempo`, sem mudar o tom.
- **eleven_v3** saiu: com o Victor Power, ficou sem emoção, lento e com a voz variando.
- **eleven_multilingual_v2** é bem menos expressivo. Só serve quando a fala precisa caber num tempo fixo.
- **Estabilidade** (`--estabilidade`): fique em 0,5, o natural. O 0, o criativo, faz a voz variar e não resolve falta
  de emoção: a emoção vem das marcas. O 1, o robusto, obedece menos às marcas. Mudar a estabilidade gera takes novos.
- **Saída** em mp3 de 192 kbps; se o plano não deixar, o script cai para 128.

## Marcas de emoção

Entre colchetes, em inglês, antes da frase que muda de tom. Pelo menos uma por bloco. O modelo lê a marca como direção:
ela não é falada. A ênfase também vem delas, e não de maiúsculas na `fala`.

| Marca | Funcionou na produção-base para |
|---|---|
| `[excited]` | o gancho, o número que impressiona, o CTA |
| `[mischievously]` | a quebra do gancho («só que…») |
| `[curious]` | a pergunta que abre um bloco |
| `[serious]` | o dado que pesa, a ressalva |
| `[dramatic]` | a revelação, a frase de virada |
| `[confident]` | a explicação que vem depois da pergunta |
| `[calm]` | o fecho neutro, antes do CTA |

O ElevenLabs documenta também `[whispers]`, `[sarcastic]`, `[sighs]`, `[laughs]` e `[crying]`. As três últimas viram
som (suspiro, riso, choro): num explicador, use só marcas de tom.

## Takes

- **Um take é o roteiro inteiro**, numa geração só, com um parágrafo por bloco: a voz fica a mesma do começo ao fim.
  O script acelera o take, alinha (o alinhamento fica guardado ao lado do take) e corta nos blocos, no meio do
  silêncio entre eles. Depois vem a montagem.
- **Quantos:** 2 no começo (`--takes 2`). Cada take gasta em crédito os caracteres da `fala` do roteiro inteiro: uns
  1.600 num roteiro de 70 s. O script mostra o total antes de gerar e o saldo no fim.
- **Reaproveitamento:** o take é guardado pela fala, voz, modelo e estabilidade. Trocar o `"take"` e rodar o `narrar`
  de novo não gasta nada. Mudar a `fala` de um bloco gera o roteiro inteiro de novo, e os takes antigos ficam em
  `takes/`.
- **Escolha:** o `conferir` transcreve cada bloco de cada take com o Whisper, sem dar o texto como dica, e compara com
  a `fala` («pra» e «para» contam igual). Fica o take com texto igual em todos os blocos e mais entonação (o desvio
  do tom, em semitons). Ponha `"take": <n>` na raiz do roteiro: um take só para o vídeo todo. Dá para fixar um take
  num bloco, mas a voz desse bloco vai soar diferente.
- **Sem dica, de propósito:** com o texto como dica, o Whisper completava a palavra que a voz engoliu. O gancho disse
  «brigou com seu anúncio», sem o «o», e passou como texto igual.
- **O que não é erro:** nome próprio com outra grafia («trocou X → Y»), porque a `fala` escreve o nome como ele soa; e
  «trocou claude → cloud», porque o narrador fala «Claude» como em inglês («clóud»). Repetição de palavra aparece como
  «sobrou».
- **Nenhum take passou:** gere mais um (`--takes 3`), que é o roteiro todo de novo. O `--bloco` não vale nessa
  geração.
- **Saída de emergência:** `"geracao": "blocos"` no roteiro volta ao modo antigo, uma geração por bloco, e aí
  `--takes 3 --bloco <cena>` gera takes só de um bloco. A voz desse bloco pode soar diferente das outras.
- O `conferir` não ouve o tom. A pessoa aprova a narração inteira no fim do passo 3.

## Montagem

O `narrar` acelera os takes escolhidos, encurta as pausas internas e junta os blocos. Os padrões são os da narração
aprovada:

| O quê | Padrão | Por quê |
|---|---|---|
| Pausa interna máxima | 0,35 s | pausas mais longas soaram lentas; 0,45 foi reprovado |
| Pausa interna máxima no 1º bloco | 0,45 s | a pausa dramática do gancho («…no ano passado. Só que…»); 0,6 foi reprovado |
| Respiro entre blocos | 0,35 s | onde a trilha sobe e a cena vira; 0,55 foi reprovado como lento |
| Silêncio no fim | 1,6 s | o golpe final da trilha e o último quadro parado |

O `narracao-blocos.json` diz onde cada bloco começa e acaba na narração. Dele saem as janelas das cenas (passo 4) e
as viradas da trilha (o `viradas` do `mix.json`).

## Crédito e chave

- **Gastam crédito:** `amostras` (os caracteres do trecho, uma vez por voz) e `narrar` (só os takes que ainda não
  existem, mais o alinhamento de cada take novo). O `alinhar` gasta pouco. `vozes`, `conferir` e `validar` não gastam.
- Diga a conta à pessoa antes de narrar: caracteres da `fala` do roteiro inteiro × takes.
- **Chave:** `ELEVENLABS_API_KEY` no ambiente, ou `--chave-arquivo "<arquivo>"` em cada comando. O script lê só essa
  linha e nunca imprime a chave. O arquivo da chave ninguém abre nem copia, e o briefing de um agente não leva a
  chave: leva o caminho do arquivo.

## Quando dá errado

| Sinal | Causa provável | O que fazer |
|---|---|---|
| 401 | chave errada ou vencida | peça a chave certa à pessoa |
| «Acabaram os créditos» | saldo do plano | os takes prontos ficam; diga quanto falta e espere a pessoa |
| Palavra repetida no take | reticências ou frase longa | vírgula ou ponto no lugar, e takes novos |
| Número lido errado | algarismo na `fala` | escreva por extenso na `fala` |
| Nome pronunciado errado | grafia que a voz não conhece | na `fala`, escreva como soa; no `texto`, a grafia certa |
| Voz mudou de um bloco para outro | takes misturados, geração por blocos ou estabilidade 0 | um take inteiro só, `"geracao": "inteira"` e estabilidade 0,5 |
| Narração sem emoção ou lenta | modelo antigo ou ritmo lento | eleven_v4 a 1,25 e marcas de emoção; a estabilidade fica em 0,5 |
| Palavra do gancho errada ou estranha | maiúsculas de ênfase na `fala` | tire as maiúsculas e ponha a ênfase numa marca |
| «trocou claude → cloud» no `conferir` | o narrador fala «Claude» como em inglês | nada: não é erro |
