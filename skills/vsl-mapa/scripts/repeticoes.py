"""Lista o trecho dito duas vezes seguidas, a partir das transcrições por janela (item 7 do checklist).

Uso:  python3 -I repeticoes.py janelas/w*.json

Cada JSON é a saída do Whisper large-v3 de uma janela de 12 s, com tempo por palavra
({"segments": [{"words": [{"word": ..., "start": ...}]}]}). O número no nome do arquivo é o
segundo em que a janela começa na VSL (w125.json = janela que começa em 125 s): o script soma
esse número ao tempo de cada palavra. Imprime uma linha por achado: 'M:SS  "trecho" dito 2x'.
Aceita uma palavra diferente em trechos de 4 palavras ou mais ("uma carta perguntam pra ele,
numa carta perguntam pra ele").

ESTE SCRIPT NÃO TRANSCREVE. As janelas saem do comando do item 7 do checklist.md, que usa o
modelo large-v3 completo, NÃO o turbo (o turbo apaga a palavra repetida e a lista sai vazia):
- Mac: mlx_whisper com mlx-community/whisper-large-v3-mlx. O cache não está mais no Mac; o
  primeiro uso baixa cerca de 3 GB.
- VPS: só existe o turbo. O large-v3 completo precisa ser baixado antes, com o ok do dono.
  Sem ele, a varredura não roda: avise o dono, não troque pelo turbo.

Limite medido: nas transcrições large-v3 guardadas da v5, achou 4 das 5 repetições conhecidas.
A lista ajuda, mas não garante: as marcas do dono se conferem de ouvido.
Código da seção 5 de docs/vsl/aprendizado-edicao-vsl.md (repositório do app).
"""
import json, re, sys, os, unicodedata

if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
    print(__doc__)
    sys.exit(0)

def norm(w):
    w = unicodedata.normalize("NFKD", w.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if not unicodedata.combining(c)))
achados = {}
for f in sys.argv[1:]:
    m = re.search(r"(\d+(?:\.\d+)?)", os.path.basename(f).split(".json")[0])
    base = float(m.group(1)) if m else 0.0
    ws = [(norm(w["word"]), w["start"] + base) for s in json.load(open(f))["segments"] for w in s.get("words", [])]
    ws = [x for x in ws if x[0]]
    for n in (6, 5, 4, 3, 2, 1):
        for i in range(len(ws) - 2*n + 1):
            a = [x[0] for x in ws[i:i+n]]; b = [x[0] for x in ws[i+n:i+2*n]]
            difs = sum(x != y for x, y in zip(a, b))
            if (difs == 0 and (n > 1 or len(a[0]) > 1)) or (n >= 4 and difs == 1):
                t = round(ws[i][1])
                if not any(abs(t - u) <= 3 for u in achados): achados[t] = " ".join(a)
for t in sorted(achados):
    print(f"{int(t//60)}:{t%60:02d}  \"{achados[t]}\" dito 2x")
