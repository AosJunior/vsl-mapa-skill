// Cena "gancho", versão B (0,00 a 4,95 s, tela dividida; z 30)
// «É exatamente por isso que o Claude dá um pau no ChatGPT, presta atenção.»
//
// Conceito: luta de videogame redesenhada com a precisão do iOS. Na metade de cima, uma arena escura com os dois
// ícones oficiais como lutadores; no alto, o placar (nome + barra de vida de cada um); na emenda, o título em duas
// faixas brancas. A piada cabe num quadro: um golpe só zera a barra do ChatGPT.
//
//   0,00  quadro 0 já é a luta montada: encarada (testa com testa, inclinados, se empurrando), placar cheio e o
//         título entrando (cada linha desliza de um lado, com mola e desfoque de movimento)
//   0,42  «exatamente»: os dois se empurram e voltam para os cantos; guarda de boxeador, quicando fora de fase
//   1,52  «isso»: o ChatGPT finta (pulinho para a frente e volta); o Claude nem se mexe
//   2,16  «Claude»: o Claude se prepara (recua, inclina para trás, amassa)
//   2,40  «dá»: avança até a distância de golpe; o ChatGPT encolhe e treme
//   2,76  «um»: o Claude arma o golpe
//   3,06  «pau»: IMPACTO. Pausa de 2 quadros (hit-stop), faísca nítida no ponto de contato, a câmera da arena dá
//         um soco de zoom e treme (some em ~0,4 s); a barra do ChatGPT zera, o rastro vermelho escorre
//   3,125 o ChatGPT é arremessado em diagonal, girando uma volta (projétil: gravidade, arrasto); passa por
//         cima do placar no alto do arco
//   3,52  «ChatGPT»: cai de quina no chão (amassa, quica baixo, o chão treme e o Claude pula junto), fica tonto
//         balançando sobre as quinas e de 3,86 a 3,99 tomba de costas, em perspectiva: deitado, nocaute
//   4,26  «presta atenção»: título sai para os lados, placar e arena somem; o Claude vencedor sobe para o centro
//         da zona do palco e chega parado em (540, 504), 200×200, sem giro, opaco (fica pronto em ~4,88)
//   4,95  a cena some (display:none); a cena "claudecode" desenha o mesmo ícone ali e o abre no app
//
// A câmera da arena aproxima devagar na tensão (0,7–3,0), dá o soco de zoom no impacto e volta a 1 depois do
// nocaute. Os lutadores são desenhados em canvas com desfoque de movimento de verdade (várias amostras dentro do
// obturador de 180°, somadas). Tudo é função pura de t: nada de relógio nem timer; o único sorteio é o
// determinístico do motor (M.aleatorio, na forma da faísca).
(() => {
  const IMG = "/brutos/imagens/";
  const SRC = { gpt: IMG + "icone-chatgpt.png", claude: IMG + "icone-claude.png" };
  const IMGS = {};
  for (const k of Object.keys(SRC)) {
    const im = new Image();
    im.src = SRC[k];
    IMGS[k] = im;
    // o motor espera estas promessas antes do primeiro quadro (é o que M.precarrega faz por dentro)
    M._precargas.push(im.decode().catch(() => console.error("imagem não carregou: " + SRC[k])));
  }

  // ------------------------------------------------------------------ geometria (px de 1080×1920)
  const LADO = 296; // ícone na arena
  const CANTO = 0.224; // raio do canto contínuo do iOS (fração do lado): 44,8 px em 200
  const CHAO = 684; // base dos lutadores (32 px acima do título: as sombras de contato aparecem)
  const FINAL = { cx: 540, cy: 504, lado: 200 }; // centro da zona do palco (80, 236, 920×536)
  const FIM = 4.95;
  const TITULO = { gap: 10, base: 958 }; // a 2ª faixa termina em y 958 (rosto começa em ~972 no pior quadro)
  const CAM = { d: 1150, h: 600 }; // câmera para o tombo em 3D: distância e altura acima do chão
  const OBTURADOR = 1 / 60; // 180°: metade de um quadro de 30 q/s

  // ------------------------------------------------------------------ utilidades
  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const RAD = Math.PI / 180;
  const MOLA = (resposta, amortecimento = 1) => ({ resposta, amortecimento });
  const DUR = (dur, ease = M.ease.meio) => ({ dur, ease });
  const acelera = (x) => x * x;

  // Valor que muda de alvo em vários instantes; cada mudança soma a sua curva (mola ou duração fixa), como
  // animações interrompidas do SwiftUI: nunca salta. chaves = [[t0, v0], [t1, v1, curva], ...]
  function trilha(t, chaves) {
    let v = chaves[0][1];
    for (let i = 1; i < chaves.length; i++) {
      const [ti, vi, c] = chaves[i];
      const dt = t - ti;
      if (dt <= 0) continue;
      const p = c.dur != null ? c.ease(M.clamp(dt / c.dur)) : M.mola(dt, c);
      v += (vi - chaves[i - 1][1]) * p;
    }
    return v;
  }
  // pulinho parabólico de altura h entre t0 e t0 + dur
  const pulo = (t, t0, dur, h) => (t <= t0 || t >= t0 + dur ? 0 : 4 * h * ((t - t0) / dur) * (1 - (t - t0) / dur));

  // Retângulo de canto contínuo (UIBezierPath do iOS 7+, o grid de ícones da Apple)
  function canto(w, h, r) {
    const R = Math.min(r, Math.min(w, h) / 2 / 1.52866483);
    const P = (x, y) => `${f2(x)} ${f2(y)}`;
    const TL = (a, b) => P(a * R, b * R);
    const TR = (a, b) => P(w - a * R, b * R);
    const BR = (a, b) => P(w - a * R, h - b * R);
    const BL = (a, b) => P(a * R, h - b * R);
    return [
      `M ${TL(1.52866483, 0)}`,
      `L ${TR(1.52866483, 0)}`,
      `C ${TR(1.08849296, 0)} ${TR(0.86840694, 0)} ${TR(0.63149399, 0.074911)}`,
      `C ${TR(0.37282383, 0.16905956)} ${TR(0.16905956, 0.37282383)} ${TR(0.074911, 0.63149399)}`,
      `C ${TR(0, 0.86840694)} ${TR(0, 1.08849296)} ${TR(0, 1.52866483)}`,
      `L ${BR(0, 1.52866483)}`,
      `C ${BR(0, 1.08849296)} ${BR(0, 0.86840694)} ${BR(0.074911, 0.63149399)}`,
      `C ${BR(0.16905956, 0.37282383)} ${BR(0.37282383, 0.16905956)} ${BR(0.63149399, 0.074911)}`,
      `C ${BR(0.86840694, 0)} ${BR(1.08849296, 0)} ${BR(1.52866483, 0)}`,
      `L ${BL(1.52866483, 0)}`,
      `C ${BL(1.08849296, 0)} ${BL(0.86840694, 0)} ${BL(0.63149399, 0.074911)}`,
      `C ${BL(0.37282383, 0.16905956)} ${BL(0.16905956, 0.37282383)} ${BL(0.074911, 0.63149399)}`,
      `C ${BL(0, 0.86840694)} ${BL(0, 1.08849296)} ${BL(0, 1.52866483)}`,
      `L ${TL(0, 1.52866483)}`,
      `C ${TL(0, 1.08849296)} ${TL(0, 0.86840694)} ${TL(0.074911, 0.63149399)}`,
      `C ${TL(0.16905956, 0.37282383)} ${TL(0.37282383, 0.16905956)} ${TL(0.63149399, 0.074911)}`,
      `C ${TL(0.86840694, 0)} ${TL(1.08849296, 0)} ${TL(1.52866483, 0)}`,
      "Z",
    ].join(" ");
  }

  // ------------------------------------------------------------------ física de pose
  // Pose no chão: base em bx, altura alt acima do chão, giro rot (graus, horário positivo), deformação sx/sy.
  // O ícone gira em volta do canto de baixo que encosta no chão (direito se rot > 0, esquerdo se rot < 0), então
  // nunca afunda no chão e a base fica plantada quando ele se inclina.
  function noChao(bx, alt, rot, sx = 1, sy = 1, lado = LADO) {
    const r = CANTO * lado;
    const ax = (lado / 2) * sx - r, ay = (lado / 2) * sy - r; // do centro ao centro do arco do canto
    const c = Math.cos(rot * RAD), s = Math.sin(rot * RAD);
    const e = ay * Math.abs(c) + ax * Math.abs(s) + r; // do centro ao ponto mais baixo
    const cx = rot >= 0 ? bx + ax - (ax * c - ay * s) : bx - ax - (-ax * c - ay * s);
    return { cx, cy: CHAO - alt - e, rot, sx, sy, lado };
  }
  // extremos horizontais de uma pose (para achar o ponto de contato)
  function extremoX(p, lado = +1) {
    const r = CANTO * p.lado;
    const ax = (p.lado / 2) * p.sx - r, ay = (p.lado / 2) * p.sy - r;
    const c = Math.abs(Math.cos(p.rot * RAD)), s = Math.abs(Math.sin(p.rot * RAD));
    return p.cx + lado * (ax * c + ay * s + r);
  }

  // ------------------------------------------------------------------ estado (montado no init)
  const T = {}; // tempos
  const X = {}; // posições
  const K = {}; // trilhas e parâmetros do voo
  let raizEl, arenaEl, cameraEl, fundoEl, canvas, ctx, tmp, tctx, tmp2, t2ctx;
  let hudEl, nomeGpt, barraGpt, vidaGpt, danoGpt, vidaClaude;
  let tituloEl, linhas = [], borroes = [];
  let dpr = 1, sprites = null;

  // ------------------------------------------------------------------ coreografia
  function guarda(t, periodo, fase, altura) {
    const u = (t - fase) / periodo;
    const s = Math.abs(Math.sin(Math.PI * u));
    return { alt: altura * Math.pow(s, 1.3), toque: Math.pow(Math.max(0, Math.cos(2 * Math.PI * u)), 8) };
  }

  // ChatGPT antes do arremesso (no chão)
  function gptChao(t) {
    let bx = trilha(t, K.gptX);
    let rot = trilha(t, K.gptRot);
    let alt = pulo(t, T.empurra + 0.02, 0.2, 24) + pulo(t, T.finta, 0.17, 30);
    // encarada: empurra e é empurrado (vai e vem curto) até se separarem
    const enc = 1 - M.clamp(M.mola(t - T.empurra, MOLA(0.1)));
    bx += enc * 3.4 * Math.sin(2 * Math.PI * 8.6 * t);
    rot += enc * 0.9 * Math.sin(2 * Math.PI * 6.1 * t + 1.1);
    // guarda: quica no lugar, nervoso (mais rápido que o Claude)
    const g = M.ease.meio(M.entre(t, T.empurra + 0.22, T.empurra + 0.42)) * (1 - M.ease.meio(M.entre(t, T.prepara - 0.04, T.prepara + 0.14)));
    const q = guarda(t, 0.4, 0.06, 15);
    alt += g * q.alt;
    let sx = 1 + g * 0.028 * q.toque, sy = 1 - g * 0.04 * q.toque;
    // respiração curta
    const resp = 0.012 * Math.sin(2 * Math.PI * 2.4 * t + 0.4);
    sx += resp * 0.6;
    sy -= resp;
    // medo: tremor fino enquanto o Claude se aproxima
    const medo = M.entre(t, T.avanca + 0.04, T.avanca + 0.16) * (1 - M.entre(t, T.choque - 0.02, T.choque));
    bx += medo * 2.4 * Math.sin(2 * Math.PI * 17 * t);
    rot += medo * 0.8 * Math.sin(2 * Math.PI * 13 * t + 0.5);
    // impacto: amassa do lado da pancada e a cabeça vai para trás (congelado durante o hit-stop)
    if (t >= T.choque) {
      sx *= 0.86;
      sy *= 1.05;
      rot -= 8;
      bx -= 6;
    }
    return noChao(bx, alt, rot, sx, sy);
  }

  // ChatGPT em qualquer instante
  function poseGpt(t) {
    if (t < T.solta) return gptChao(t);
    if (t < T.pouso) {
      // projétil: gravidade no y, arrasto no x e no giro (normalizados para chegar exatamente no pouso)
      const tau = t - T.solta;
      const V = K.voo;
      const ex = (1 - Math.exp(-V.kx * tau)) / (1 - Math.exp(-V.kx * V.dur));
      const er = (1 - Math.exp(-V.kr * tau)) / (1 - Math.exp(-V.kr * V.dur));
      const cx = V.x0 + (V.x1 - V.x0) * ex;
      const cy = V.y0 + V.vy * tau + 0.5 * V.g * tau * tau;
      const rot = V.r0 + (V.r1 - V.r0) * er;
      // o amassado do soco volta como borracha
      const m = 1 - M.mola(tau, MOLA(0.16, 0.55));
      return { cx, cy, rot, sx: 1 + (V.sx0 - 1) * m, sy: 1 + (V.sy0 - 1) * m, lado: LADO };
    }
    // no chão de novo: bate (amassa), quica baixo, fica tonto (balança sobre as quinas) e tomba de costas
    const d = t - T.pouso;
    let rot = K.voo.r1 + 360 + (0 - (K.voo.r1 + 360)) * M.mola(d, MOLA(0.1)); // o canto bate e o ícone assenta reto
    // tonto: uma ida e volta lenta sobre as quinas, morrendo até o tombo
    const tt = t - T.tonto;
    if (tt > 0) rot += 8.5 * Math.sin((2 * Math.PI * tt) / 0.24) * (1 - M.clamp(tt / (T.tomba - T.tonto)));
    const amassa = 1 - M.mola(d, MOLA(0.2, 0.5));
    const sy = 1 - 0.2 * amassa;
    const sx = 1 + 0.12 * amassa;
    const alt = pulo(t, T.pouso + 0.03, 0.1, 13);
    if (t < T.tomba) return noChao(X.gptQueda, alt, rot, sx, sy);
    // tombo: cai de costas em volta da aresta de baixo (acelera como prancha), bate e repica pouco
    let fi;
    if (t < T.deita) fi = 90 * acelera((t - T.tomba) / (T.deita - T.tomba));
    else fi = 90 - 9 * Math.sin(Math.PI * M.clamp((t - T.deita) / 0.12));
    const em = noChao(X.gptQueda, 0, 0); // centro equivalente em pé (para o desfoque de movimento comparar)
    return { deita: fi, bx: X.gptQueda, lado: LADO, cx: em.cx, cy: em.cy, rot: 0, sx: 1, sy: 1 };
  }

  // Claude em qualquer instante (na arena; a saída para o palco é tratada à parte)
  function poseClaude(t) {
    let bx = trilha(t, K.clX);
    let rot = trilha(t, K.clRot);
    let sx = trilha(t, K.clSx);
    let sy = trilha(t, K.clSy);
    let alt;
    if (t < T.solta) alt = trilha(t, K.clAlt);
    else if (t < T.clPousa) {
      const tau = t - T.solta;
      alt = K.clAlt0 + K.clVy * tau - 0.5 * K.voo.g * tau * tau;
    } else alt = 0;
    alt += pulo(t, T.pouso + 0.02, 0.14, 11); // o chão treme quando o ChatGPT cai
    alt += pulo(t, T.deita + 0.01, 0.11, 6);
    // encarada
    const enc = 1 - M.clamp(M.mola(t - T.empurra, MOLA(0.1)));
    bx += enc * 3.4 * Math.sin(2 * Math.PI * 8.6 * t); // em fase com o ChatGPT: o par balança, não se atravessa
    rot += enc * 0.9 * Math.sin(2 * Math.PI * 5.7 * t + 2.3);
    // guarda: quica mais devagar e mais baixo (calmo), fora de fase
    const g = M.ease.meio(M.entre(t, T.empurra + 0.22, T.empurra + 0.42)) * (1 - M.ease.meio(M.entre(t, T.prepara - 0.06, T.prepara + 0.06)));
    const q = guarda(t, 0.56, 0.31, 10);
    alt += g * q.alt;
    sx += g * 0.022 * q.toque;
    sy -= g * 0.032 * q.toque;
    const resp = 0.014 * Math.sin(2 * Math.PI * 1.6 * t + 2.0);
    sx += resp * 0.6;
    sy -= resp;
    // aterrissagem do golpe: amassa e volta
    if (t >= T.clPousa) {
      const a = 1 - M.mola(t - T.clPousa, MOLA(0.22, 0.6));
      sy -= 0.12 * a;
      sx += 0.08 * a;
    }
    return noChao(bx, alt, rot, sx, sy);
  }

  // Câmera da arena: aproxima devagar enquanto a tensão cresce (guarda → golpe), dá um soco de zoom no impacto,
  // treme (decai) e volta a 1 depois do nocaute. Na saída já é a identidade: coordenadas da arena = tela.
  // Devolve tela = k · arena + (tx, ty).
  function camera(t) {
    const calma = 1 - M.entre(t, T.sai - 0.12, T.sai);
    let dx = 0, dy = 0;
    for (const [t0, amp, dec, f1, f2b] of K.tremores) {
      const tau = t - t0;
      if (tau < 0) continue;
      const env = amp * Math.exp(-tau / dec) * calma;
      dx += env * Math.sin(2 * Math.PI * f1 * tau + 0.9);
      dy += env * 0.75 * Math.sin(2 * Math.PI * f2b * tau + 2.2);
    }
    // aproximação lenta em volta do meio da luta (C) e soco em volta do ponto de contato (P)
    const kp = 1 + 0.045 * M.ease.meio(M.entre(t, 0.7, 3.0)) * (1 - M.ease.meio(M.entre(t, T.pouso + 0.2, T.sai - 0.06)));
    const tau = t - T.choque;
    const kh = 1 + (tau >= 0 ? 0.05 * Math.exp(-tau / 0.11) * calma : 0);
    const C = { x: 540, y: 600 }, P = K.pontoChoque;
    const tx = P.x * (1 - kh) + kh * C.x * (1 - kp) + dx;
    const ty = P.y * (1 - kh) + kh * C.y * (1 - kp) + dy;
    return { k: kh * kp, tx, ty };
  }

  // ------------------------------------------------------------------ desenho (canvas)
  function sprite(img, px) {
    const c = document.createElement("canvas");
    c.width = c.height = px;
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.drawImage(img, 0, 0, px, px);
    g.globalCompositeOperation = "destination-in";
    g.fill(new Path2D(canto(px, px, CANTO * px)));
    return c;
  }
  function preparaSprites() {
    const px = Math.ceil(LADO * 1.3 * dpr);
    sprites = { gpt: sprite(IMGS.gpt, px), claude: sprite(IMGS.claude, px) };
  }

  // Ícone deitando de costas: faixas horizontais projetadas com perspectiva (câmera em x 540, acima do chão)
  function desenhaDeitado(g, spr, p) {
    const N = 60;
    const c = Math.cos(p.deita * RAD), s = Math.sin(p.deita * RAD);
    const proj = (v) => {
      const k = CAM.d / (CAM.d + v * s);
      return { y: CHAO - CAM.h + (CAM.h - v * c) * k, k };
    };
    const sw = spr.width, sh = spr.height;
    for (let i = 0; i < N; i++) {
      const a = proj((i / N) * p.lado), b = proj(((i + 1) / N) * p.lado);
      const k = (a.k + b.k) / 2;
      const w = p.lado * k;
      const cx = 540 + (p.bx - 540) * k;
      g.drawImage(spr, 0, sh * (1 - (i + 1) / N), sw, sh / N, cx - w / 2, b.y, w, a.y - b.y + 0.6);
    }
  }
  function desenhaPose(g, spr, p) {
    if (p.deita > 0.01) return desenhaDeitado(g, spr, p);
    g.save();
    g.translate(p.cx, p.cy);
    g.rotate(p.rot * RAD);
    g.scale(p.sx, p.sy);
    g.drawImage(spr, -p.lado / 2, -p.lado / 2, p.lado, p.lado);
    g.restore();
  }
  // Sombra de contato no chão (some com a altura)
  function sombra(g, p, forca = 1) {
    let x, larg, alt, a;
    if (p.deita > 0.01) {
      const k = CAM.d / (CAM.d + p.lado * Math.sin(p.deita * RAD));
      x = 540 + (p.bx - 540) * (1 + k) / 2;
      larg = p.lado * 1.02;
      alt = 26 + 60 * Math.sin(p.deita * RAD);
      a = 0.62;
      g.save();
      g.filter = `blur(${f2(12 * dpr)}px)`;
      g.fillStyle = `rgba(0,0,0,${f4(a * forca)})`;
      g.beginPath();
      g.ellipse(x, CHAO - alt * 0.42, larg / 2, alt / 2, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return;
    }
    const h = Math.max(0, CHAO - (p.cy + noChaoE(p)));
    x = p.cx;
    larg = p.lado * p.sx * M.lerp(0.92, 0.55, M.clamp(h / 420));
    alt = 30 * M.lerp(1, 0.6, M.clamp(h / 420));
    a = 0.6 * M.lerp(1, 0.15, M.clamp(h / 380));
    g.save();
    g.filter = `blur(${f2(M.lerp(10, 22, M.clamp(h / 380)) * dpr)}px)`;
    g.fillStyle = `rgba(0,0,0,${f4(a * forca)})`;
    g.beginPath();
    g.ellipse(x, CHAO + 4, larg / 2, alt / 2, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  function noChaoE(p) {
    const r = CANTO * p.lado;
    const ax = (p.lado / 2) * p.sx - r, ay = (p.lado / 2) * p.sy - r;
    const c = Math.abs(Math.cos(p.rot * RAD)), s = Math.abs(Math.sin(p.rot * RAD));
    return ay * c + ax * s + r;
  }

  // Lutador com desfoque de movimento: amostras dentro do obturador (à frente do quadro), somadas
  // quanto a pose anda dentro do obturador (px): decide quantas amostras o desfoque de movimento precisa
  function deslocamento(a, b) {
    const dd = Math.abs((a.deita || 0) - (b.deita || 0)) * RAD * a.lado * 1.2;
    const dc = Math.hypot(a.cx - b.cx, a.cy - b.cy);
    const dr = Math.abs(a.rot - b.rot) * RAD * a.lado * 0.72;
    const ds = (Math.abs(a.sx - b.sx) + Math.abs(a.sy - b.sy)) * a.lado * 0.5;
    const d = dd + dc + dr + ds;
    return Number.isFinite(d) ? d : 0;
  }
  function desenhaLutador(spr, pose, t, alfa, p0 = pose(t)) {
    const p1 = pose(t + OBTURADOR);
    const n = Math.max(1, Math.min(24, Math.ceil(deslocamento(p0, p1) / 3.5)));
    if (n === 1) {
      ctx.globalAlpha = alfa;
      desenhaPose(ctx, spr, p0);
      ctx.globalAlpha = 1;
      return;
    }
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, tmp.width, tmp.height);
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.globalCompositeOperation = "lighter";
    tctx.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) {
      const p = pose(t + ((i + 0.5) / n) * OBTURADOR);
      if (p.deita > 0.01) {
        // faixas sobrepostas não podem somar: cada amostra do tombo vai antes para uma tela própria
        t2ctx.setTransform(1, 0, 0, 1, 0, 0);
        t2ctx.clearRect(0, 0, tmp2.width, tmp2.height);
        t2ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        desenhaDeitado(t2ctx, spr, p);
        tctx.setTransform(1, 0, 0, 1, 0, 0);
        tctx.drawImage(tmp2, 0, 0);
        tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else desenhaPose(tctx, spr, p);
    }
    tctx.globalAlpha = 1;
    tctx.globalCompositeOperation = "source-over";
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = alfa;
    ctx.drawImage(tmp, 0, 0);
    ctx.restore();
  }

  // Faísca do impacto (três quadros): núcleo branco e um feixe de pontas finas e afiadas, de comprimentos variados,
  // que se esticam e se soltam para fora. Branco chapado: nítido, sem brilho nem halo.
  const RAIOS = (() => {
    const r = M.aleatorio(7741);
    return Array.from({ length: 12 }, (_, i) => ({
      ang: (i / 12) * Math.PI * 2 + (r() - 0.5) * 0.35,
      k: 0.5 + 0.5 * r(),
      w: 0.75 + 0.5 * r(),
    }));
  })();
  function faisca(t) {
    const d = t - T.choque;
    if (d < 0 || d > 0.1) return;
    const u = M.clamp(d / 0.1);
    const ab = M.ease.saida(u);
    const P = K.pontoChoque;
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.fillStyle = "#ffffff";
    ctx.globalAlpha = 1 - acelera(M.clamp((u - 0.45) / 0.55));
    for (const R of RAIOS) {
      const alinhado = Math.max(0, Math.cos(R.ang - K.direcaoGolpe));
      const L = R.k * M.lerp(140, 230, ab) * (1 + 0.3 * alinhado);
      const solta = M.clamp((u - 0.45) / 0.55);
      const r0 = L * 0.65 * solta * solta; // a ponta só se solta do centro no último quadro
      const b = R.w * M.lerp(24, 8, u);
      const c = Math.cos(R.ang), s = Math.sin(R.ang);
      ctx.beginPath();
      ctx.moveTo(c * r0 - s * b * 0.5, s * r0 + c * b * 0.5);
      ctx.lineTo(c * L, s * L);
      ctx.lineTo(c * r0 + s * b * 0.5, s * r0 - c * b * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    const rc = 44 * (1 - M.clamp(u / 0.55));
    if (rc > 0.5) {
      ctx.beginPath();
      ctx.arc(0, 0, rc, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ título: deslocamento de cada linha
  function deslocTitulo(t, i) {
    const lado = i === 0 ? +1 : -1; // 1ª linha vem da direita (canto do Claude), 2ª da esquerda (canto do ChatGPT)
    const ini = i === 0 ? -0.22 : -0.1; // quadro 0: a 1ª linha já se lê; a 2ª ainda desliza (legível em ~0,2 s)
    let x = lado * 1180 * (1 - M.mola(t - ini, M.MOLA.agil));
    const s0 = T.sai + (i === 0 ? 0 : 0.03);
    x += lado * 1180 * acelera(M.entre(t, s0, s0 + 0.26));
    return x;
  }

  M.cena("gancho", {
    z: 30,
    init(raiz) {
      raizEl = raiz;
      // ---- tempos, das palavras (deixas do roteiro conferem)
      const w = (p, n) => M.acha(p, n);
      T.empurra = w("exatamente").ini; // 0,42
      T.finta = w("isso").ini - 0.08; // 1,52
      T.prepara = w("claude").ini - 0.08; // 2,16: chega preparado em «Claude» (2,24)
      T.avanca = w("dá").ini - 0.06; // 2,40: chega na distância de golpe ~2,62
      T.arma = w("um").ini - 0.06; // 2,76
      T.choque = w("pau").ini; // 3,06
      T.golpe = T.choque - 0.07; // 2,99: arranque do golpe
      T.solta = T.choque + 0.065; // fim do hit-stop (quadros 3,067 e 3,100 parados)
      T.sai = w("presta").ini - 0.04; // 4,26
      // T.pouso, T.tonto, T.tomba, T.deita e T.vitoria saem da física do voo (abaixo)

      // ---- posições
      X.gptEncara = 370; // testa com testa em x 540 (inclinados 7°)
      X.clEncara = 710;
      X.gptGuarda = 330;
      X.clGuarda = 796;
      X.gptMedo = 318;
      X.clPerto = 666;
      X.gptQueda = 192;
      X.clVitoria = 612;

      // ---- trilhas do ChatGPT
      K.gptX = [
        [0, X.gptEncara],
        [T.empurra, X.gptGuarda - 40, MOLA(0.3, 0.78)], // é empurrado para trás com um pulinho...
        [T.empurra + 0.32, X.gptGuarda, MOLA(0.42, 0.9)], // ...e volta para a frente, abusado
        [T.finta, X.gptGuarda + 46, MOLA(0.14)],
        [T.finta + 0.19, X.gptGuarda, MOLA(0.3, 0.84)],
        [T.prepara, X.gptGuarda - 10, MOLA(0.3)],
        [T.avanca + 0.04, X.gptMedo, MOLA(0.22)],
      ];
      K.gptRot = [
        [0, 7],
        [T.empurra, -6, MOLA(0.2)],
        [T.empurra + 0.2, 0, MOLA(0.34, 0.75)],
        [T.finta, 8, MOLA(0.13)],
        [T.finta + 0.19, 0, MOLA(0.3, 0.8)],
        [T.prepara, -3, MOLA(0.3)],
        [T.avanca + 0.04, -9, MOLA(0.22, 0.85)],
      ];

      // ---- voo do ChatGPT: sai da pose de contato, sobe até o ápice, cai e encosta o canto no chão.
      // Gravidade fixa (a mesma do pulo do Claude); o instante do pouso sai da física.
      const pg = gptChao(T.choque + 0.001);
      const g = 6000;
      const r1 = pg.rot - 351; // uma volta para trás; chega a −8° (mod 90): bate de quina e assenta
      const pouso = noChao(X.gptQueda, 0, r1 + 360, 1, 1);
      const apice = CHAO - 282; // centro no ápice: arco diagonal de nocaute (sobe ~115 px enquanto voa ~105 px para trás)
      const h1 = pg.cy - apice, h2 = pouso.cy - apice;
      const dur = Math.sqrt((2 * h1) / g) + Math.sqrt((2 * h2) / g);
      K.voo = {
        x0: pg.cx, y0: pg.cy, r0: pg.rot, sx0: pg.sx, sy0: pg.sy,
        x1: pouso.cx, r1, dur, g, vy: -Math.sqrt(2 * g * h1),
        kx: 3.2, kr: 1.7,
      };
      T.pouso = T.solta + dur; // 3,52, logo no começo de «ChatGPT» (3,50)
      T.tonto = T.pouso + 0.13;
      T.tomba = T.pouso + 0.34;
      T.deita = T.tomba + 0.13;
      T.vitoria = T.pouso - 0.2;

      // ---- trilhas do Claude (antes e depois do golpe)
      const dg = T.choque - T.golpe;
      K.clAlt = [[0, 0], [T.golpe, 44, DUR(dg, acelera)]];
      K.clAlt0 = 44;
      K.clVy = 520;
      // a pose de contato define onde o golpe termina: a borda esquerda do Claude encosta na borda direita do
      // ChatGPT amassado (calculado com as próprias poses)
      K.clX = [
        [0, X.clEncara],
        [T.empurra, X.clGuarda, MOLA(0.46, 0.7)],
        [T.prepara, X.clGuarda + 34, MOLA(0.22)],
        [T.avanca, X.clPerto, MOLA(0.26, 0.8)],
        [T.arma, X.clPerto + 30, MOLA(0.2)],
        [T.golpe, 0, DUR(dg, acelera)], // alvo provisório; ajustado abaixo
        [T.solta, 0, MOLA(0.16)],
        [T.solta + 0.2, X.clVitoria, MOLA(0.42, 0.9)],
      ];
      K.clRot = [
        [0, -7],
        [T.empurra, 0, MOLA(0.34, 0.72)],
        [T.prepara, 10, MOLA(0.2)],
        [T.avanca, -11, MOLA(0.16, 0.8)],
        [T.avanca + 0.18, -3, MOLA(0.24, 0.9)],
        [T.arma, 14, MOLA(0.18)],
        [T.golpe, -18, DUR(dg, acelera)],
        [T.solta, -7, MOLA(0.16)],
        [T.solta + 0.24, 0, MOLA(0.24, 0.8)],
        [T.vitoria, 2.5, MOLA(0.5)],
      ];
      K.clSx = [
        [0, 1],
        [T.prepara, 1.06, MOLA(0.2)],
        [T.avanca, 1.1, MOLA(0.1)],
        [T.avanca + 0.16, 1, MOLA(0.22, 0.8)],
        [T.arma, 1.05, MOLA(0.18)],
        [T.golpe, 1.09, DUR(dg, acelera)],
        [T.choque, 1.03, DUR(0.001)], // o canto que bate amassa
        [T.solta, 1, MOLA(0.2, 0.7)],
        [T.vitoria, 1.035, MOLA(0.5)],
      ];
      K.clSy = [
        [0, 1],
        [T.prepara, 0.92, MOLA(0.2)],
        [T.avanca, 0.95, MOLA(0.1)],
        [T.avanca + 0.16, 1, MOLA(0.22, 0.8)],
        [T.arma, 0.91, MOLA(0.18)],
        [T.golpe, 0.97, DUR(dg, acelera)],
        [T.solta, 1, MOLA(0.2, 0.7)],
        [T.vitoria, 1.035, MOLA(0.5)],
      ];

      // ---- contato: acha o x do Claude no choque para a borda dele tocar a do ChatGPT (sobreposição de 6 px)
      const direitaGpt = extremoX(pg, +1);
      const iGolpe = K.clX.findIndex((c) => c[0] === T.golpe);
      K.clX[iGolpe][1] = 0;
      K.clX[iGolpe + 1][1] = 0;
      // com o alvo 0 a pose fica deslocada de uma constante; resolve em uma passada (o resto já assentou)
      T.clPousa = Infinity;
      const semAlvo = poseClaude(T.choque + 0.001);
      const esquerda0 = extremoX(semAlvo, -1);
      const alvo = direitaGpt - 6 - esquerda0; // base do Claude no choque
      K.clX[iGolpe][1] = alvo;
      K.clX[iGolpe + 1][1] = alvo - 24; // segue o golpe
      // confere e corrige o resíduo (as molas anteriores ainda não assentaram 100%)
      for (let k = 0; k < 3; k++) {
        const pc = poseClaude(T.choque + 0.001);
        const erro = extremoX(pc, -1) - (direitaGpt - 6);
        K.clX[iGolpe][1] -= erro;
        K.clX[iGolpe + 1][1] -= erro;
      }
      const pc = poseClaude(T.choque + 0.001);
      // ponto de contato: na borda, à altura da cabeça do ChatGPT (onde o canto do Claude entra)
      K.pontoChoque = { x: direitaGpt - 2, y: Math.max(pg.cy - 70, pc.cy - 60) };
      K.direcaoGolpe = Math.atan2(-0.55, -1); // para a esquerda e para cima

      // Claude: mesma gravidade; sobe com o golpe e volta ao chão
      const disc = K.clVy * K.clVy + 2 * g * K.clAlt0;
      T.clPousa = T.solta + (K.clVy + Math.sqrt(disc)) / g;

      // ---- tremores da câmera: [t0, amplitude px, decaimento s, freq x, freq y]
      K.tremores = [
        [T.choque, 24, 0.1, 11.3, 13.7],
        [T.pouso, 8, 0.07, 12.1, 10.3],
        [T.deita, 5, 0.06, 13.3, 11.1],
      ];

      // ---- DOM
      dpr = window.devicePixelRatio || 1;
      raiz.innerHTML = `
        <svg class="gb-filtros" aria-hidden="true">
          <filter id="gb-borrao-0" x="-20%" y="0" width="140%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>
          <filter id="gb-borrao-1" x="-20%" y="0" width="140%" height="100%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>
        </svg>
        <div class="gb-arena">
          <div class="gb-camera"><div class="gb-fundo"></div></div>
        </div>
        <div class="gb-hud">
          <div class="gb-nome gb-nome--gpt">ChatGPT</div>
          <div class="gb-nome gb-nome--claude">Claude</div>
          <div class="gb-barra gb-barra--gpt"><i class="gb-dano"></i><i class="gb-vida"></i></div>
          <div class="gb-barra gb-barra--claude"><i class="gb-vida"></i></div>
        </div>
        <div class="gb-arena">
          <div class="gb-camera"><canvas class="gb-lutadores"></canvas></div>
        </div>
        <div class="gb-titulo">
          <div class="gb-linha">O <em>Claude</em> dá um pau</div>
          <div class="gb-linha">no ChatGPT</div>
        </div>`;
      const $ = (s) => raiz.querySelector(s);
      // duas camadas com a mesma câmera: o fundo fica atrás do placar e os lutadores passam por cima dele
      arenaEl = [...raiz.querySelectorAll(".gb-arena")];
      cameraEl = [...raiz.querySelectorAll(".gb-camera")];
      fundoEl = $(".gb-fundo");
      canvas = $(".gb-lutadores");
      canvas.width = Math.round(1080 * dpr);
      canvas.height = Math.round(960 * dpr);
      ctx = canvas.getContext("2d");
      tmp = document.createElement("canvas");
      tmp.width = canvas.width;
      tmp.height = canvas.height;
      tctx = tmp.getContext("2d");
      tmp2 = document.createElement("canvas");
      tmp2.width = canvas.width;
      tmp2.height = canvas.height;
      t2ctx = tmp2.getContext("2d");
      for (const g2 of [ctx, tctx, t2ctx]) g2.imageSmoothingQuality = "high";

      hudEl = $(".gb-hud");
      nomeGpt = $(".gb-nome--gpt");
      barraGpt = $(".gb-barra--gpt");
      vidaGpt = $(".gb-barra--gpt .gb-vida");
      danoGpt = $(".gb-barra--gpt .gb-dano");
      vidaClaude = $(".gb-barra--claude .gb-vida");

      tituloEl = $(".gb-titulo");
      linhas = [...raiz.querySelectorAll(".gb-linha")].map((el) => ({ el, w: el.offsetWidth, h: el.offsetHeight }));
      borroes = [0, 1].map((i) => raiz.querySelector(`#gb-borrao-${i} feGaussianBlur`));
      const y2 = TITULO.base - linhas[1].h;
      const y1 = y2 - TITULO.gap - linhas[0].h;
      linhas[0].x = (1080 - linhas[0].w) / 2;
      linhas[0].y = y1;
      linhas[1].x = (1080 - linhas[1].w) / 2;
      linhas[1].y = y2;
      if (linhas[0].w > 980) console.warn(`gancho: 1ª linha do título larga demais (${linhas[0].w} px)`);
      // só leitura, para conferência (tempos, posições e a pose do Claude na passagem para a cena "claudecode")
      M.ganchoB = { T, X, K, linhas: linhas.map((l) => ({ x: l.x, y: l.y, w: l.w, h: l.h })), poseClaude: (t) => poseFinal(t) };
    },

    update(t, L) {
      const ativo = t >= -0.5 && t < FIM;
      raizEl.style.display = ativo ? "" : "none";
      if (!ativo) return;
      if (!sprites) preparaSprites();
      const lay = L || M.layout(t);

      // ---- saída: título para os lados, placar e arena somem, o Claude vai para o palco
      const sai = M.ease.meio(M.entre(t, T.sai + 0.04, T.sai + 0.34));
      // tudo o que é meu fica atrás da janela do vídeo quando ela sobe (4,40–4,63)
      const corte = Math.max(0, 960 - lay.quadro.y);
      const clip = corte > 0.5 ? `inset(0px 0px ${f2(corte)}px 0px)` : "";
      for (const el of arenaEl) el.style.clipPath = clip;
      tituloEl.style.clipPath = corte > 0.5 ? `inset(0px 0px ${f2(corte + 40)}px 0px)` : "";

      // ---- câmera
      const cam = camera(t);
      const tc = `translate(${f2(cam.tx)}px, ${f2(cam.ty)}px) scale(${f4(cam.k)})`;
      for (const el of cameraEl) el.style.transform = tc;
      fundoEl.style.opacity = f4(1 - sai);

      // ---- lutadores
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // o ChatGPT nocauteado some antes do fundo: não fica boiando sobre o vídeo desfocado
      const alfaGpt = 1 - M.ease.meio(M.entre(t, T.sai, T.sai + 0.18));
      const pGpt = poseGpt(t), pClaude = poseFinal(t);
      sombra(ctx, pGpt, alfaGpt); // as duas sombras antes dos dois ícones: nenhuma pinta por cima do outro
      sombra(ctx, pClaude, 1 - sai);
      desenhaLutador(sprites.gpt, poseGpt, t, alfaGpt, pGpt);
      desenhaLutador(sprites.claude, poseFinal, t, 1, pClaude);
      faisca(t);

      // ---- placar
      const entraHud = M.ease.saida(M.entre(t, -0.3, 0.06));
      const saiHud = M.ease.meio(M.entre(t, T.sai, T.sai + 0.2));
      hudEl.style.opacity = f4(entraHud * (1 - saiHud));
      hudEl.style.transform = `translateY(${f2(-18 * (1 - entraHud) - 16 * saiHud)}px)`;
      const enche = M.ease.saida(M.entre(t, -0.3, 0.16));
      const d = t - T.choque;
      const vida = d < 0 ? enche : 0;
      const rastro = d < 0 ? enche : 1 - M.ease.meio(M.entre(t, T.choque + 0.16, T.choque + 0.52));
      vidaGpt.style.width = f2(420 * vida) + "px";
      danoGpt.style.width = f2(420 * rastro) + "px";
      danoGpt.style.visibility = d < 0 ? "hidden" : "visible";
      vidaClaude.style.width = f2(420 * enche) + "px";
      const solavanco = d >= 0 ? 9 * Math.exp(-d / 0.08) * Math.sin(2 * Math.PI * 15 * d + 1.2) : 0;
      barraGpt.style.transform = `translateX(${f2(solavanco)}px)`;
      nomeGpt.style.transform = `translateX(${f2(solavanco * 0.6)}px)`;
      nomeGpt.style.opacity = f4(M.lerp(1, 0.5, M.ease.meio(M.entre(t, T.choque + 0.3, T.choque + 0.6))));

      // ---- título
      linhas.forEach((l, i) => {
        const x = deslocTitulo(t, i);
        const v = Math.abs(deslocTitulo(t + 1 / 120, i) - deslocTitulo(t - 1 / 120, i)); // px por meio quadro
        const sigma = Math.min(24, v / 3);
        l.el.style.transform = `translate(${f2(l.x + x)}px, ${f2(l.y)}px)`;
        if (sigma > 0.35) {
          borroes[i].setAttribute("stdDeviation", `${f2(sigma)} 0`);
          l.el.style.filter = `url(#gb-borrao-${i})`;
        } else l.el.style.filter = "";
        const fora = Math.abs(x) > 1150;
        l.el.style.visibility = fora ? "hidden" : "visible";
      });
    },
  });

  // Claude: na arena até a saída; depois sobe para o centro da zona do palco e chega exato em 4,95
  function poseFinal(t) {
    const p = poseClaude(t);
    if (t <= T.sai) return p;
    const q = M.clamp(M.mola(t - T.sai, MOLA(0.42)) / M.mola(4.9 - T.sai, MOLA(0.42)));
    // a câmera da arena já está parada (identidade) a partir de T.sai: coordenadas da arena = tela
    const lado = M.lerp(p.lado * Math.sqrt(p.sx * p.sy), FINAL.lado, q);
    return {
      cx: M.lerp(p.cx, FINAL.cx, q),
      cy: M.lerp(p.cy, FINAL.cy, q),
      rot: M.lerp(p.rot, 0, q),
      sx: M.lerp(p.sx / Math.sqrt(p.sx * p.sy), 1, q),
      sy: M.lerp(p.sy / Math.sqrt(p.sx * p.sy), 1, q),
      lado,
    };
  }
})();
