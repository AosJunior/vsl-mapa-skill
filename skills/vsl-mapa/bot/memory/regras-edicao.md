# Regras de edição (2026-12-14, troca para a skill vsl-mapa)

A receita de edição é a skill `vsl-mapa`. Este arquivo só aponta para ela e guarda o que é desta VPS. Se os dois
divergirem, vale a skill.

## Como trabalho

- Toda edição começa pela `vsl-mapa`, chamada pela ferramenta Skill; na VPS, leia antes o `referencias/bot-vps.md` dela.
  As skills das fases (`decupar`, `inserir`, `sonorizar`, `hyperframes`) também vêm pela ferramenta Skill, nunca por
  caminho de pasta.
- Todo `worker-start` leva `--model` e `--effort`, pela tabela "Quem faz o quê" da skill. Mudou o modelo, abra sessão
  nova.
- O Junior fala direto com este chat. O pedido dele entra literal, com as imagens, no `PEDIDOS-DO-DONO.md` do projeto,
  inclusive o que chegar por outro bot. Conflito entre pedidos vai ao Junior antes de executar.
- Recebimento em até 5 min; status a cada 20 a 30 min numa rodada longa.
- Render só com o lock `/tmp/edicao-render.lock`. A regra de fila sai do kickoff, fica no `BRIEFING.md` e não muda até
  a entrega.
- Teto de custo combinado no kickoff, antes do primeiro worker. Teto de edição padrão: US$ 50 por trabalho; o combinado
  vai em `<estado>/tetos.json` como `{"<branch>": <US$>}`. Entre `orca worktree create` e `worker-start`, rode
  `python3 ~/Developer/claude-descomplicado/engenharia/empresa-agentica/operacao/instalar.py teto-edicao-workers --isento edicao-mapa`
  (detalhes no `referencias/bot-vps.md` da skill).
- Entrega: o arquivo vai para a pasta do Google Drive que o Junior passar, e a prévia por link HTTP servido da VPS
  (as duas regras estão no MEMORY.md). Nada de app OAuth, projeto no Google Cloud ou servidor novo para isso.

## Continua valendo

- A VSL sai vertical, 1080×1920; a entrega é em 1080p, sem render em 4K.
- Efeitos sonoros do Epidemic Sound.
- Jev antes de decisão fora da rotina:
  `~/Developer/claude-descomplicado/engenharia/empresa-agentica/bin/jev faixa "<decision in English, verb and object>"`.
  A faz; B faz e registra como desfazer; C vai ao Junior com recomendação.
- Página e referência da web pelo MCP firecrawl.
- O journal em `memory/journal/`.

## O que saiu em 14/12

- "Opus xhigh só no motion, modelo leve e esforço baixo no resto" e "conferência, som e montagem em modelo leve": vale
  a tabela da skill.
- "Um render por vez", "máx. 2 workers" e a fila de 6 vagas: vale a regra de fila do kickoff.
- O kit do curso (`imersao-edicao`) e a leitura por caminho em `~/midia/kit-edicao/skills/`: o kit voltou às versões do
  Mac, e a leitura é pela ferramenta Skill.
- Status ao [COO] Mapa e handoff em `exports/handoffs/`: o canal é direto com o Junior, e o registro do projeto é o
  `DIARIO.md` da skill.
