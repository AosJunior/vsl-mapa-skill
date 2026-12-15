// Cena "gancho", versão A (0,00 a 4,95 s, tela dividida): luta de videogame com acabamento Apple.
// Fala: «É exatamente por isso que o Claude dá um pau no ChatGPT, presta atenção.»
//
// A metade de cima é um ringue escuro em perspectiva (cordas finas, postes com o canto de cada lutador, holofote de
// cima, chão com reflexo discreto), com o HUD de jogo de luta em duas pílulas (ícone, nome e barra de vida) e os dois
// ícones oficiais como lutadores. O título desliza para a emenda e fica parado enquanto a luta acontece.
//   0,00…0,25    quadro 0 completo: luta montada e o título já inteiro e legível, terminando de deslizar (linha 1 da
//                direita, linha 2 da esquerda, 40 px); as barras de vida terminam de encher (começo de round).
//   0,36…1,04    o ChatGPT ataca (jab); o Claude esquiva para trás.
//   1,26…2,18    o ChatGPT dá um bote rasante para cima dele; o Claude recua; o ChatGPT cai curto e volta.
//   2,24 «Claude» antecipação: o Claude se agacha e recua.
//   2,46 «dá»     arrancada: avança e para perto, derrapando.
//   2,84 «um»     arma o golpe.
//   3,0667 «pau»  IMPACTO: 3 quadros parados (hit-stop), clarão no contato, tremor de 0,4 s, a barra do ChatGPT zera
//                 com o rastro de dano.
//   3,13…3,88    o ChatGPT é arremessado para o fundo do ringue, à esquerda, girando; bate no chão em 3,45, quica e
//                 tomba de costas (deitado em 3,88). O Claude pula de volta para o seu canto e pousa em 3,42.
//   3,27→3,41    «no»: o K.O. bate na tela com mola, no vão entre os dois (nada encosta nele).
//   3,50…4,14    quadro de capa: K.O. parado, ChatGPT no chão à esquerda, Claude de pé à direita, título embaixo.
//   4,26 «presta» tudo sai (K.O., HUD e título; o ringue sai de foco e some) e o Claude vai para o centro da zona do
//                 palco: em 4,95 está em (540, 504), 200×200, canto de 44,8 px, sem giro, opaco e com a sombra do
//                 ícone da cena seguinte. Dali a cena "claudecode" o abre (elemento compartilhado).
// Tudo é função pura de t: nada de transição CSS, timer ou aleatório.
(() => {
  const IMG = "/brutos/imagens/";
  const SRC_GPT = IMG + "icone-chatgpt.png";
  const SRC_CLAUDE = IMG + "icone-claude.png";
  M.precarrega(SRC_GPT, SRC_CLAUDE);
  // o K.O. usa SF Pro Display Black Italic, que o motor não pré-carrega: carrega aqui e mede só depois dela
  const fonteKO = document.fonts.load('italic 900 270px "SF Pro Display"').catch(() => console.error("gancho: fonte do K.O. não carregou"));

  const TAU = Math.PI * 2;
  const f2 = (v) => (Math.abs(v) < 0.005 ? "0" : v.toFixed(2));
  const f4 = (v) => v.toFixed(4);

  // ------------------------------------------------------------------ tempos
  const T_CONTATO = 92 / 30; // 3,0667: primeiro quadro de «pau» (3,06)
  const T_SOLTA = 94 / 30; // hit-stop: os quadros 92, 93 e 94 ficam parados no golpe
  const T_KO = 3.27; // o K.O. vem de longe e bate na tela em ~3,41 («no», 3,32–3,50)
  const T_SAI_KO = 4.14; // o K.O. se desfaz no fim de «ChatGPT» (4,16)
  const T_SAIDA = 4.26; // «presta» (4,30): HUD e título saem; o Claude parte para o centro
  const T_APAGA = 4.3; // o ringue se apaga e revela o fundo desfocado do palco
  const T_FIM = 4.95; // entrega ao "claudecode": a partir daqui esta cena some
  // centro da tinta do K.O.: no meio do vão entre o ChatGPT caído (borda direita ≈ 294) e o Claude no canto (≈ 746)
  const KO = { cx: 524, cy: 478 };

  // ------------------------------------------------------------------ câmera e ringue
  // Câmera de furo: olho em (540, 300), distância 1400 px. É a mesma perspectiva CSS do palco dos lutadores, então
  // o desenho do ringue e os ícones (inclusive o ChatGPT voando para o fundo e tombando no chão) batem.
  const CAM = { d: 1400, x: 540, y: 300 };
  const CHAO = 716; // chão na profundidade 0, onde os dois pisam
  const proj = (x, y, z) => {
    const k = CAM.d / (CAM.d + z);
    return { x: CAM.x + (x - CAM.x) * k, y: CAM.y + (y - CAM.y) * k, k };
  };
  const RINGUE = { x0: -20, x1: 1100, zFundo: 560, zFrente: -560, cordas: [118, 196, 274], poste: 300 };

  // ------------------------------------------------------------------ lutadores
  const S = 280; // lado na luta
  const S_FIM = 200; // lado do Claude na entrega
  const CANTO = 0.224; // raio do canto do ícone do iOS (fração do lado): 44,8 px em 200
  const N_GPT = S; // tamanho nativo dos elementos (o Claude nasce com 200 e cresce 1,4× na luta: na entrega fica 1:1)
  const N_CL = S_FIM;
  const ALVO = { x: 540, y: 504 }; // centro da zona do palco
  const SOMBRA_ICONE = [[22, 34, 0.32], [4, 10, 0.14]]; // a mesma do ícone na cena "claudecode" (dy, desfoque, alfa)

  // ponto mais baixo de um quadrado de canto arredondado de lado V girado `graus`, medido do centro
  const baixo = (V, graus) => {
    const r = CANTO * V, h = V / 2 - r, a = (graus * Math.PI) / 180;
    return h * (Math.abs(Math.sin(a)) + Math.abs(Math.cos(a))) + r;
  };
  // ponto extremo em x (lado +1 direita, −1 esquerda) do mesmo quadrado, girado e escalado, relativo ao centro
  function extremoX(V, graus, sx, sy, lado) {
    const r = CANTO * V, h = V / 2 - r, a = (graus * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    let melhor = -Infinity, pt = null;
    for (let i = 0; i < 720; i++) {
      const th = (i / 720) * TAU;
      const qx = Math.cos(th) >= 0 ? h : -h, qy = Math.sin(th) >= 0 ? h : -h;
      const bx = (qx + r * Math.cos(th)) * sx, by = (qy + r * Math.sin(th)) * sy;
      const x = bx * c - by * s, y = bx * s + by * c;
      if (lado * x > melhor) { melhor = lado * x; pt = { x, y }; }
    }
    return pt;
  }

  // ------------------------------------------------------------------ curvas
  const E = {
    lin: (u) => u,
    meio: M.ease.meio,
    sai: M.ease.saida, // chega desacelerando
    entra2: (u) => u * u, // acelera até o contato
    arranca: M.bezier(0.7, 0, 0.18, 1), // arrancada: segura, dispara e assenta
    // mola no trecho, normalizada para chegar exatamente no valor do quadro-chave
    mola: (resposta, amortecimento) => (u, dur) =>
      M.mola(u * dur, { resposta, amortecimento }) / M.mola(dur, { resposta, amortecimento }),
  };
  // Trilha de quadros-chave: [[t, v], [t, v, curva], ...]; a curva vale para o trecho que chega naquele quadro.
  const trilha = (t, ks) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 1; i < ks.length; i++) {
      const b = ks[i];
      if (t < b[0]) {
        const a = ks[i - 1];
        const dur = b[0] - a[0];
        return a[1] + (b[1] - a[1]) * (b[2] || E.meio)((t - a[0]) / dur, dur);
      }
    }
    return ks[ks.length - 1][1];
  };
  const arco = (t, t0, t1, h) => (t > t0 && t < t1 ? 4 * h * ((t - t0) / (t1 - t0)) * (1 - (t - t0) / (t1 - t0)) : 0);
  // guarda viva: pulinho na ponta dos pés, balanço curto e respiração, cada lutador no seu ritmo
  const guarda = (t, f, fase, fb, faseB) => {
    const b = 0.5 - 0.5 * Math.cos(TAU * f * t + fase); // 0 no chão, 1 no alto
    return {
      lift: 7 * b,
      x: 6 * Math.sin(TAU * fb * t + faseB),
      rz: 1.3 * Math.sin(TAU * f * 0.5 * t + fase + 0.7),
      sy: -0.022 * Math.pow(1 - b, 8), // amassa um tico ao tocar o chão
    };
  };

  // ------------------------------------------------------------------ o golpe (geometria do contato)
  // No quadro do contato o ChatGPT (x 300, inclinado 4°) está amassado (0,92 × 1,05) e o Claude chega subindo
  // (30 px), inclinado −14°, com a quina de cima encostando nele: o x do Claude sai da conta, não do olho.
  const GPT_X = 300;
  const GOLPE_GPT = { rz: 4, sx: 0.92, sy: 1.05 };
  const GOLPE_CL = { rz: -14, sy: 0.95, estica: -0.04, lift: 30 };
  GOLPE_CL.sx = 1 + (1 - GOLPE_CL.sy) * 0.6 + GOLPE_CL.estica;
  const dirGPT = extremoX(S, GOLPE_GPT.rz, GOLPE_GPT.sx, GOLPE_GPT.sy, 1);
  const esqCL = extremoX(S, GOLPE_CL.rz, GOLPE_CL.sx, GOLPE_CL.sy, -1);
  const X_CL_GOLPE = GPT_X + dirGPT.x - esqCL.x;
  const cyGPT0 = CHAO - baixo(S, GOLPE_GPT.rz) * GOLPE_GPT.sy;
  const cyCL0 = CHAO - GOLPE_CL.lift - baixo(S, GOLPE_CL.rz) * GOLPE_CL.sy;
  const CONTATO = { x: GPT_X + dirGPT.x, y: (cyGPT0 + dirGPT.y + cyCL0 + esqCL.y) / 2 };

  // ------------------------------------------------------------------ coreografia (presa à fala)
  // ChatGPT (esquerda): jab em «exatamente», salto em «por isso», recua, leva o golpe em «pau».
  const GPT = {
    x: [[0, GPT_X], [0.36, GPT_X], [0.5, 280, E.sai], [0.6, 452, E.arranca], [1.04, GPT_X, E.mola(0.4, 0.82)],
      [1.26, GPT_X], [1.4, 288, E.sai], [1.72, 502, E.meio], [1.88, 514, E.sai], [2.18, GPT_X, E.meio],
      [2.5, GPT_X], [2.66, 286, E.sai], [3.0, GPT_X, E.meio]],
    // o salto é rasante (42 px, giro de 6°): mais alto ou mais inclinado, a quina passava por trás da pílula do HUD
    // (antes subia 118 px e entrava ~100 px atrás dela); assim o topo fica em y ≈ 370, 18 px abaixo do HUD
    rz: [[0, 4], [0.36, 4], [0.5, -6, E.sai], [0.6, 16, E.arranca], [1.04, 4, E.mola(0.4, 0.8)],
      [1.26, 4], [1.4, -5, E.sai], [1.58, 6, E.meio], [1.72, 4, E.meio], [1.88, 1, E.sai], [2.04, 7, E.meio],
      [2.18, 4, E.meio], [2.5, 4], [2.66, -4, E.sai], [3.0, GOLPE_GPT.rz, E.meio]],
    sy: [[0, 1], [0.36, 1], [0.5, 0.93, E.sai], [0.58, 1.03, E.meio], [0.82, 1, E.mola(0.3, 0.8)],
      [1.26, 1], [1.4, 0.87, E.sai], [1.47, 1.08, E.sai], [1.64, 1, E.meio], [1.72, 1], [1.77, 0.88, E.sai],
      [2.0, 1, E.mola(0.3, 0.75)], [2.5, 1], [2.66, 0.95, E.sai], [3.0, 1, E.meio]],
    w: [[0, 1], [0.34, 1], [0.42, 0.2, E.meio], [0.9, 0.2], [1.1, 1, E.meio], [1.24, 1], [1.32, 0, E.meio],
      [2.14, 0], [2.34, 1, E.meio], [2.78, 1], [2.94, 0, E.meio]],
  };
  // Claude (direita): esquiva, recua, se prepara em «Claude», avança em «dá», arma em «um», golpe em «pau».
  // Depois do golpe dá um pulo de volta para o seu canto e pousa em 3,42, junto com o K.O. batendo na tela.
  const X_VOLTA = 890; // parado ali, a borda esquerda fica ~40 px à direita do K.O. (nada encosta no K.O.)
  const T_VOLTA = 3.42;
  const CL = {
    x: [[0, 780], [0.46, 780], [0.58, 868, E.sai], [1.02, 780, E.mola(0.42, 0.85)], [1.4, 780], [1.56, 882, E.sai],
      [1.86, 882], [2.18, 792, E.meio], [2.22, 792], [2.4, 836, E.sai], [2.44, 836], [2.6, 676, E.arranca],
      [2.82, 690, E.mola(0.3, 0.72)], [2.84, 690], [2.96, 712, E.sai], [T_CONTATO, X_CL_GOLPE, E.entra2],
      [T_SOLTA, X_CL_GOLPE], [3.2, X_CL_GOLPE - 22, E.sai], [T_VOLTA, X_VOLTA + 8, E.meio], [3.72, X_VOLTA, E.mola(0.35, 0.8)]],
    lift: [[0, 0], [0.46, 0], [0.53, 9, E.sai], [0.64, 0, E.entra2], [1.4, 0], [1.48, 20, E.sai], [1.6, 0, E.entra2],
      [2.44, 0], [2.52, 8, E.sai], [2.6, 0, E.entra2], [2.96, 0], [T_CONTATO, GOLPE_CL.lift, E.entra2],
      [T_SOLTA, GOLPE_CL.lift], [3.2, 52, E.sai], [T_VOLTA, 0, E.entra2]],
    rz: [[0, -4], [0.46, -4], [0.58, 10, E.sai], [1.02, -4, E.mola(0.4, 0.8)], [1.4, -4], [1.56, 7, E.sai],
      [1.86, 7], [2.18, -4, E.meio], [2.22, -4], [2.4, 10, E.sai], [2.44, 10], [2.6, -12, E.arranca],
      [2.82, -3, E.mola(0.3, 0.7)], [2.84, -3], [2.96, 12, E.sai], [T_CONTATO, GOLPE_CL.rz, E.entra2],
      [T_SOLTA, GOLPE_CL.rz], [3.2, -20, E.sai], [T_VOLTA, 3, E.meio], [3.72, -2, E.mola(0.35, 0.75)]],
    sy: [[0, 1], [0.46, 1], [0.52, 1.03, E.sai], [0.66, 0.96, E.meio], [0.88, 1, E.mola(0.3, 0.75)], [1.4, 1],
      [1.46, 1.05, E.sai], [1.62, 0.93, E.meio], [1.82, 1, E.mola(0.3, 0.75)], [2.22, 1], [2.4, 0.9, E.sai],
      [2.44, 0.9], [2.52, 0.97, E.sai], [2.6, 1, E.meio], [2.65, 0.93, E.sai], [2.82, 1, E.mola(0.3, 0.7)],
      [2.84, 1], [2.96, 0.9, E.sai], [3.03, 1.04, E.entra2], [T_CONTATO, GOLPE_CL.sy, E.lin], [T_SOLTA, GOLPE_CL.sy],
      [3.2, 1.03, E.sai], [T_VOLTA, 0.88, E.entra2], [3.62, 1, E.mola(0.3, 0.7)]],
    estica: [[0, 0], [2.44, 0], [2.53, 0.08, E.sai], [2.62, 0, E.meio], [2.98, 0], [3.04, 0.07, E.entra2],
      [T_CONTATO, GOLPE_CL.estica, E.lin], [T_SOLTA, GOLPE_CL.estica], [3.22, 0, E.sai]],
    w: [[0, 1], [0.42, 1], [0.48, 0.2, E.meio], [0.92, 0.2], [1.12, 1, E.meio], [1.36, 1], [1.42, 0.2, E.meio],
      [1.9, 0.2], [2.1, 1, E.meio], [2.18, 1], [2.24, 0, E.meio], [3.5, 0], [3.82, 0.55, E.meio]],
  };

  // Arremesso do ChatGPT depois do hit-stop: vai para o fundo do ringue, à esquerda, num arco baixo e rápido,
  // girando uma volta; bate no chão com peso (desliza pouco), quica e tomba de costas (giro em X em torno da borda de
  // baixo), deitado no chão em perspectiva. Arco de 72 px: a quina não sobe na faixa do Instagram (y < 230) e só
  // raspa o HUD por 2 quadros, atrás do K.O. que chega. Pousa em 3,45, logo depois do K.O. (3,41) e do Claude
  // (3,42): um baque só, em «no». Em 3,50 a borda direita já está em x ≈ 310 e, parado, em ≈ 294: ~35 a 50 px
  // longe do pé do K. O giro é quase uniforme, ≤ 40° por quadro: acima de 45° o quadrado (simetria de 90°) e o
  // logo (60°) pareceriam girar ao contrário.
  const VOO = { vx: -430, vz: 330, V: 896, g: 5600, V2: 360, atrito: 14, giro: 0.4 };
  const T_VOO = (2 * VOO.V) / VOO.g; // 0,32 s no ar
  const T_QUIQUE = (2 * VOO.V2) / VOO.g; // 0,129 s
  const T_POUSA = T_SOLTA + T_VOO; // 3,453
  const T_POUSA2 = T_POUSA + T_QUIQUE; // 3,582
  const T_TOMBA = T_POUSA2 + 0.03;
  const DUR_TOMBA = 0.27;
  const T_DEITA = T_TOMBA + DUR_TOMBA; // 3,882: bate deitado no chão

  function pose(x, lift, z, rz, rx, sx, sy, V) {
    // o canto mais baixo encosta no chão (o ícone inclina sobre a quina, não afunda)
    const cy = CHAO - lift - baixo(V, rz) * sy;
    return { cx: x, cy, z, rz, rx, sx, sy, V, lift };
  }

  // pose = {cx, cy, z, rz, rx, sx, sy, V, lift}: centro em px (na profundidade z), giro no plano (rz) e tombo (rx)
  function poseGPT(t) {
    if (t < T_CONTATO) {
      const w = trilha(t, GPT.w);
      const g = guarda(t, 1.9, 0.4, 0.55, 1.2);
      const sy = trilha(t, GPT.sy) + w * g.sy;
      const rz = trilha(t, GPT.rz) + w * g.rz;
      const lift = arco(t, 1.4, 1.72, 42) + arco(t, 1.88, 2.18, 26) + w * g.lift;
      return pose(trilha(t, GPT.x) + w * g.x, lift, 0, rz, 0, 1 + (1 - sy) * 0.6, sy, S);
    }
    if (t < T_SOLTA) return pose(GPT_X, 0, 0, GOLPE_GPT.rz, 0, GOLPE_GPT.sx, GOLPE_GPT.sy, S); // amassado, parado
    const tau = t - T_SOLTA;
    if (tau < T_VOO) {
      const m = M.mola(tau, { resposta: 0.22, amortecimento: 0.6 });
      const rz = 4 - (364 * (1 - Math.exp(-VOO.giro * tau))) / (1 - Math.exp(-VOO.giro * T_VOO));
      const lift = VOO.V * tau - 0.5 * VOO.g * tau * tau;
      return pose(GPT_X + VOO.vx * tau, lift, VOO.vz * tau, rz, 0, M.lerp(GOLPE_GPT.sx, 1, m), M.lerp(GOLPE_GPT.sy, 1, m), S);
    }
    const u = tau - T_VOO;
    const desliza = (1 - Math.exp(-VOO.atrito * u)) / VOO.atrito;
    const x = GPT_X + VOO.vx * (T_VOO + desliza);
    const z = VOO.vz * (T_VOO + desliza);
    const lift = u < T_QUIQUE ? VOO.V2 * u - 0.5 * VOO.g * u * u : 0;
    let sy = 1 - 0.13 * Math.exp(-u / 0.04);
    if (u >= T_QUIQUE) sy -= 0.06 * Math.exp(-(u - T_QUIQUE) / 0.04);
    let rx = 0;
    if (t >= T_TOMBA && t < T_DEITA) rx = 90 * Math.pow((t - T_TOMBA) / DUR_TOMBA, 2);
    else if (t >= T_DEITA) {
      const v = t - T_DEITA;
      rx = v < 0.14 ? 90 - 9 * Math.sin((Math.PI * v) / 0.14) : 90;
    }
    return pose(x, lift, z, 0, rx, 1 + (1 - sy) * 0.6, sy, S);
  }

  // Claude: luta; a partir de «presta» vai para o centro da zona do palco (mola criticamente amortecida e
  // normalizada: chega exatamente no alvo em 4,95, já parado)
  const MOLA_ALVO = { resposta: 0.5, amortecimento: 1 }; // chega no fim de «atenção» (4,92), sem sobra de velocidade
  const ida = (t) => (t <= T_SAIDA ? 0 : Math.min(1, M.mola(t - T_SAIDA, MOLA_ALVO) / M.mola(T_FIM - T_SAIDA, MOLA_ALVO)));
  function poseClaude(t) {
    const q = ida(t);
    const w = trilha(t, CL.w) * (1 - M.clamp(q * 1.6));
    const g = guarda(t, 1.7, 2.3, 0.5, 3.0);
    const sy = trilha(t, CL.sy) + w * g.sy;
    const rz = trilha(t, CL.rz) + w * g.rz;
    const p = pose(trilha(t, CL.x) + w * g.x, trilha(t, CL.lift) + w * g.lift, 0, rz, 0,
      1 + (1 - sy) * 0.6 + trilha(t, CL.estica), sy, S);
    if (q <= 0) return p;
    // da guarda ao alvo, num arco curto para cima; tamanho, giro e escala chegam juntos
    const cx = M.lerp(p.cx, ALVO.x, q);
    const cy = M.lerp(p.cy, ALVO.y, q) - 30 * Math.sin(Math.PI * q);
    const V = M.lerp(S, S_FIM, q);
    return { cx, cy, z: 0, rz: M.lerp(p.rz, 0, q), rx: 0, sx: M.lerp(p.sx, 1, q), sy: M.lerp(p.sy, 1, q), V, lift: CHAO - (cy + V / 2) };
  }
  const naTela = (p) => proj(p.cx, p.cy, p.z);

  // ------------------------------------------------------------------ tremor e câmera
  const tremor = (t, t0, amp, decai, fase) => {
    const u = t - t0;
    if (u < 0 || u > decai * 10) return [0, 0];
    const a = amp * Math.exp(-u / decai);
    return [
      a * (0.62 * Math.sin(TAU * 13 * u + fase) + 0.38 * Math.sin(TAU * 21.7 * u + fase * 1.9 + 0.4)),
      a * (0.62 * Math.sin(TAU * 10.3 * u + fase * 1.3 + 1.7) + 0.38 * Math.sin(TAU * 17.9 * u + fase * 0.6 + 2.2)),
    ];
  };
  function camera(t) {
    const tr = [
      tremor(t, T_CONTATO, 26, 0.11, 1.3), // o golpe: decai em ~0,4 s
      tremor(t, T_KO + 0.143, 9, 0.07, 0.5), // o K.O. bate na tela
      tremor(t, T_POUSA, 5, 0.06, 2.1), // o ChatGPT cai
      tremor(t, T_DEITA, 8, 0.07, 0.9), // o ChatGPT bate deitado
    ];
    let sx = 0, sy = 0;
    for (const [a, b] of tr) { sx += a; sy += b; }
    const push = 1 + 0.05 * (1 - M.mola(t + 0.25, { resposta: 1.0, amortecimento: 1 })); // aproximação lenta da abertura
    const uP = t - T_CONTATO;
    const soco = uP >= 0 ? 1 + 0.045 * Math.exp(-uP / 0.16) : 1; // zoom curto no golpe, centrado no contato
    const O = { x: 540, y: 560 };
    return {
      s: soco * push,
      tx: CONTATO.x * (1 - soco) + soco * O.x * (1 - push) + sx,
      ty: CONTATO.y * (1 - soco) + soco * O.y * (1 - push) + sy,
      tremor: [sx, sy],
    };
  }

  // ------------------------------------------------------------------ desenho do ringue (SVG, coordenadas da tela)
  function ringueSVG() {
    const R = RINGUE;
    const P = (x, y, z) => proj(x, y, z);
    const pt = (p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    const bl = P(R.x0, CHAO, R.zFundo), br = P(R.x1, CHAO, R.zFundo);
    const fl = P(R.x0, CHAO, R.zFrente), fr = P(R.x1, CHAO, R.zFrente);
    const fundo = [], estrutura = [];
    fundo.push(`<rect x="-120" y="-120" width="1320" height="1200" fill="#09090b"/>`);
    // cone do holofote: névoa fina do alto até o chão
    fundo.push(`<polygon class="gca-cone" points="488,-120 592,-120 ${540 + 470},${CHAO + 10} ${540 - 470},${CHAO + 10}" fill="url(#gca-cone)" filter="url(#gca-cone-borra)"/>`);
    // lona do ringue e a poça de luz
    fundo.push(`<polygon points="${pt(bl)} ${pt(br)} ${pt(fr)} ${pt(fl)}" fill="url(#gca-lona)"/>`);
    fundo.push(`<ellipse class="gca-poca" cx="540" cy="${CHAO - 8}" rx="520" ry="140" fill="url(#gca-poca)"/>`);
    fundo.push(`<line x1="${bl.x.toFixed(1)}" y1="${bl.y.toFixed(1)}" x2="${br.x.toFixed(1)}" y2="${br.y.toFixed(1)}" stroke="rgba(255,255,255,0.1)" stroke-width="2"/>`);
    // postes do fundo e protetores de canto (esquerda: o canto do ChatGPT, branco; direita: o do Claude, laranja)
    for (const [x, cor] of [[R.x0, "#ececf0"], [R.x1, "#d97757"]]) {
      const base = P(x, CHAO, R.zFundo), topo = P(x, CHAO - R.poste, R.zFundo);
      const lp = 18 * base.k;
      estrutura.push(`<rect x="${(base.x - lp / 2).toFixed(1)}" y="${topo.y.toFixed(1)}" width="${lp.toFixed(1)}" height="${(base.y - topo.y).toFixed(1)}" rx="${(lp / 2).toFixed(1)}" fill="url(#gca-metal)"/>`);
      const a = P(x, CHAO - R.cordas[0] + 26, R.zFundo), b = P(x, CHAO - R.cordas[2] - 26, R.zFundo);
      const lc = 38 * base.k;
      estrutura.push(`<rect x="${(base.x - lc / 2).toFixed(1)}" y="${b.y.toFixed(1)}" width="${lc.toFixed(1)}" height="${(a.y - b.y).toFixed(1)}" rx="${(lc / 2).toFixed(1)}" fill="${cor}"/>`);
      estrutura.push(`<rect x="${(base.x - lc / 2).toFixed(1)}" y="${b.y.toFixed(1)}" width="${lc.toFixed(1)}" height="${(a.y - b.y).toFixed(1)}" rx="${(lc / 2).toFixed(1)}" fill="url(#gca-almofada)"/>`);
    }
    // cordas: as de trás (horizontais) e as laterais, que vêm do fundo para a câmera e engrossam com a perspectiva
    const corda = (A, B, eA, eB, cor) => {
      const dx = B.x - A.x, dy = B.y - A.y, n = Math.hypot(dx, dy) || 1;
      const nx = -dy / n, ny = dx / n;
      const q = [
        [A.x + (nx * eA) / 2, A.y + (ny * eA) / 2], [B.x + (nx * eB) / 2, B.y + (ny * eB) / 2],
        [B.x - (nx * eB) / 2, B.y - (ny * eB) / 2], [A.x - (nx * eA) / 2, A.y - (ny * eA) / 2],
      ];
      return `<polygon points="${q.map((v) => v[0].toFixed(1) + "," + v[1].toFixed(1)).join(" ")}" fill="${cor}"/>`;
    };
    for (const H of R.cordas) {
      for (const x of [R.x0, R.x1]) {
        const A = P(x, CHAO - H, R.zFundo), B = P(x, CHAO - H, R.zFrente);
        estrutura.push(corda(A, B, 6 * A.k, 6 * B.k, "url(#gca-corda-lado)"));
      }
      const a = P(R.x0, CHAO - H, R.zFundo), b = P(R.x1, CHAO - H, R.zFundo);
      estrutura.push(corda(a, b, 6.5 * a.k, 6.5 * b.k, "url(#gca-corda-fundo)"));
      // brilho fino em cima da corda (luz do holofote)
      estrutura.push(`<line x1="${a.x.toFixed(1)}" y1="${(a.y - 1.4 * a.k).toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${(b.y - 1.4 * b.k).toFixed(1)}" stroke="url(#gca-corda-brilho)" stroke-width="${(1.6 * a.k).toFixed(2)}"/>`);
    }

    const defs = `
      <defs>
        <linearGradient id="gca-lona" x1="0" y1="${bl.y.toFixed(1)}" x2="0" y2="${fl.y.toFixed(1)}" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#202024"/><stop offset="0.5" stop-color="#17171a"/><stop offset="1" stop-color="#0c0c0e"/>
        </linearGradient>
        <radialGradient id="gca-poca" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#fff" stop-opacity="0.2"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="gca-metal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#2a2a2d"/><stop offset="0.45" stop-color="#6a6a70"/><stop offset="1" stop-color="#1c1c1f"/>
        </linearGradient>
        <linearGradient id="gca-almofada" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#000" stop-opacity="0.38"/><stop offset="0.42" stop-color="#fff" stop-opacity="0.16"/><stop offset="1" stop-color="#000" stop-opacity="0.46"/>
        </linearGradient>
        <linearGradient id="gca-corda-fundo" x1="${bl.x.toFixed(1)}" y1="0" x2="${br.x.toFixed(1)}" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#7a7a80"/><stop offset="0.5" stop-color="#c9c9cf"/><stop offset="1" stop-color="#7a7a80"/>
        </linearGradient>
        <linearGradient id="gca-corda-brilho" x1="${bl.x.toFixed(1)}" y1="0" x2="${br.x.toFixed(1)}" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="gca-corda-lado" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#6c6c72"/><stop offset="1" stop-color="#6c6c72"/>
        </linearGradient>
        <linearGradient id="gca-cone" x1="0" y1="-120" x2="0" y2="${CHAO}" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#fff" stop-opacity="0.13"/><stop offset="0.6" stop-color="#fff" stop-opacity="0.05"/><stop offset="1" stop-color="#fff" stop-opacity="0.03"/>
        </linearGradient>
        <filter id="gca-cone-borra" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="30"/></filter>
        <filter id="gca-foco" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.1"/></filter>
        <radialGradient id="gca-vinheta" cx="540" cy="520" r="780" gradientUnits="userSpaceOnUse">
          <stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.6"/>
        </radialGradient>
      </defs>`;
    // a estrutura do fundo fica um tico fora de foco (o foco está nos lutadores)
    return defs + fundo.join("") + `<g filter="url(#gca-foco)">${estrutura.join("")}</g>` +
      `<rect x="-120" y="-120" width="1320" height="1200" fill="url(#gca-vinheta)"/>`;
  }

  // estrela do golpe: raios finos e afiados, mais longos na direção do arremesso (para a esquerda e para cima)
  function estrelaSVG() {
    const raios = [
      [172, 380, 17], [148, 290, 14], [198, 300, 14], [124, 230, 12], [222, 220, 12], [100, 170, 10], [250, 168, 10],
      [26, 150, 9], [-30, 140, 9], [62, 120, 8], [-76, 118, 8],
    ];
    return raios
      .map(([ang, L, w]) => {
        const a = (ang * Math.PI) / 180;
        const ux = Math.cos(a), uy = -Math.sin(a), px = -uy, py = ux;
        const pts = [[px * w, py * w], [ux * L, uy * L], [-px * w, -py * w], [-ux * w * 1.5, -uy * w * 1.5]];
        return `<polygon points="${pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="#fff"/>`;
      })
      .join("");
  }

  // ------------------------------------------------------------------ montagem
  let raizEl;
  const el = {};
  const fe = {}; // filtros de rastro de movimento
  const med = {};

  const icone = (cls, src, n, extra) => `
    <div class="${cls}" style="width:${n}px;height:${n}px"><div class="gca-giro" style="width:${n}px;height:${n}px">
      <div class="gca-mascara"><img src="${src}" alt="" decoding="sync">${extra || ""}</div>
    </div></div>`;

  M.cena("gancho", {
    z: 30,
    init(raiz) {
      raizEl = raiz;
      const filtro = (id, folga = 30) =>
        `<filter id="${id}" x="-${folga}%" y="-${folga + 10}%" width="${100 + 2 * folga}%" height="${120 + 2 * folga}%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 0"/></filter>`;
      const hud = (lado, nome, src) => `
        <div class="gca-hud gca-hud-${lado}">
          <div class="gca-hud-icone"><div class="gca-mascara"><img src="${src}" alt="" decoding="sync"></div></div>
          <div class="gca-hud-col">
            <div class="gca-hud-nome">${nome}</div>
            <div class="gca-barra"><div class="gca-barra-dano"></div><div class="gca-barra-vida"></div><div class="gca-barra-brilho"></div></div>
          </div>
        </div>`;
      raiz.innerHTML = `
        <svg class="gca-defs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
          ${filtro("gca-mb-t1")}${filtro("gca-mb-t2")}${filtro("gca-mb-gpt", 50)}${filtro("gca-mb-cl", 50)}
        </defs></svg>
        <div class="gca-arena">
          <div class="gca-mundo">
            <svg class="gca-ringue" viewBox="-120 -120 1320 1200" width="1320" height="1200">${ringueSVG()}</svg>
            <div class="gca-palco3d">
              ${icone("gca-reflexo gca-ref-gpt", SRC_GPT, N_GPT)}
              ${icone("gca-reflexo gca-ref-cl", SRC_CLAUDE, N_CL)}
              <div class="gca-sombra gca-sombra-gpt"></div>
              <div class="gca-sombra gca-sombra-cl"></div>
              ${icone("gca-lutador gca-gpt", SRC_GPT, N_GPT, '<div class="gca-luz"></div><div class="gca-branco"></div>')}
              ${icone("gca-lutador gca-cl", SRC_CLAUDE, N_CL, '<div class="gca-luz"></div>')}
            </div>
            <div class="gca-luzgolpe"></div>
            <svg class="gca-fx" viewBox="0 0 1080 960" width="1080" height="960">
              <circle class="gca-onda" cx="${CONTATO.x.toFixed(1)}" cy="${CONTATO.y.toFixed(1)}" r="40" fill="none" stroke="#fff"/>
              <g class="gca-estrela">${estrelaSVG()}<circle class="gca-nucleo" cx="0" cy="0" r="60" fill="#fff"/></g>
            </svg>
          </div>
        </div>
        ${hud("e", "ChatGPT", SRC_GPT)}
        ${hud("d", "Claude", SRC_CLAUDE)}
        <div class="gca-ko">K.O.</div>
        <div class="gca-titulo">
          <div class="gca-linha gca-l1">O <span class="gca-claude">Claude</span> dá um pau<span class="gca-sonda"></span></div>
          <div class="gca-linha gca-l2">no ChatGPT<span class="gca-sonda"></span></div>
        </div>`;
      const q = (s) => raiz.querySelector(s);
      Object.assign(el, {
        arena: q(".gca-arena"),
        mundo: q(".gca-mundo"),
        ringue: q(".gca-ringue"),
        cone: q(".gca-cone"),
        poca: q(".gca-poca"),
        gpt: q(".gca-gpt"),
        gptGiro: q(".gca-gpt .gca-giro"),
        gptMascara: q(".gca-gpt .gca-mascara"),
        gptBranco: q(".gca-gpt .gca-branco"),
        cl: q(".gca-cl"),
        clGiro: q(".gca-cl .gca-giro"),
        clLuz: q(".gca-cl .gca-luz"),
        refGpt: q(".gca-ref-gpt"),
        refGptGiro: q(".gca-ref-gpt .gca-giro"),
        refCl: q(".gca-ref-cl"),
        refClGiro: q(".gca-ref-cl .gca-giro"),
        sombraGpt: q(".gca-sombra-gpt"),
        sombraCl: q(".gca-sombra-cl"),
        luzGolpe: q(".gca-luzgolpe"),
        fx: q(".gca-fx"),
        onda: q(".gca-onda"),
        estrela: q(".gca-estrela"),
        nucleo: q(".gca-nucleo"),
        hudE: q(".gca-hud-e"),
        hudD: q(".gca-hud-d"),
        nomeE: q(".gca-hud-e .gca-hud-nome"),
        iconeE: q(".gca-hud-e .gca-hud-icone"),
        vidaE: q(".gca-hud-e .gca-barra-vida"),
        danoE: q(".gca-hud-e .gca-barra-dano"),
        brilhoE: q(".gca-hud-e .gca-barra-brilho"),
        vidaD: q(".gca-hud-d .gca-barra-vida"),
        danoD: q(".gca-hud-d .gca-barra-dano"),
        ko: q(".gca-ko"),
        titulo: q(".gca-titulo"),
        l1: q(".gca-l1"),
        l2: q(".gca-l2"),
      });
      for (const id of ["gca-mb-t1", "gca-mb-t2", "gca-mb-gpt", "gca-mb-cl"]) fe[id] = raiz.querySelector(`#${id} feGaussianBlur`);
      // os reflexos ficam no lugar de quem refletem; o giro deles é espelhado
      for (const g of [el.refGptGiro, el.refClGiro]) g.classList.add("gca-espelho");
      // a luz do golpe nasce no ponto de contato
      el.luzGolpe.style.background = `radial-gradient(circle at ${CONTATO.x.toFixed(1)}px ${CONTATO.y.toFixed(1)}px, rgba(255,255,255,0.8) 0, rgba(255,255,255,0.34) 120px, rgba(255,255,255,0.1) 360px, rgba(255,255,255,0) 720px)`;

      // título: mede as linhas, ajusta o corpo para a linha 1 caber em 940 px e assenta a linha 2 na emenda
      const mede = (linha) => {
        const r = linha.getBoundingClientRect();
        return { w: r.width, base: linha.querySelector(".gca-sonda").getBoundingClientRect().top - r.top };
      };
      let a = mede(el.l1);
      const corpo = Math.min(106, (106 * 940) / a.w);
      el.l1.style.fontSize = el.l2.style.fontSize = corpo.toFixed(2) + "px";
      a = mede(el.l1);
      const b = mede(el.l2);
      const BASE2 = 952; // linha de base da linha 2: o título pousa na emenda (y 960), sem descer no rosto
      const ENTRELINHA = corpo * 1.04;
      med.l1 = { x: 540 - a.w / 2, y: BASE2 - ENTRELINHA - a.base, w: a.w };
      med.l2 = { x: 540 - b.w / 2, y: BASE2 - b.base, w: b.w };
      med.corpo = corpo;
      // K.O. no vão entre os dois lutadores parados, na altura das cabeças. Centra a TINTA (o itálico pende para a
      // direita e a caixa tem o espaçamento do fim), não a caixa; a escala do K.O. parte do centro da tinta.
      // Medido com a fonte certa: o motor espera as pré-cargas antes do primeiro quadro.
      const posicionaKO = () => {
        const rk = el.ko.getBoundingClientRect();
        const cs = getComputedStyle(el.ko);
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = `italic 900 ${cs.fontSize} "SF Pro Display"`;
        ctx.letterSpacing = cs.letterSpacing;
        const m = ctx.measureText(el.ko.textContent);
        const tintaX = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2; // centro da tinta, da origem do texto
        med.ko = { w: rk.width, h: rk.height, x: KO.cx - tintaX, y: KO.cy - rk.height / 2, tinta: [-m.actualBoundingBoxLeft, m.actualBoundingBoxRight] };
        el.ko.style.left = med.ko.x.toFixed(2) + "px";
        el.ko.style.top = med.ko.y.toFixed(2) + "px";
        el.ko.style.transformOrigin = `${tintaX.toFixed(2)}px 50%`;
      };
      M._precargas.push(fonteKO.then(posicionaKO));
      M.ganchoA = { med, CONTATO, X_CL_GOLPE, T: { T_CONTATO, T_SOLTA, T_KO, T_POUSA, T_POUSA2, T_TOMBA, T_DEITA, T_SAIDA, T_FIM }, poseClaude, poseGPT };
    },

    update(t, L) {
      const ativo = t < T_FIM;
      raizEl.style.display = ativo ? "" : "none";
      if (!ativo) return;

      // ---- câmera da arena (abertura, golpe, tremores)
      const cam = camera(t);
      el.mundo.style.transform = `translate(${f2(cam.tx)}px, ${f2(cam.ty)}px) scale(${f4(cam.s)})`;

      // ---- saída: o holofote apaga e o ringue sai de foco enquanto some (o foco fica só no Claude, que segue para o
      // centro); desfocado, ele se funde ao fundo desfocado do palco em vez de virar um fantasma de cordas sobre ele.
      // O vídeo que sobe na transformação do palco passa por cima.
      const apaga = E.meio(M.clamp((t - T_APAGA) / 0.26));
      const luzes = 1 - E.meio(M.clamp((t - (T_APAGA - 0.06)) / 0.2));
      el.ringue.style.opacity = f4(1 - apaga);
      el.ringue.style.filter = apaga > 0.002 ? `blur(${f2(16 * apaga)}px)` : "";
      el.cone.style.opacity = f4(luzes);
      el.poca.style.opacity = f4(luzes);
      const recorte = recorteDoQuadro(L || M.layout(t));
      el.arena.style.clipPath = recorte;
      el.titulo.style.clipPath = recorte;

      // ---- lutadores
      const pg = poseGPT(t), pc = poseClaude(t);
      const parado = t >= T_CONTATO && t < T_SOLTA; // hit-stop: quadros nítidos
      poeLutador(el.gpt, el.gptGiro, N_GPT, pg, parado ? [0, 0] : velocidade(poseGPT, t), "gca-mb-gpt", "");
      const q = ida(t);
      const sombraFim = E.meio(M.clamp((q - 0.25) / 0.6)); // a sombra do ícone da cena seguinte, chegando junto
      const ds = sombraFim > 0.002 ? SOMBRA_ICONE.map(([dy, b, a]) => `drop-shadow(0 ${f2(dy)}px ${f2(b)}px rgba(0,0,0,${f4(a * sombraFim)}))`).join(" ") : "";
      poeLutador(el.cl, el.clGiro, N_CL, pc, parado ? [0, 0] : velocidade(poseClaude, t), "gca-mb-cl", ds);
      // golpe: o ChatGPT fica branco no quadro do contato e volta (o "hit flash" dos jogos de luta)
      const u = t - T_CONTATO;
      el.gptBranco.style.opacity = f4(u >= 0 && u < 0.12 ? 0.9 * Math.exp(-u / 0.035) : 0);
      // nocauteado, escurece; some com o ringue (na máscara: na caixa achataria o tombo em 3D)
      const escurece = E.meio(M.clamp((t - T_DEITA) / 0.3));
      el.gptMascara.style.filter = [escurece > 0.001 ? `brightness(${f4(1 - 0.38 * escurece)})` : "",
        apaga > 0.002 ? `blur(${f2(10 * apaga)}px)` : ""].filter(Boolean).join(" ");
      el.gptMascara.style.opacity = f4(1 - apaga);
      // a luz do holofote sai do ícone do Claude antes da entrega (lá ele é o ícone puro)
      el.clLuz.style.opacity = f4(1 - M.clamp(q * 1.5));

      // reflexos e sombras (somem com o ringue e quando o lutador sai do chão)
      const tombo = M.clamp(pg.rx / 30);
      poeReflexo(el.refGpt, el.refGptGiro, N_GPT, pg, 0.16 * Math.exp(-Math.max(0, pg.lift) / 140) * (1 - tombo) * (1 - apaga));
      poeReflexo(el.refCl, el.refClGiro, N_CL, pc, 0.16 * Math.exp(-Math.max(0, pc.lift) / 140) * (1 - apaga) * (1 - M.clamp(q * 2)));
      poeSombra(el.sombraGpt, pg, (1 - 0.6 * M.clamp(pg.rx / 90)) * (1 - apaga));
      poeSombra(el.sombraCl, pc, (1 - apaga) * (1 - M.clamp(q * 2)));

      // ---- golpe: luz no contato, estrela, núcleo e onda
      if (u >= 0 && u < 0.42) {
        el.fx.style.display = "block";
        const e = M.clamp(u / 0.13);
        const oe = 1 - E.entra2(M.clamp((u - 0.05) / 0.1));
        el.estrela.setAttribute("transform", `translate(${CONTATO.x.toFixed(1)} ${CONTATO.y.toFixed(1)}) scale(${f4(0.8 + 0.42 * E.sai(e))})`);
        el.estrela.setAttribute("opacity", f4(oe));
        el.nucleo.setAttribute("r", f2(Math.max(0, 66 * (1 - E.sai(M.clamp(u / 0.13))))));
        const o = E.sai(M.clamp(u / 0.36));
        el.onda.setAttribute("r", f2(60 + 300 * o));
        el.onda.setAttribute("stroke-width", f2(2 + 18 * (1 - o)));
        el.onda.setAttribute("opacity", f4(0.95 * (1 - o)));
      } else el.fx.style.display = "none";
      const lg = u >= 0 ? Math.exp(-u / 0.045) : 0;
      el.luzGolpe.style.display = lg > 0.01 ? "block" : "none";
      el.luzGolpe.style.opacity = f4(lg);

      // ---- HUD: barras se enchem na abertura; a do ChatGPT zera no golpe e o rastro vermelho escoa depois
      // começo de round: as barras terminam de encher nos primeiros quadros; no quadro 0 já estão a ~98% (a 85%, o
      // quadro 0 parado lia como "os dois já apanharam")
      const enche = E.sai(M.clamp((t + 0.35) / 0.55));
      const vidaE = enche * (1 - E.sai(M.clamp(u / 0.1)));
      const danoE = enche * (1 - E.meio(M.clamp((t - 3.42) / 0.3)));
      barra(el.vidaE, vidaE, "e");
      barra(el.danoE, danoE, "e");
      barra(el.vidaD, enche, "d");
      barra(el.danoD, enche, "d");
      el.brilhoE.style.opacity = f4(u >= 0 ? 0.85 * Math.exp(-u / 0.05) : 0);
      const tremeHud = tremor(t, T_CONTATO, 9, 0.08, 0.3);
      const apagaNome = E.meio(M.clamp((t - 3.45) / 0.3));
      el.nomeE.style.opacity = f4(1 - 0.5 * apagaNome);
      el.iconeE.style.opacity = f4(1 - 0.5 * apagaNome);
      const sh = M.mola(t - T_SAIDA, M.MOLA.saida);
      const hudOp = 1 - sh;
      el.hudE.style.display = el.hudD.style.display = hudOp > 0.003 ? "flex" : "none";
      el.hudE.style.opacity = el.hudD.style.opacity = f4(hudOp);
      el.hudE.style.transform = `translate(${f2(tremeHud[0])}px, ${f2(tremeHud[1] * 0.4 - 26 * sh)}px)`;
      el.hudD.style.transform = `translateY(${f2(-26 * sh)}px)`;
      el.hudE.style.filter = el.hudD.style.filter = sh > 0.01 ? `blur(${f2(8 * sh)}px)` : "";

      // ---- K.O.: vem de longe e bate na tela com mola; no fim de «ChatGPT» se desfaz
      const pk = t - T_KO;
      if (pk > 0 && t < T_SAI_KO + 0.25) {
        const MK = { resposta: 0.3, amortecimento: 0.66 };
        const m = M.mola(pk, MK);
        const vm = (M.mola(pk + 1 / 240, MK) - M.mola(pk - 1 / 240, MK)) * 120;
        const sai = E.entra2(M.clamp((t - T_SAI_KO) / 0.2));
        const esc = (1.9 - 0.9 * m) * (1 + 0.12 * sai);
        const op = M.clamp(pk / 0.05) * (1 - sai);
        const borra = Math.min(8, Math.abs(vm) * 0.9 * 0.06) + 10 * sai;
        el.ko.style.display = op > 0.003 ? "block" : "none";
        el.ko.style.opacity = f4(op);
        el.ko.style.transform = `translate(${f2(cam.tremor[0] * 0.5)}px, ${f2(cam.tremor[1] * 0.5)}px) scale(${f4(esc)})`;
        el.ko.style.filter = borra > 0.3 ? `blur(${f2(borra)}px)` : "";
      } else el.ko.style.display = "none";

      // ---- título: desliza de lados opostos, pousa na emenda e sai pelo lado em que seguia
      const tremeTit = [cam.tremor[0] * 0.3, cam.tremor[1] * 0.3];
      poeLinha(el.l1, med.l1, x1(t) + tremeTit[0], tremeTit[1], (x1(t + 1 / 240) - x1(t - 1 / 240)) * 120, "gca-mb-t1", t > -0.2 && t < T_SAIDA + 0.25);
      poeLinha(el.l2, med.l2, x2(t) + tremeTit[0], tremeTit[1], (x2(t + 1 / 240) - x2(t - 1 / 240)) * 120, "gca-mb-t2", t > -0.17 && t < T_SAIDA + 0.28);
    },
  });

  // ------------------------------------------------------------------ peças do update
  // Título: no quadro 0 as duas linhas já estão inteiras e legíveis (o quadro 0 é a foto que aparece enquanto a
  // pessoa arrasta o feed), ainda deslizando de lados opostos: a linha 1 vem da direita, a 2 da esquerda, 40 px
  // fora do lugar e desacelerando (exponencial, sem quique), assentadas em ~0,25 s. A ~480 px/s no quadro 0 o
  // rastro fica em ~1,8 px: lê-se, e o "u" de "pau" fica a 31 px da borda. Antes, o deslize vinha de 1080 px e o
  // quadro 0 era um borrão cortado na borda.
  const TIT = { A: 40, w: 12 };
  const chega = (t) => TIT.A * Math.exp(-TIT.w * t);
  const x1 = (t) => chega(t) - E.entra2(M.clamp((t - T_SAIDA) / 0.22)) * 1250;
  const x2 = (t) => -chega(t) + E.entra2(M.clamp((t - (T_SAIDA + 0.03)) / 0.22)) * 1250;

  function velocidade(fn, t) {
    const a = naTela(fn(t - 1 / 240)), b = naTela(fn(t + 1 / 240));
    return [(b.x - a.x) * 120, (b.y - a.y) * 120];
  }

  // rastro de movimento: obturador de 120° a 30 qps (1/90 s), em px de tela; desvio ≈ comprimento / 3
  function rastro(id, vx, vy, max = 30) {
    const sx = Math.min(max, Math.abs(vx) / 90 / 3), sy = Math.min(max, Math.abs(vy) / 90 / 3);
    if (sx < 0.35 && sy < 0.35) return "";
    fe[id].setAttribute("stdDeviation", `${sx.toFixed(2)} ${sy.toFixed(2)}`);
    return `url(#${id})`;
  }

  function poeLutador(caixa, giro, N, p, vel, idFiltro, extra) {
    const k = p.V / N;
    const H = N * p.sy * k;
    caixa.style.transform = `translate3d(${f2(p.cx - N / 2)}px, ${f2(p.cy - N / 2)}px, ${f2(-p.z)}px)`;
    // o rastro só vale fora do tombo (com filtro a caixa não preserva o 3D)
    caixa.style.filter = [extra, p.rx > 0.01 ? "" : rastro(idFiltro, vel[0], vel[1])].filter(Boolean).join(" ");
    giro.style.transform =
      `rotateZ(${f2(p.rz)}deg)` +
      (p.rx > 0.01 ? ` translateY(${f2(H / 2)}px) rotateX(${f2(p.rx)}deg) translateY(${f2(-H / 2)}px)` : "") +
      ` scale(${f4(p.sx * k)}, ${f4(p.sy * k)})`;
  }

  function poeReflexo(caixa, giro, N, p, op) {
    if (op < 0.004) {
      caixa.style.display = "none";
      return;
    }
    caixa.style.display = "block";
    const k = p.V / N;
    const cy = 2 * CHAO - p.cy; // espelho no plano do chão, na mesma profundidade
    caixa.style.transform = `translate3d(${f2(p.cx - N / 2)}px, ${f2(cy - N / 2)}px, ${f2(-p.z)}px)`;
    caixa.style.opacity = f4(op);
    giro.style.transform = `rotateZ(${f2(-p.rz)}deg) scale(${f4(p.sx * k)}, ${f4(-p.sy * k)})`;
  }

  function poeSombra(sombra, p, op) {
    const P = proj(p.cx, CHAO, p.z);
    const alto = M.clamp(Math.max(0, p.lift) / 220);
    const w = p.V * 1.02 * P.k * (1 - 0.35 * alto);
    const h = 0.15 * p.V * P.k * (1 - 0.35 * alto);
    const o = op * (1 - 0.75 * alto);
    if (o < 0.004) {
      sombra.style.display = "none";
      return;
    }
    sombra.style.display = "block";
    sombra.style.opacity = f4(o);
    sombra.style.transform = `translate(${f2(P.x - 100)}px, ${f2(P.y - 22)}px) scale(${f4(w / 200)}, ${f4(h / 40)})`;
  }

  function barra(b, v, lado) {
    const resto = (1 - M.clamp(v)) * 100;
    b.style.clipPath = lado === "e" ? `inset(0 ${resto.toFixed(3)}% 0 0 round 10px)` : `inset(0 0 0 ${resto.toFixed(3)}% round 10px)`;
  }

  function poeLinha(linha, m, dx, dy, v, idFiltro, visivel) {
    if (!visivel) {
      linha.style.display = "none";
      return;
    }
    linha.style.display = "block";
    linha.style.transform = `translate(${f2(m.x + dx)}px, ${f2(m.y + dy)}px)`;
    linha.style.filter = rastro(idFiltro, v, 0, 34);
  }

  // A arena fica atrás do quadro do vídeo: quando a metade de baixo vira a janela do palco e sobe, o vídeo passa
  // por cima dela (recorte com a borda de cima e os cantos arredondados do quadro).
  function recorteDoQuadro(L) {
    const q = L.quadro;
    if (q.y >= 959.5) return "";
    const r = Math.min(q.r, q.w / 2);
    const p = [[0, 0], [1080, 0], [1080, 960], [Math.min(1080, q.x + q.w), 960], [q.x + q.w, q.y + r]];
    for (let k = 1; k <= 8; k++) {
      const a = (k / 8) * (Math.PI / 2);
      p.push([q.x + q.w - r + r * Math.cos(a), q.y + r - r * Math.sin(a)]);
    }
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI / 2 + (k / 8) * (Math.PI / 2);
      p.push([q.x + r + r * Math.cos(a), q.y + r - r * Math.sin(a)]);
    }
    p.push([Math.max(0, q.x), 960], [0, 960]);
    return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
  }
})();
