# Modelo do pedido completo

Passo 1. Pergunte tudo numa mensagem só, com o que você já sabe preenchido, e grave as respostas em
`<peça>/briefing.md` com o modelo abaixo. O que a pessoa não respondeu fica como `[PERGUNTAR]` até ela responder. Os
fatos vão para `<peça>/fatos-verificados.md`, no formato do fim desta página.

## Perguntas

1. **Tema e público:** qual é o assunto, quem vai assistir e o que essa pessoa já sabe dele?
2. **Fatos:** que números, nomes e datas o vídeo precisa ter? Você tem a fonte? (O que faltar, eu pesquiso.)
3. **Gancho e CTA:** qual frase abre o vídeo? E qual é o convite do fim, com a palavra que o público comenta?
4. **Duração:** quantos segundos, mais ou menos?
5. **Trilha:** tem um Reel, um áudio do Instagram ou uma música de referência? Se não tiver, eu acho duas ou três
   pelo que está em alta e você escolhe ouvindo. O vídeo sai num arquivo só, com a trilha.
6. **Marca d'água:** vai ter? Se sim, qual @ aparece no centro da tela? (No explicador, o padrão é sem.)
7. **Prazo:** quando o vídeo precisa sair? Depende de algum evento?

## briefing.md

```markdown
# Briefing: <título do vídeo>

Pedido de <data>, nas palavras da pessoa:
> «...»

## O vídeo
- **Tema:** <o assunto em uma frase>
- **Público:** <quem assiste e o que já sabe>
- **O que o público leva:** <o que sente e o que entende no fim>
- **Duração:** <segundos> (umas 3 palavras por segundo de fala)
- **Neutralidade:** <os lados do assunto e o que o vídeo nunca sugere> | o assunto não tem lados

## Gancho e CTA
- **Gancho:** «<frase dos 3 primeiros segundos>» · quadro 0: <o título que já se lê e o que se move>
- **CTA:** «<texto da pessoa, intacto>» · palavra do comentário: <PALAVRA>

## Fatos
Todos em `fatos-verificados.md`. O roteiro e a tela usam só o que está lá.

## Trilha
- **Referência:** <Reel, link do áudio ou nome da música> | sem referência: 2 ou 3 opções por dado real, a pessoa escolhe
- **O que a música conta:** <uma frase>
- **Fonte:** biblioteca licenciada (Epidemic) | pasta da pessoa, com a licença. A entrega é só com trilha.

## Marca d'água
<@perfil> | sem

## Prazo
<dia e hora em que o vídeo sai> · <evento, se houver: menos rodadas e um render só>

## Plano (aprovado em <data>)
- **Cenas:** <cena: o que mostra>, uma por bloco do roteiro.
- **Agentes:** <quantos em cada passo>.
- **Créditos do ElevenLabs:** <caracteres da fala do roteiro inteiro × takes, mais as amostras>.

## Decisões
- <data> · <decisão> · <por quê, na frase da pessoa>
```

## fatos-verificados.md

Um fato por linha, agrupados pelo bloco do roteiro em que entram. Fato sem fonte fica fora do vídeo.

```markdown
# Fatos verificados: <título do vídeo>

Consultas de <data> a <data>. O roteiro e a tela usam só o que está aqui.

## 1. <assunto do bloco>

| # | Fato, como entra na fala e na tela | Número exato | Fonte | Consulta |
|---|---|---|---|---|
| 1.1 | <fato> | <1.234.567> | <órgão ou veículo>, <link> | <26/10/2026 14h10> |

- **O que o dado não diz:** <o limite dele, para a fala não sugerir mais do que ele mede>
- **Pode mudar:** <dado parcial, como apuração ou balanço: conferir de novo antes do render>
```
