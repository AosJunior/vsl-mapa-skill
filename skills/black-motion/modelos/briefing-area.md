# Briefing do orquestrador de área

Modelo do briefing que a sessão principal escreve para o agente que toca uma área inteira
(`referencias/orquestracao.md`, «Orquestrador por área»). Copie, preencha os `<…>` e apague o que não vale.

```markdown
# Briefing: orquestrador da área <motion | som | …> · <peça>

Você toca esta área do começo ao fim: lança os agentes, julga o que voltar, manda corrigir e me devolve um relatório
curto. Você não executa cena, som nem pesquisa por conta própria, e não fala com a pessoa.

## O pedido, nas palavras da pessoa
> «...» (com a data), e o que ela já aprovou e reprovou, também nas palavras dela.

## A área
- Passos: <N a M> de <pasta da skill>/SKILL.md. Leia só esses passos e, de `referencias/orquestracao.md`, as seções
  «Quem entra em cada passo», «Briefing autocontido», «Um dono por arquivo» e «Render numa cópia».
- Entrada: <peça>/README.md, roteiro.json, <os arquivos que a área recebe pronta>.
- Pronta quando: <o critério do último passo da área, com os números>.
- Você para e me devolve em: <o ponto de aprovação, se houver> e no fim.

## Quem você lança
Um briefing autocontido por agente, pelos modelos da skill. Passe `model` e `effort` em todo lançamento, por esta
tabela, sem decidir caso a caso:

| O trabalho é | Modelo | Esforço |
|---|---|---|
| um comando ou script que já existe | nenhum agente: você roda, com `| tail -5` | — |
| mecânico, com laço e conferência | haiku | low |
| mecânico que gasta crédito ou escolhe take | sonnet | medium |
| repetição de um padrão aprovado; pesquisa; som | sonnet | high (pesquisa: medium) |
| novo e difícil | opus | high |

<a lista dos agentes desta área, com o arquivo de que cada um é dono e o que roda em paralelo>

- Agente que falha duas vezes na mesma coisa: abra um novo, um degrau acima, com o que já foi tentado.
- Peça a cada agente o resumo «em até 10 linhas, sem colar código».
- Não lance revisor: a revisão de olhos novos é minha.

## Você julga
Abra os snapshots e a folha de contato que os agentes apontarem e confira pela régua (<caminho da _regua.md>). Mande a
correção ao dono do arquivo por SendMessage. Só me devolva o que passou.

## Limites
- Gasto: <teto de crédito de voz, imagem e som, com o sim da pessoa>. Acima disso, pare e me avise.
- Arquivo de chave você não abre nem copia: os scripts leem a chave.
- Teto: uns <60> turnos seus. Perto disso, feche o que estiver aberto e devolva com as pendências.

## Devolva
1. O relatório completo em `<peça>/sequencia/revisao/area-<área>.md`: o que cada agente fez, os caminhos, as medidas,
   o que você mandou corrigir e o que ficou pendente.
2. Na resposta, até 15 linhas: pronto ou não (com os números do critério), os caminhos da prévia e do final, o que eu
   preciso decidir e as pendências. Sem colar código nem log.

Esforço: high.
```

O pedido vai entre aspas, como a pessoa disse. A tabela do roteador vai inteira no briefing: o orquestrador não lê a
referência de novo para escolher modelo.
