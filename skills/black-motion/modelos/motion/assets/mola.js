// Mola da Apple (duration perceptual + bounce), como ease do GSAP. Determinística: segura para seek.
// MOLA(nome) devolve {ease, d}: use tl.to(el, {..., duration: m.d, ease: m.ease}).
// v0 = velocidade herdada, em "distâncias-alvo por segundo" (0 = parte do repouso).
// Base: wwdc2023-10158 (duration + bounce); fórmulas derivadas do oscilador amortecido (leitura nossa).
(function (g) {
  function mola(duration, bounce, v0, total) {
    duration = duration || 0.5; bounce = bounce || 0; v0 = v0 || 0; total = total || 1.5;
    var w = 2 * Math.PI / duration, z = bounce >= 0 ? 1 - bounce : 1 / (1 + bounce), x0 = -1, f;
    if (Math.abs(z - 1) < 1e-6) { var A = x0, B = v0 + w * x0; f = function (t) { return 1 + (A + B * t) * Math.exp(-w * t); }; }
    else if (z < 1) { var wd = w * Math.sqrt(1 - z * z), B2 = (v0 + z * w * x0) / wd;
      f = function (t) { return 1 + Math.exp(-z * w * t) * (x0 * Math.cos(wd * t) + B2 * Math.sin(wd * t)); }; }
    else { var s = Math.sqrt(z * z - 1), l1 = w * (z - s), l2 = w * (z + s), c2 = (v0 + l1 * x0) / (l1 - l2), c1 = x0 - c2;
      f = function (t) { return 1 + c1 * Math.exp(-l1 * t) + c2 * Math.exp(-l2 * t); }; }
    var T = total * duration, fim = f(T);
    // fecha exatamente em 1 sem salto: corrige o resíduo de forma linear no tempo
    var ease = function (p) { if (p <= 0) return 0; if (p >= 1) return 1; return f(p * T) + (1 - fim) * p; };
    return { ease: ease, d: T };
  }
  // Papéis (régua): assentar = bounce 0 · pousar = 0,15 · impulso = 0,3 (só com movimento que chega com força).
  var PAPEIS = {
    assentar: [0.55, 0], pousar: [0.5, 0.15], impulso: [0.5, 0.3],
    estado: [0.6, 0], luz: [0.8, 0], camera: [0.9, 0],
    ui: [0.38, 0]  // peça de interface que chega ou some (referência Vane, 03/12/2026)
  };
  g.mola = mola;
  // cubic-bezier() do CSS como ease, sem CustomEase; só parte do repouso (não aceita v0)
  g.bezier = function (x1, y1, x2, y2) {
    function eixo(a, b, m) { return 3 * m * (1 - m) * (1 - m) * a + 3 * m * m * (1 - m) * b + m * m * m; }
    return function (q) { if (q <= 0) return 0; if (q >= 1) return 1; var lo = 0, hi = 1;
      for (var k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (eixo(x1, x2, m) < q) lo = m; else hi = m; }
      return eixo(y1, y2, (lo + hi) / 2); };
  };
  // reposicionar: sai parado, arranca tarde, crava e tem cauda longa; 0,8 s (medido na referência Vane)
  g.REPOSICIONAR = g.bezier(0.65, 0, 0, 1);
  g.MOLA = function (nome, opts) {
    var p = PAPEIS[nome] || PAPEIS.assentar; opts = opts || {};
    return mola(opts.duration || p[0], opts.bounce != null ? opts.bounce : p[1], opts.v0 || 0, opts.total);
  };
  // velocidade de saída de uma ease em p (alvos/s), para passar como v0 na emenda seguinte
  // diferença de um lado só nas bordas (em p = 1 a central cortava o intervalo e devolvia a metade)
  g.molaVel = function (m, p) { var h = 1e-4, a = Math.max(0, p - h), b = Math.min(1, p + h);
    if (b >= 1) { a = 1 - 2 * h; b = 1 - 1e-9; } else if (a <= 0) { a = 1e-9; b = 2 * h; }
    return (m.ease(b) - m.ease(a)) / (b - a) / m.d; };
})(window);
