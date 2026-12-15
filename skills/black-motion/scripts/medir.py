# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "scipy"]
# ///
"""/black-motion, conferência da trilha: mede a música contra a voz na própria entrega, em LU abaixo da voz.

Uso:  uv run "<skill>/scripts/medir.py" <entrega.mp4> --voz <narracao.wav>
          [--mix <mix.json>] [--sem <sem trilha.mp4>] [--inicio S] [--palavras <palavras-voz.json>]

Como mede: a base é a entrega sem a música, refeita aqui a partir da mixagem: a voz tratada (a mesma cadeia do
mixar.py) mais a camada de efeitos do efeitos.json do mix.json, cada efeito com o pico em -12 + vol dBFS, como no
mixar.py. Não precisa de versão sem trilha. A diferença entre a entrega e a base, com o ganho acertado em janelas de
20 ms (o limitador do master age diferente em cada trecho), é a música. As duas passam antes por um passa-baixas de
15 kHz, porque o AAC da entrega corta o agudo que a base refeita ainda tem (num whoosh de ruído, isso virava música
de mentira). Num teste com e sem trilha, a base refeita deu a mesma medida da versão sem trilha, a 0,2 LU.
A referência da voz é a do nivelador do mixar.py: a
narração inteira (média de energia do loudness momentâneo nas falas), no ganho desta entrega. Fala e respiros saem
das palavras do palavras-voz.json (o de --palavras ou o que estiver ao lado da narração, ou em briefings/ ao lado
dela), como no mixar.py; sem ele, da energia da própria narração. Loudness momentâneo: 400 ms, ponderação K.
- sob a fala: a média e o trecho mais alto (o percentil de 95 %; um pico isolado sai à parte, quase sempre efeito);
- respiros de 0,5 s ou mais e o fim: a música no meio de cada um.
Régua (a música em LU abaixo da voz): sob a fala, média de -21,5 a -19,5 (o alvo é -20); respiros de 0,8 s ou mais,
de -6,5 a -9,5. Os de 0,5 s leem uns -10, porque a música só abre 0,2 s. O respiro com mergulho fica lá embaixo de
propósito: com as revelações do mix.json, ele sai marcado e fora da régua, pela mesma regra do mixar.py (revelação
dentro do respiro, com a medida no mergulho, ou logo depois dele, que não deixa a música subir).

--mix      o mix.json da peça, de onde saem os efeitos da base e as revelações. Sem ele, o script procura
           sequencia/som/mix.json subindo a partir da pasta da entrega. Sem mix.json nenhum, a base é só a voz e os
           efeitos contam como música (o script avisa).
--sem      opcional: um arquivo sem trilha já mixado (mixar.py --sem-trilha) no lugar da base refeita. Só quando a
           pessoa pediu a versão sem trilha e ela já existe.
--inicio   onde a entrega começa na narração, em s (prévia de um --trecho que não começa no 0).
Sai com código 1 se a média sob a fala ou algum respiro longo sem mergulho ficar fora da régua.
"""
import sys
from pathlib import Path

import numpy as np

sys.dont_write_bytecode = True   # sem __pycache__ dentro da skill
sys.path.insert(0, str(Path(__file__).resolve().parent))
from comum import (HOP, SR, ajuda, arquivo_palavras, checar_ffmpeg, db_para_lin, fechar_buracos, fmt_num,  # noqa: E402
                   ler_audio, ler_json, media_energia, momentaneo, sair, segmentos_de_fala, segundos, utf8,
                   voz_da_entrega, voz_tratada)

JANELA = 0.02         # s: janela do ganho entre a entrega e a base
PICO_EFEITO = -12.0   # o mesmo do mixar.py: o pico de cada efeito vai a -12 + vol dBFS


def achar_mix(entrega, a):
    """O mix.json de --mix, ou o sequencia/som/mix.json mais próximo subindo a partir da entrega."""
    if "--mix" in a:
        p = Path(a[a.index("--mix") + 1]).expanduser()
        if not p.is_file():
            sair(f"Não achei {p}")
        return p
    for d in [entrega.resolve().parent, *entrega.resolve().parents]:
        p = d / "sequencia" / "som" / "mix.json"
        if p.is_file():
            return p
    return None


def com_mergulho(p0, p1, c, revelacoes, folga):
    """O respiro (p0, p1), medido em c, tem mergulho? A mesma regra da curva do mixar.py: revelação dentro do respiro
    com a janela de 400 ms da medida pegando os 0,35 s do mergulho, ou revelação logo depois, que não deixa a música
    subir."""
    t0, t1 = p0 + folga, p1 - folga
    for r in revelacoes:
        if t0 < r < t1:
            if r - 0.35 - 0.2 <= c <= r + 0.2:
                return True
        elif t1 > r - 0.6 and t0 < r:
            return True
    return False


