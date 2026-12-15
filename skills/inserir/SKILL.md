---
name: inserir
description: Inserções e legenda gravadas no vídeo de Reels, depois da /decupar. Lê a fala, propõe onde entra cada cartão (lista, número grande, comparação, passo a passo, print real da marca citada), desenha os cartões e a legenda de 2 a 4 palavras no estilo da pessoa e entrega o vídeo pronto. Com pedido de animação suave no estilo Apple ou de vídeo 100% motion só com a voz, faz o motion em HyperFrames + GSAP (palco com o rosto em janela ou só a voz, molas, mockups reais). Use quando a pessoa mandar /inserir ou pedir inserções, cartões, grafismos ou legenda na imagem de um vídeo já decupado.
---

# /inserir

A pessoa traz a pasta `decupagem/` que a `/decupar` gerou (vídeo cortado, `legenda.srt`, transcrição).
Você lê a fala, propõe onde entra cada inserção, confirma uma vez e entrega o vídeo com os cartões e a
legenda gravados na imagem. Quem usa é leigo, no Claude Desktop, no Mac ou no Windows. Tudo em português.
Se ela trouxer só o vídeo bruto, diga que primeiro vem a `/decupar` (corta e gera a legenda) e pare.

O vídeo cortado só é lido: todo arquivo novo nasce em `<pasta do vídeo>/insercoes/` (a pasta irmã da
`decupagem/`). Os scripts ficam em `<pasta desta skill>/scripts/` e o desenho dos cartões em
`<pasta desta skill>/modelos/cartao.html`.

## Conversa

Frases curtas, sem termo técnico: "cartão", "número grande", "print do site", "legenda na imagem".
Nunca peça para a pessoa abrir terminal, editar JSON ou rodar comando: isso é trabalho seu. Antes de cada
etapa que demora, diga quanto tempo leva:

| Etapa | Mac com chip M | Windows ou Mac Intel |
|---|---|---|
| Primeira vez: baixa o navegador que desenha os cartões (uns 200 MB, só uma vez por computador) | 1 a 3 min | 2 a 5 min |
| Cartões para conferir | uns 10 s | 20 a 40 s |
| Vídeo final | uns 20 s por minuto de vídeo | 1 a 2 min por minuto |

A única pergunta do fluxo é a confirmação do mapa (passo 3). O resto você executa.

## Pedido completo (decupar, inserir e sonorizar de uma vez)

Quando a pessoa pede o vídeo inteiro de uma vez ("decupa, insere e sonoriza", "edita tudo", "só quero ver o final"),
as três skills rodam em sequência, mas **antes de abrir qualquer agente** faça um grilling curto, uma pergunta por
vez, até fechar:

1. **Mensagem e mood**: o que a pessoa quer que o público sinta e leve. Isso guia a trilha, o gancho e os cortes.
2. **Gancho**: a ideia da tela de abertura em uma frase.
3. **Trilha**: Reels ou áudio de referência, se ela tiver. Sem referência, você resolve sozinho (veja a `/sonorizar`).
4. **Fala intocável**: frases que não podem sair, mesmo para acelerar.
5. **Orçamento**: diga o plano (quantos agentes, quantas rodadas, quais cenas em motion) e espere o sim.

Depois do grilling, na ordem e sem voltar:

- **Fatos fechados antes das cenas**: todo número e nome que vai para a tela entra no `fatos-verificados.md`
  antes do primeiro agente desenhar.
- **Estado em disco**: mantenha `estado.md` na pasta da peça (etapa, arquivos vigentes, decisões, o que falta).
  Com a sessão perto de 250 mil tokens, atualize e retome dele, sem redescobrir o estado por comandos.
- **Uma renderização final só**: o 1080 roda depois que a pessoa aprova a prévia leve **com som**. Correção pequena
  depois disso renderiza só o trecho e emenda.
