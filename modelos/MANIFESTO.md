# Manifesto · <VSL-Mapa-v<n> ou VSL-Mapa-lead-<número>-v<n>> · <data>

A montagem recusa parte cujo arquivo é mais velho que a última correção dela: compare as colunas "Gerado em" e
"Corrigida em" antes de concatenar.

| # | Parte | Arquivo | Gerado em (data do arquivo) | Corrigida em (último pedido) | Pedidos que fecha | Duração (s) | Começa em |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | 0:00,0 |

- **Soma das durações:** <s>. Tem de bater com a duração da VSL montada (item 1 do `checklist.md`).
- **Áudio:** faixa única `<arquivo>`, mixada em <data> sobre o vídeo desta lista. Medidas: I = <LUFS>, TP = <dBTP>,
  LRA = <LU>.
- **Corpo reaproveitado** (lead nova): de <tempo> em diante, cópia da <versão> sem recodificar (`leads.md`).

## Como montar

Comando de referência, não testado como está aqui: o vídeo das partes concatenado sem recodificar e a faixa de áudio
única por cima. Depois, a duração confere com a soma acima.

```sh
# lista.txt: uma linha "file '<arquivo da parte>'" por parte, na ordem desta tabela
ffmpeg -f concat -safe 0 -i lista.txt -i <audio-unico.m4a> -map 0:v -map 1:a -c copy -movflags +faststart <saida>.mp4
```