def base_sem_musica(mixp, vt):
    """A entrega sem a música, refeita da mixagem: a voz tratada (mono, já lida) mais a camada de efeitos do mix.json,
    somada como no mixar.py. Entram todos os efeitos, inclusive os "so_com_trilha", porque a entrega toca todos.
    Devolve (base estéreo em float64, quantos efeitos entraram)."""
    base = np.repeat(vt[:, None], 2, axis=1)
    if not mixp:
        return base, 0
    cfg = ler_json(mixp)
    cam = lambda x: (Path(x).expanduser() if Path(x).expanduser().is_absolute() else mixp.parent / x)  # noqa: E731
    efs = cfg.get("efeitos", [])
    if isinstance(efs, str):
        efs = ler_json(cam(efs)) if cam(efs).is_file() else []
    n, cache, usados = len(base), {}, 0
    for e in efs:
        s = e["som"]
        if s not in cache:
            if not cam(s).is_file():
                sair(f"Não achei o som {cam(s)} (efeito em {e.get('t')} s), que a base precisa.")
            x = ler_audio(cam(s)).astype(np.float64)
            cache[s] = (x, float(np.abs(x).max()) + 1e-9)
        x, pico = cache[s]
        if e.get("dur"):
            x = x[: int(float(e["dur"]) * SR)].copy()
            k = min(len(x), int(0.012 * SR))
            x[-k:] *= np.linspace(1, 0, k)[:, None]
        p0 = int(round(float(e["t"]) * SR))
        if p0 >= n:
            continue
        x = x[: n - p0]
        base[p0:p0 + len(x)] += x * (float(db_para_lin(PICO_EFEITO + float(e.get("vol", 0)))) / pico)
        usados += 1
    return base, usados


def passa_baixas(x, fc=15000.0):
    """Passa-baixas de 15 kHz, sem atraso (filtro de ida e volta). A ponderação K quase não lê acima disso."""
    from scipy.signal import butter, sosfiltfilt
    return sosfiltfilt(butter(8, fc, fs=SR, output="sos"), x, axis=0)


def musica(y1, y2):
    """Entrega menos base, com a razão de ganho das duas por janela (o limitador do master age diferente)."""
    from scipy.ndimage import uniform_filter1d
    n = min(len(y1), len(y2))
    y1, y2 = y1[:n], y2[:n]
    R0 = float(np.sum(y1 * y2) / max(np.sum(y2 * y2), 1e-30))
    J, h = int(JANELA * SR), int(HOP * SR)
    num = uniform_filter1d((y1 * y2).sum(1), J)[::h]
    den = uniform_filter1d((y2 * y2).sum(1), J)[::h]
    ok = den > np.percentile(den, 99) * 1e-5            # onde a base tem som (voz ou efeito)
    r = np.where(ok, num / np.maximum(den, 1e-30), R0)
    r = np.clip(r, R0 * 10 ** (-3 / 20), R0 * 10 ** (3 / 20))
    rs = np.interp(np.arange(n) / h, np.arange(len(r)), r)
    return y1 - rs[:, None] * y2


