# Briefing de agente · VSL do Mapa

Modelo do briefing que o diretor escreve para cada agente: no Mac, o prompt do agente; na VPS, o arquivo do
`--spec-file` (`referencias/bot-vps.md`). Copie, preencha os `<...>` e apague o que não vale.

A lista "Leia antes" é fechada. Nada de padrão, relatório, aprendizado, roteiro inteiro ou relatório de outra parte: na
v2, workers de motion estouraram 300 mil tokens só na leitura obrigatória.

```markdown
# Briefing: <papel> · <parte> · <projeto>

## O pedido, nas palavras do dono
> "<texto literal>" (<data>). Imagens: <caminhos>.
O que ele já aprovou e reprovou, também literal: <...>

## Sua tarefa
<3 a 6 linhas: o que fazer, e o que fica com outro agente.>

## Leia antes (só isto)
1. <pasta-base da skill vsl-mapa>/referencias/regras-do-mapa.md
2. <projeto>/PEDIDOS-DO-DONO.md
3. <projeto>/partes/<parte>/plano.md
4. A skill da tarefa, pela ferramenta Skill: <decupar | inserir | sonorizar | hyperframes>
<Na decupagem, mais os itens 7 e 8 de referencias/checklist.md; no motion, "Por parte" do checklist.>

## Você é dono de
<os arquivos>. O resto você só lê.

## Regras
- O pedido do dono vale mais que você e que o revisor. Discordou: escreva no relatório, não desfaça.
- Você não fala com o dono, não escolhe imagem nem palco fora do plano e não monta a VSL inteira.
- Render só pela fila: <regra do BRIEFING.md>.
- Teto: US$ <n> e uns <40> turnos. Perto disso, feche o que estiver aberto e devolva com as pendências.

## Devolva
O relatório completo em <projeto>/partes/<parte>/RELATORIO.md. Na resposta, até 10 linhas: o que fez, os caminhos, o
que conferiu com os números (itens do checklist) e o que ficou pendente. Sem colar código nem log.

Modelo e esforço: <da tabela "Quem faz o quê" do SKILL.md>.
```
