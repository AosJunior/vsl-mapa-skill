"""rostos-brutos.json (Vision, fração do quadro) → dados/rostos.json (px de 1080×1920, um item por quadro).
Uso: python3 ferramentas/rostos_processa.py <n_quadros> "<de1>-<ate1>,<de2>-<ate2>" (trechos em s onde o rosto do Junior vale)
junior = trilha suavizada (câmera); junior_bruto = detecção crua interpolada (debug)."""
import json, math, sys
N = int(sys.argv[1]); QPS = 30
trechos = [tuple(float(x) for x in t.split('-')) for t in sys.argv[2].split(',')]
W, H = 1080, 1920
brutos = json.load(open('dados/rostos-brutos.json'))
det = {}
for q in brutos:
    rs = [r for r in q['rostos'] if r['conf'] > 0.5 and r['w'] > 0.08]
    if rs:
        r = max(rs, key=lambda r: r['w'] * r['h'])
        det[q['i']] = [r['x'] * W, r['y'] * H, r['w'] * W, r['h'] * H]
def dentro(i):
    t = i / QPS
    return any(a <= t < b for a, b in trechos)
def interpola(i):
    if i in det: return det[i]
    a = max((k for k in det if k < i and i - k <= 6), default=None)
    b = min((k for k in det if k > i and k - i <= 6), default=None)
    if a is not None and b is not None:
        u = (i - a) / (b - a); return [det[a][j] + (det[b][j] - det[a][j]) * u for j in range(4)]
    return det.get(a) or det.get(b) if (a is not None or b is not None) else None
bruto = [interpola(i) if dentro(i) else None for i in range(N)]
# preenche buracos dentro do trecho com o vizinho válido mais próximo
for a, b in trechos:
    idx = [i for i in range(N) if a <= i / QPS < b]
    ult = None
    for i in idx:
        if bruto[i] is not None: ult = bruto[i]
        elif ult is not None: bruto[i] = ult
    prox = None
    for i in reversed(idx):
        if bruto[i] is not None: prox = bruto[i]
        elif prox is not None: bruto[i] = prox
# suaviza (gaussiana, sigma 5 quadros) dentro de cada trecho
SIG = 5
pesos = [math.exp(-(k * k) / (2 * SIG * SIG)) for k in range(-3 * SIG, 3 * SIG + 1)]
suave = [None] * N
for a, b in trechos:
    idx = [i for i in range(N) if a <= i / QPS < b and bruto[i] is not None]
    for i in idx:
        acc = [0, 0, 0, 0]; sw = 0
        for k, wk in zip(range(-3 * SIG, 3 * SIG + 1), pesos):
            j = i + k
            if j in range(N) and a <= j / QPS < b and bruto[j] is not None:
                for c in range(4): acc[c] += bruto[j][c] * wk
                sw += wk
        suave[i] = [round(v / sw, 1) for v in acc]
r1 = lambda v: [round(x, 1) for x in v] if v else None
json.dump({"n": N, "junior": suave, "junior_bruto": [r1(v) for v in bruto]}, open('dados/rostos.json', 'w'))
ok = sum(1 for v in suave if v)
print(f"rostos.json: {N} quadros, rosto do Junior em {ok}")
for t in (0.5, 2.5, 4.5, 64.0, 70.0, 80.0, 90.0):
    v = suave[int(t * QPS)]
    print(t, v and f"cx={v[0]+v[2]/2:.0f} cy={v[1]+v[3]/2:.0f} w={v[2]:.0f} h={v[3]:.0f}")