- **Mixagem em lote**: junte todas as mudanças de som, mixe uma vez e confira.
- Use sempre os scripts e modelos das skills; não copie o motor ou o `mixar.py` de outra peça.

## Pasta de edição

Antes de tudo, procure `marca/estilo.md` na pasta do vídeo e subindo até 3 pastas acima dela. Se achar,
ele manda: siga o estilo de lá (fontes, cor, padrão de gancho e de inserções) e use as fontes de
`marca/fontes/` no bloco `estilo` do `insercoes.json`. Diga em uma linha que achou e que vai seguir.
Sem `marca/estilo.md`, siga o passo 1 como está.

## 0. Conferir o ambiente

`ffmpeg -version` e `uv --version`. Se faltar um, diga em uma linha o que falta e ofereça instalar;
instale só depois do sim (Mac: `brew install ffmpeg uv`; Windows: seção [Windows](#windows)).
Pronto quando os dois respondem com a versão.

## 1. Ler a fala e o estilo

- Leia a `legenda.srt` inteira (o tempo dela já é o do vídeo cortado) e a seção "Onde cabe imagem ou
  grafismo" da `decupagem.md`, se existir.
- **Estilo**: se a pasta de edição tem `marca/estilo.md`, o estilo sai dele. Senão, procure na pasta de skills da pessoa (`~/.claude/skills/`; no Windows,
  `%USERPROFILE%\.claude\skills\`) uma receita de estilo feita com a `/minha-edicao` que fale de
  legenda ou letterings. Dela saem fonte, fonte de destaque, tamanho, cor e posição, que vão para o
  bloco `estilo` do `insercoes.json`. Sem receita, fique com o padrão do script (fonte do sistema, que
  tem acentuação completa) e diga isso em uma linha.
- **Fonte** é um arquivo `.otf` ou `.ttf` no computador. Fonte que só existe dentro do CapCut ou do Canva
  não é arquivo: peça o arquivo à pessoa ("arrasta aqui o arquivo da fonte") ou fique com a do sistema.
  No Mac, as fontes instaladas ficam em `~/Library/Fonts/` ou `/Library/Fonts/`; no Windows, em
  `C:\Windows\Fonts\` ou `%LOCALAPPDATA%\Microsoft\Windows\Fonts\`.
- Olhe 3 ou 4 quadros do vídeo cortado (`ffmpeg -ss <s> -i <vídeo> -frames:v 1 -vf scale=540:-2 q.jpg`)
  para ver onde fica a cabeça. Plano aberto, com a cabeça abaixo de uns 700 px (no quadro de 1920),
  pede **painel** no alto da tela: o rosto e o que ela mostra continuam à vista. Close pede **tela cheia**.

Pronto quando você sabe o tempo de cada frase, o estilo e a posição do rosto.

## 2. Mapa de inserções (você julga)

Uma inserção entra quando a fala pede imagem. A **forma da fala** decide o tipo:

| A fala tem | Tipo | Como aparece |
|---|---|---|
| lista ("três erros", "primeiro... segundo...") | `lista` | os itens entram um a um, cada um no tempo em que é dito |
| número ("100 mil", "R$ 18 milhões") | `numero` | o número grande e uma linha do que ele é |
| comparação (antes e hoje, isto e aquilo) | `comparacao` | dois lados; o segundo entra quando a fala chega nele |
| passo a passo | `etapas` | etapas numeradas que entram uma a uma |
| marca, site ou app citado | `print` | print real da página, tirado com `print.py` |
| conceito com nome ("conformidade social") | `frase` | o nome em letra grande |
| gancho (a pergunta ou a frase que abre o vídeo) | `dividida` | imagem real da internet na metade de cima, com a frase numa faixa branca; a pessoa desce para a metade de baixo |
| conceito ou número, no estilo colagem | `titulo` | a frase em letra serifada no alto da tela, sem caixa, com o rosto à vista |
| marca, objeto ou produto citado | `colagem` com recortes | o produto sem fundo, solto em volta da cabeça, entrando no tempo em que é dito |
| notícia ou site citado | `colagem` com estilo `"noticia"` | o print em papel branco, inclinado, solto sobre o vídeo |
| antes × hoje | `colagem` com duas fotos com rótulo | uma foto de cada lado, cada uma com o seu rótulo ("antes", "hoje"), a segunda entra quando a fala chega nela |

Os tipos `titulo`, `colagem` e `dividida` são o estilo colagem: peças soltas por cima do vídeo, sem
cartão. Use quando o `marca/estilo.md` pedir; sem ele, os cartões de cima continuam valendo.

- **Imagem vem da internet**: a foto do gancho, o recorte do produto e o print da notícia são imagens reais
  (Wikimedia Commons, site da marca, print da notícia). Salve em `brutos/imagens/` e anote a origem de cada
  uma (endereço e licença) em `brutos/fontes.md`. Sem origem anotada, a imagem não entra.

Réguas, todas obrigatórias:

- **Gancho com inserção desde o quadro 0**: rosto falando sozinho no começo não para o scroll. O gancho abre com
  um título grande e chamativo (a promessa ou o conflito da fala), que já se lê no quadro 0 e entra deslizando, e
  com algo que se move: de preferência a tela `dividida`, com a cena da fala em cima e a pessoa embaixo. Emoção
  pessoal no meio do vídeo continua sendo do rosto, sem inserção.
- **Respiro**: uns 2 s de rosto entre uma inserção e a próxima; cada inserção fica de 1,5 a 6 s na tela cheia (painel, até 10 s).
- **Ritmo**: "algo novo a cada 2,5 s" serve para dica rápida; história e depoimento pedem respiro.
- **Só o que foi dito**: todo número, nome e dado do cartão sai da fala ou de fonte que você conferiu.
  Sem dado, sem cartão.
- **Marca é print real**: `uv run "<pasta desta skill>/scripts/print.py" "<site>" "<pasta insercoes>/prints/<marca>.png"`
  (tela de celular; `--computador` para a de computador). Abra o PNG e confira página certa, sem aviso
  de cookies na frente e sem dado pessoal; página em branco ou bloqueio pede outro endereço (loja
  oficial, perfil da marca). Ícone genérico não serve.
- **Imagem ou vídeo gerado** (Higgsfield, GPT Image, Nano Banana): escreva só o prompt em
  `<pasta insercoes>/prompts.md` (modelo abaixo), sem gastar crédito. Quando a pessoa trouxer o arquivo,
  ele entra como tipo `imagem`.
- **Legenda**: escolha as palavras de destaque (uma a cada 5 a 8 s, a palavra que carrega a frase) e
  corrija em `correcoes` o que o Whisper ouviu errado.

Grave o `insercoes.json` (formato abaixo). Pronto quando cada momento de lista, número, comparação,
passo a passo ou marca da fala virou inserção ou tem o motivo de ter ficado de fora.

## 3. Confirmar

Mande no chat uma linha por inserção (tempo, tipo, o que aparece), as palavras de destaque e uma
pergunta só: "Faço assim? Se quiser mudar, é só dizer (por exemplo: 'tira o cartão de 0:42', 'põe o
número de 1:05')."

## 4. Cartões

```
uv run "<pasta desta skill>/scripts/inserir.py" "<pasta decupagem>" --cartoes
```

Grava `cartoes.png` com todos os cartões. Abra e confira: texto certo e com acento, nada cortado,
destaque na palavra certa. Todo "ATENÇÃO" e todo "Aviso" do script pede correção no `insercoes.json`
antes de seguir; "a fonte não tem Ã" quer dizer que essa letra sairia em outra fonte.

Pronto quando o script roda sem "ATENÇÃO" e o `cartoes.png` passa na conferência.

## 5. Vídeo

```
uv run "<pasta desta skill>/scripts/inserir.py" "<pasta decupagem>"
```

Opções: `--video <arquivo>` (padrão: `final.mp4`, senão `previa.mp4` da decupagem), `--saida
<arquivo.mp4>`, `--pasta <pasta de trabalho>`. Rode com tempo-limite de 10 minutos.

Ele grava o vídeo, a `legenda-curta.srt` (a legenda de 2 a 4 palavras, para usar no editor) e a pasta
`quadros/` com um quadro de cada cartão e das legendas com destaque, com acento e a mais longa, todos
juntos em `quadros/folha.jpg`. Abra a folha (e o quadro inteiro do que estiver em dúvida) e confira:

- a legenda se lê e não encosta no rosto nem nos botões do Instagram;
- o acento sai na mesma fonte da palavra (o "Ã" do "NÃO");
- nenhum cartão em painel cobre o rosto.

Pronto quando todos os quadros passam. Entregue assim, uma linha por arquivo:

- `<vídeo>-insercoes.mp4`: o vídeo com os cartões e a legenda na imagem, pronto para postar ou para a
  música.
- `legenda-curta.srt`: a mesma legenda em pedaços de 2 a 4 palavras, para quem quiser estilizar no
  CapCut ou no Premiere.
- `prompts.md` (se houver): os prompts das imagens que valem a pena gerar.
- E uma linha por inserção: tempo, o que aparece e por quê.

## 6. Corrigir

A pessoa diz o que mudar; edite o `insercoes.json` e rode o passo 5 de novo. Só os cartões e legendas
que mudaram são redesenhados.

## insercoes.json

Tempos do vídeo cortado, em `"mm:ss,cc"` ou segundos. Caminhos relativos à pasta `insercoes/`.

```json
{
  "estilo": {
    "fonte": "/caminho/da/fonte-Regular.otf",
    "fonte_destaque": "/caminho/da/fonte-destaque.ttf",
    "tamanho": 64, "cor": "#FFFFFF", "cor_destaque": "#FFFFFF", "escala_destaque": 1.12,
    "sombra": 0.45, "maiusculas": false, "legenda_y": 1400, "legenda_y_alto": 330,
    "cartao_fundo": "#141414", "cartao_tinta": "#F5F2EC", "cartao_destaque": "#E8C27A"
  },
  "destaques": ["milhões", "conteúdo"],
  "correcoes": {"alugas": "aluga-se"},
  "insercoes": [
    {"tipo": "lista", "de": "00:12,40", "ate": "00:16,80", "titulo": "Três *erros*",
     "itens": [{"texto": "Preço sem conta", "t": "00:12,90"}, {"texto": "Vitrine apagada", "t": "00:14,10"}]},
    {"tipo": "numero", "de": 42.9, "ate": 45.0, "numero": "+100 mil", "texto": "produtos vendidos"},
    {"tipo": "comparacao", "de": 80.5, "ate": 86.4, "t_direita": 84.5,
     "esquerda": {"titulo": "A marca diz", "texto": "você desconfia"},
     "direita": {"titulo": "Gente como você", "texto": "você confia"}},
    {"tipo": "etapas", "de": 20, "ate": 25, "titulo": "Como fazer", "itens": ["Grave", "Corte", "Poste"]},
    {"tipo": "print", "de": 35.2, "ate": 38.6, "imagem": "prints/marca.png", "marca": "Marca", "endereco": "marca.com.br"},
    {"tipo": "frase", "de": 75.3, "ate": 77.6, "texto": "Conformidade *social*"},
    {"tipo": "imagem", "de": 90, "ate": 92, "imagem": "geradas/cena.png"},
    {"tipo": "dividida", "de": 0, "ate": 3.1, "imagem": "../brutos/imagens/gancho.jpg",
     "faixa": "Lojinha de rua virou coisa de pobre?", "recorte_y": 280},
    {"tipo": "titulo", "de": 5.9, "ate": 9.2, "texto": "R$ 18 milhões", "tamanho": 150, "y": 90},
    {"tipo": "colagem", "de": 26.9, "ate": 33.1, "pecas": [
      {"imagem": "../brutos/imagens/produto-1.png", "estilo": "recorte", "x": 650, "y": 60, "largura": 380, "rot": 8, "t": 26.95},
      {"imagem": "../brutos/imagens/produto-2.png", "x": 90, "y": 80, "largura": 290, "rot": -8, "t": 29.9}]},
    {"tipo": "colagem", "de": 33.2, "ate": 36.9, "legenda": "alto", "pecas": [
      {"imagem": "prints/noticia.png", "estilo": "noticia", "x": 250, "y": 1130, "largura": 580, "rot": -3}]},
    {"tipo": "colagem", "de": 99.1, "ate": 107.6, "pecas": [
      {"imagem": "../brutos/imagens/rua-cheia.jpg", "estilo": "foto", "x": 30, "y": 80, "largura": 500, "rot": -4, "t": 99.1, "rotulo": "antes"},
      {"imagem": "../brutos/imagens/sofa-celular.jpg", "estilo": "foto", "x": 550, "y": 110, "largura": 500, "rot": 4, "t": 103.75, "rotulo": "hoje"}]}
  ]
}
```

- `estilo`: só o que difere do padrão. `legenda_y` é o pé das letras, em px num quadro de 1080×1920
  (1400 deixa a legenda acima dos botões do Instagram). `sombra` vai de 0 a 1.
- `*palavra*` em qualquer texto de cartão sai na fonte e na cor de destaque.
- `"formato": "painel"` põe o cartão numa caixa no alto da tela, com o vídeo em volta; sem ele, o cartão
  ocupa a tela toda e a legenda continua por cima. Painel só quando o rosto fica abaixo da caixa.
- Item de lista ou etapa sem `"t"` entra sozinho, espalhado na primeira metade da inserção.
- `"nota"` (opcional) guarda a frase da fala que justifica o cartão; o script ignora.
- `titulo`: `texto`, `tamanho` (padrão 92) e `y` (altura do alto da frase, padrão 150). Serve para conceito e
  número grande, sem caixa.
- `colagem`: `pecas`, cada uma com `imagem`, `estilo` (`"recorte"`, o padrão: PNG sem fundo com sombra;
  `"foto"`: canto arredondado; `"noticia"`: print em papel branco), `x`, `y`, `largura`, `rot` (giro em graus),
  `t` (quando entra; sem ele, as peças se espalham na primeira metade) e `rotulo` (opcional). `texto` (opcional)
  põe uma frase no alto. Título e colagem podem passar de 6 s: o rosto continua à vista.
- `dividida`: `imagem` na metade de cima, `faixa` (o texto na faixa branca) e `recorte_y`, a altura do quadro
  de onde sai o recorte de 960 px em volta do rosto que desce para a metade de baixo. A legenda some nesse trecho.
- `"legenda"` em qualquer inserção muda a legenda só naquele trecho: `"alto"` sobe para `legenda_y_alto`
  (padrão 330; use quando a peça fica no meio ou embaixo), `"some"` tira a legenda, um número põe na altura
  que você quiser, em px.
- No `estilo`, `"palavras_max": 2` com `"letras_max": 13` dá legenda de 1 a 2 palavras (o padrão é de 2 a 4).

## prompts.md

```markdown
# Prompts de imagem e vídeo: <nome do vídeo>

## 00:16 · placas de "aluga-se" (fala: «um monte de placa de aluga-se»)
- Ferramenta sugerida: Nano Banana (imagem) ou Higgsfield (vídeo de 3 s)
- Prompt: <cena, enquadramento vertical 9:16, luz, estilo, o que NÃO pode aparecer>
- Entra como: tela cheia, 2 s
```

## Motion em HyperFrames + GSAP (quando a pessoa pede animação)

Os cartões deste fluxo entram em corte seco. Quando a pessoa pede animação "smooth", "profissional",
"estilo Apple", "tudo o que eu falo acontece na tela" ou um vídeo **100 % motion só com a voz**, o vídeo é feito em
**HyperFrames** (HTML renderizado em vídeo, Apache-2.0, roda no Mac e no Windows com Node 22+) e **GSAP**. Vídeo
dark (sem rosto) narrado por IA vai para a `/black-motion`; aqui fica o motion com a voz da própria pessoa. Antes de
escrever a primeira cena, leia `<pasta desta skill>/referencias/gsap-hyperframes.md` (o contrato do render e a régua
de movimento) e a `/motion-apple` (`kit-video/skills/motion-apple/`) (mola, emendas, luz, som). As consultas estão copiadas em `referencias/hyperframes/` e `referencias/gsap/`; esta skill não
depende de outra instalada. O modelo antigo `modelos/motion-apple/` (motor próprio) fica só
como referência de técnica e de cenas; não copie o motor dele.

- **Projeto**: `npx hyperframes init <pasta da peça>/motion` uma vez. Raiz 1080×1920 (`data-width`/`data-height`),
  `data-duration` igual à duração da fala cortada. Uma cena por subcomposição (`data-composition-src`), cada uma com
  sua timeline pausada e ids prefixados com o nome da cena.
- **Dois modos**:
  - **Com rosto**: o vídeo cortado da `/decupar` entra como `<video>` (sem `crossorigin`). Nos trechos de conteúdo ele
    encolhe para uma janela arredondada embaixo e o conteúdo fica em cima; no gancho, tela dividida desde o quadro 0.
    A geometria de cada trecho vira tweens do contêiner do vídeo (`x`, `y`, `scale`, `borderRadius`), nunca do
    `<video>` com `data-start`.
  - **100 % motion (só a voz)**: a voz entra como `<audio id="voz">`; não há janela nem rosto. Cada frase vira uma
    cena com transição causada por algo na tela.
- **Tempo da fala**: o tempo de cada palavra vem de alinhamento forçado da voz com o texto corrigido (a transcrição
  da `/decupar` ou o roteiro), por exemplo o do ElevenLabs (`POST /v1/forced-alignment`, com números e siglas por
  extenso no texto). O `decupagem/.dados/palavras.json` e o `npx hyperframes transcribe` são Whisper, que errou até
  0,6 s. Confira nas pausas da onda (`silencedetect` do ffmpeg): nenhuma palavra começa dentro de uma pausa de
  120 ms ou mais. Cada coisa dita entra na palavra em que é dita. Legenda por palavra, de 2 a 4 palavras por grupo,
  logo acima do vídeo (ou no terço de baixo no modo só voz).
- **Dados reais**: mockup de perfil com a foto, o nome e os posts reais (sem posts políticos); conversa do Claude com o
  pedido de verdade; número só da fala ou do `fatos-verificados.md`. Interface filmada da tela é redesenhada em HTML a
  partir do código e dos quadros, com letra maior para o celular.
- **Antes de desenhar**: procure o efeito no registro (`npx hyperframes catalog --query <efeito> --json`, skill
  `referencias/hyperframes/registry.md`) antes de fazer à mão.
- **Gancho**: movimento e título que já se leem no quadro 0; a ação presa às palavras; o quadro do impacto vira a capa.
  Um gancho só, em max (segunda versão só se a pessoa pedir). Com segunda versão, ela escolhe por uma folha só, sem
  render: cada versão numa cópia da pasta do motion e
  `npx --yes hyperframes@0.9.6 compare "<cópia A>" "<cópia B>" --at <t> --labels "A,B" --out "<pasta>/gancho-ab.png"`
  (pastas inteiras: a composição do gancho sozinha sai em branco).
- **Título atrás da pessoa** (opcional no gancho): recorte só o trecho do gancho, de 2 a 4 s, nunca o vídeo inteiro
  (leva uns 0,5 s por quadro):
  `npx --yes hyperframes@0.9.6 remove-background "<trecho>.mp4" -o "<pasta>/pessoa.webm" --quality best`.
  O vídeo cortado fica embaixo, o título no meio e o `pessoa.webm` por cima. O recorte deixa vazar pedaço de cartaz ou
  móvel na borda: confira um quadro sobre fundo vermelho
  (`ffmpeg -c:v libvpx-vp9 -i pessoa.webm -frames:v 1 -vf "format=rgba,split[a][b];[b]drawbox=c=red:t=fill[f];[f][a]overlay" q.png`)
  e, se vazar, ponha o título onde a sobra não o cobre.
- **Equipe e orçamento**: um agente por cena, em paralelo, com briefing em arquivo e teto de uns 40 turnos. Ele roda
  `npx hyperframes check` e confere 3 quadros-chave (`npx hyperframes snapshot --at ...`), nunca a sequência inteira.
  Depois, **um** revisor de olhos novos lê uma folha de contato do vídeo montado e devolve a lista de correções; não
  há revisor por trecho, crítico extra nem auditoria quadro a quadro.
- **CTA**: o toque no ícone abre o app com mola e a palavra do CTA é digitada na barra de comentário.
- **Ordem**: `check` limpo → prévia leve com som para a pessoa aprovar (`npx hyperframes preview --background` ou
  render em qualidade de rascunho) → `npx hyperframes render` em 1080×1920 uma vez. Correção depois disso renderiza
  só o trecho. O som final sai na `/sonorizar` sobre o vídeo renderizado.
- **Pasta**: trabalhe fora da Mesa e de Documentos quando o disco estiver quase cheio (o iCloud tira os arquivos do
  disco: "Operation timed out").
- **Revisão**: legenda contra balões e cartões, elementos que sobram depois da saída da cena e palavras da fala que
  ficam baixas (essas sobem na `/sonorizar`).

## Windows

Tudo funciona igual; muda a instalação e o jeito de escrever caminhos.

- **Instalar**: `winget install Gyan.FFmpeg astral-sh.uv` no PowerShell (aceite os termos se ele
  perguntar). Depois a pessoa fecha e abre o Claude: o Windows só enxerga programa novo numa janela nova.
- **Primeira vez**: o navegador dos cartões é baixado para `%LOCALAPPDATA%\ms-playwright\`. Se o
  antivírus perguntar, é seguro permitir. Se o download falhar (rede da empresa, proxy), rode de novo.
- **Caminhos no `insercoes.json`**: use barra normal, `"C:/Users/Ana/Fontes/Fonte-Regular.otf"`. Barra
  invertida só dobrada (`"C:\\Users\\..."`), senão o JSON quebra.
- **Comandos**: rode como no Mac, com aspas duplas em volta de todo caminho (nome de pasta com espaço e
  acento é comum no Windows: `"C:/Users/Ana/Vídeos/Reel 1/decupagem"`).
- **Fonte padrão**: sem fonte no estilo, a legenda sai em Segoe UI, que tem acentuação completa.
- **Tempo**: o vídeo final leva 1 a 2 min por minuto de vídeo; avise antes e rode com tempo-limite de
  10 minutos.

## Limites

- O ffmpeg do Homebrew não desenha texto: cada legenda e cada cartão é um PNG desenhado pelo navegador
  e posto por cima do vídeo no tempo dele. Os cartões entram e saem em corte seco, sem animação.
- A fonte da pessoa fica no computador dela; o script só lê o arquivo.
- Print de site depende do site: alguns bloqueiam robô ou abrem em branco. Aí vale a loja oficial ou o
  perfil da marca.

## Esforço

- Cartões simples, legenda e mapa de inserções: **medium**.
- Motion: cada agente de cena roda em **high** (`effort: "high"`).
- Gancho e a revisão final de olhos novos: **max** (`effort: "max"`), só nesses dois.
- Orquestração, montagem, render e mixagem: **medium**.