def main():
    utf8()
    ajuda(__doc__)
    checar_ffmpeg()
    a = sys.argv[1:]
    if not a or a[0].startswith("-") or "--voz" not in a:
        sair(__doc__)
    com = Path(a[0]).expanduser()
    voz = Path(a[a.index("--voz") + 1]).expanduser()
    sem = Path(a[a.index("--sem") + 1]).expanduser() if "--sem" in a else None
    inicio = segundos(a[a.index("--inicio") + 1]) if "--inicio" in a else 0.0
    for p in (com, voz, *([sem] if sem else [])):
        if not p.is_file():
            sair(f"Não achei {p}")
    mixp = achar_mix(com, a)
    trilha = (ler_json(mixp).get("trilha") or {}) if mixp else {}
    revelacoes = [float(r) for r in trilha.get("revelacoes", [])]
    folga = float(trilha.get("folga", 0.15))

    vt = voz_tratada(voz).astype(np.float64)[:, 0]
    y1, v, _ = voz_da_entrega(com, vt, inicio)
    if sem:
        y2, _, _ = voz_da_entrega(sem, vt, inicio)
        rotulo = sem.name
    else:
        b, usados = base_sem_musica(mixp, vt)
        i0 = int(round(inicio * SR))
        y2 = b[i0:i0 + len(v)]
        rotulo = f"voz + {usados} efeitos do {mixp.name}" if mixp else "só a voz"
        if not mixp:
            print("Aviso: sem mix.json, a base é só a voz e os efeitos contam como música. Passe --mix <mix.json>.")
    n = min(len(y1), len(y2), len(v))
    if sem:
        m = musica(y1[:n], y2[:n])
    else:   # o AAC da entrega corta o agudo (acima de uns 16 kHz) que a base refeita ainda tem: corta nas duas
        m = musica(passa_baixas(y1[:n]), passa_baixas(y2[:n]))
    G = float(np.dot(y1[:n].mean(1), v[:n]) / np.dot(v[:n], v[:n]))   # ganho do master sobre a voz tratada
    # referência da voz: a narração inteira (a mesma do nivelador), no ganho desta entrega
    lv = momentaneo(np.repeat((G * vt)[:, None], 2, axis=1))
    V = media_energia(lv[lv > -30 + 20 * np.log10(G)])
    lm = momentaneo(m)
    k = len(lm)
    t = inicio + np.arange(k) * HOP
    fim_t = t[-1]
    palavras = arquivo_palavras(voz, a)
    if palavras:
        w = sorted(ler_json(palavras), key=lambda p: p["ini"])
        fala = np.zeros(k, bool)
        for p in w:
            fala |= (t >= p["ini"]) & (t <= p["fim"])
        fala = fechar_buracos(fala, 0.1)
        # respiros como no mixar.py: entre palavras, 0,495 s ou mais, e depois da última
        pausas = [(x["fim"], y["ini"]) for x, y in zip(w, w[1:]) if y["ini"] - x["fim"] >= 0.495]
        pausas.append((w[-1]["fim"], fim_t))
        print(f"fala e respiros: pelas palavras de {palavras.name}")
    else:
        fala = segmentos_de_fala(v[:n])
        fala = np.pad(fala, (0, max(0, k - len(fala))))[:k]
        pausas, i = [], 0
        while i < k:                       # trechos sem fala, depois da primeira palavra
            if fala[i]:
                i += 1
                continue
            j = i
            while j < k and not fala[j]:
                j += 1
            if i > 0 and ((j - i) * HOP >= 0.495 or j == k):
                pausas.append((t[i], t[j] if j < k else fim_t))
            i = j
        print("fala e respiros: pela energia da narração (sem palavras-voz.json ao lado dela)")

    # sob a fala: janelas centradas dentro da fala, a 50 ms das bordas
    from scipy.ndimage import binary_erosion
    dentro = binary_erosion(fala, np.ones(11, bool))
    if dentro.sum() < 50:
        sair("Quase não há fala neste pedaço; escolha um trecho com narração.")
    abaixo = V - lm[:k][dentro]
    media = V - media_energia(lm[:k][dentro])
    alto = float(np.percentile(abaixo, 5))
    i_pico = int(np.argmin(abaixo))
    print(f"{com.name} (menos a base: {rotulo}): a música em LU abaixo da voz")
    print(f"voz nas falas: {fmt_num(V)} LUFS (momentâneo)")
    print(f"sob a fala: média {fmt_num(-media)} · trecho mais alto {fmt_num(-alto)} (95 % das janelas ficam abaixo)")
    if abaixo[i_pico] < alto - 2:
        print(f"   pico isolado: {fmt_num(-abaixo[i_pico])} em {fmt_num(t[dentro][i_pico], 2)} s (quase sempre um efeito)")

    # respiros: a música no meio de cada um (no fim, 0,75 s depois da última palavra)
    resp = []
    for p0, p1 in pausas:
        if p0 < t[0] or p0 >= fim_t - 0.2:
            continue
        c = (p0 + p1) / 2 if p1 < fim_t else min(fim_t, p0 + 0.75)
        i = int(np.clip(round((c - t[0]) / HOP), 0, k - 1))
        resp.append((p0, min(p1, fim_t), min(p1, fim_t) - p0, V - lm[i], com_mergulho(p0, p1, c, revelacoes, folga)))
    ok = -21.5 <= -media <= -19.5
    print(f"revelações: {len(revelacoes)}, do {mixp.name if mixp else '(sem mix.json: nenhuma)'}")
    if resp:
        print(f"respiros de 0,5 s ou mais ({len(resp)}): de {fmt_num(-max(r[3] for r in resp))} a "
              f"{fmt_num(-min(r[3] for r in resp))}")
        for t0, t1, dur, d, merg in resp:
            print(f"   {fmt_num(t0, 2):>6}–{fmt_num(t1, 2):<6} ({fmt_num(dur, 2)} s): {fmt_num(-d)}"
                  + ("  mergulho da revelação: não conta" if merg else ""))
        fora = [r for r in resp if r[2] >= 0.8 and not r[4] and not 6.5 <= r[3] <= 9.5]
        if fora:
            print("respiros longos fora de -6,5 a -9,5: " + ", ".join(f"{fmt_num(r[0], 2)} s ({fmt_num(-r[3])})"
                                                                    for r in fora))
        ok &= not fora
    veredito = "dentro da régua" if ok else ("ALTA" if -media > -19.5 else "BAIXA" if -media < -21.5 else
                                             "respiros fora da régua")
    print(f"Régua: sob a fala -20 (média de -21,5 a -19,5), respiros longos de -7 a -9 → {veredito}")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
