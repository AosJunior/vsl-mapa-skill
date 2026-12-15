"""Lista as 10 maiores subidas de volume da VSL (item 3 do checklist).

Uso:  python3 -I saltos.py <vídeo ou áudio>

Mede o volume de curto prazo (janela de 3 s, ebur128 do ffmpeg) e imprime as 10 maiores subidas
dentro de 2 s, uma por linha: "M:SS.s  sobe X LU em 2 s". Passa se nenhuma subida fora de ponto
marcado passa de 6 LU; as 10 da lista vão para a escuta humana.

Precisa só do ffmpeg no PATH. Cerca de 4 s para 26 min no Mac. Código da seção 5 de
docs/vsl/aprendizado-edicao-vsl.md (repositório do app), testado na v5.2 em 14/12/2026.
"""
import re, subprocess, sys

if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
    print(__doc__)
    sys.exit(0)

v = sys.argv[1]
out = subprocess.run(["ffmpeg","-nostats","-i",v,"-map","0:a","-af",
    "ebur128=metadata=1,ametadata=mode=print:key=lavfi.r128.S:file=-","-f","null","-"],
    capture_output=True, text=True).stdout
pts, t = [], None
for l in out.splitlines():
    m = re.search(r"pts_time:([\d.]+)", l)
    if m: t = float(m.group(1)); continue
    m = re.search(r"r128\.S=(-?[\d.]+)", l)
    if m and t is not None: pts.append((t, float(m.group(1))))
saltos = []
for i, (t, s) in enumerate(pts):
    ant = [x for (u, x) in pts[max(0, i-25):i] if t-u <= 2 and x > -70]
    if ant and s - min(ant) > 3: saltos.append((s - min(ant), t))
lista = []
for d, t in sorted(saltos, reverse=True):
    if all(abs(t - u) > 4 for _, u in lista): lista.append((d, t))
    if len(lista) == 10: break
for d, t in sorted(lista, key=lambda x: x[1]):
    print(f"{int(t//60)}:{t%60:04.1f}  sobe {d:.1f} LU em 2 s")
