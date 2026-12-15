// Cena "apps" (20,55 a 24,05 s, no palco)
// «E a melhor parte é que eu não usei nenhum programa profissional para fazer isso. Eu só usei o Claude.»
// Em «programa» um dock de Liquid Glass entra com Final Cut Pro, After Effects, Premiere e DaVinci Resolve
// (ícones reais, nomes embaixo). Em «para fazer isso» os quatro perdem a cor e saem em cascata como um app
// removido no iOS; o dock se recolhe para o centro até virar um ícone, e esse ícone vira o Claude, que cresce
// e ganha o nome. Em «Claude» um toque discreto no ícone (pressiona e volta). Tudo é função pura de t.
//
// O conteúdo do palco fica atrás do quadro do vídeo (a mesma regra da legenda): quando o palco abre, o quadro
// desce e descobre o dock; quando fecha, sobe e cobre o que restar. Assim nada se sobrepõe ao vídeo em movimento.
(() => {
  const IMG = "/brutos/imagens/";
  // Ordem pensada para os nomes respirarem: o mais longo (DaVinci Resolve) fica na ponta, ao lado do mais curto,
  // e os dois da Adobe ficam juntos no meio. Saem da esquerda para a direita; o DaVinci é o último e vira o Claude.
  const APPS = [
    { nome: "Final Cut Pro", src: IMG + "icone-final-cut-pro.png", tipo: "mac" }, // corpo 824² em tela 1024²
    { nome: "After Effects", src: IMG + "icone-after-effects.svg", tipo: "ae" }, // 240×234 com canto próprio
    { nome: "Premiere", src: IMG + "icone-premiere.png", tipo: "ios" }, // quadrado cheio: leva a máscara do iOS
    { nome: "DaVinci Resolve", src: IMG + "icone-davinci-resolve.png", tipo: "mac" },
  ];
  const SRC_CLAUDE = IMG + "icone-claude.png";

  // geometria (px de 1080×1920). A zona de conteúdo vem do roteiro (y 236–772 desde 23/10) e tudo se centra nela.
  // Ícone de 176 px = 64 pt na tela do iPhone (o tamanho real de um ícone); nome em 32 px = 12 pt (o rótulo da Home).
  const S = 176; // ícone no dock
  const CANTO = 0.225; // raio do canto contínuo do ícone (fração do lado), igual ao grid da Apple
  const GAP_ICONE = 36; // folga mínima entre ícones (a do Dock do macOS, ~0,2 do lado)
  const GAP_NOMES = 18; // folga mínima entre dois nomes vizinhos
  const MARGEM_NOME = 22; // do nome da ponta até a borda reta do vidro
  const PAD_TOPO = 30, GAP_ROTULO = 10, ALT_ROTULO = 38, PAD_BASE = 30;
  const S_CLAUDE = 300; // o Claude, maior
  const GAP_NOME = 26;
  const ERGUE_CLAUDE = 4; // o grupo ícone + nome fica um pouco acima do centro geométrico (centro óptico)

  // deixas
  const DOCK_ENTRA = 20.6; // chega em «programa» (20,74), enquanto o quadro do vídeo desce e o descobre
  const ICONE_ENTRA = [20.64, 20.69, 20.74, 20.79]; // cascata de 50 ms
  const CINZA = 21.6; // perdem a cor em «para» (21,70)
  const SAI = [21.82, 21.9, 21.98, 22.06]; // removidos em cascata («fazer isso»)
  const CLAUDE_ENTRA = 22.14; // surge no lugar do último enquanto ele some; chega grande em «Eu só usei» (22,40)
  const CLAUDE_CRESCE = 22.24;
  const NOME_ENTRA = 22.42;
  const TOQUE = [23.46, 23.56]; // pressiona; solta (pico em «Claude», 23,54)
  const SAIDA = 23.84; // logo depois de «Claude.» (23,82); o palco fecha em 24,00
  // o toque abre o app: ao soltar o dedo o ícone cresce como um app abrindo no iPhone e se dissolve no vídeo,
  // que volta à tela cheia em «E se você gostou desse vídeo» (24,00): o app do Claude abre neste vídeo
  const ABRE = TOQUE[1];
  const MOLA_ABRE = { resposta: 0.45, amortecimento: 1 };
  const ESCALA_ABRE = 3.2;
  const ATIVA = [20.5, 24.35];

  const MOLA_REMOVE = { resposta: 0.3, amortecimento: 1 };
  const MOLA_CINZA = { resposta: 0.3, amortecimento: 1 };
  const MOLA_CRESCE = { resposta: 0.5, amortecimento: 0.86 };
  const MOLA_VIDRO_SOME = { resposta: 0.24, amortecimento: 1 };
  const MOLA_SAIDA = { resposta: 0.26, amortecimento: 1 }; // some antes de a legenda seguinte nascer no alto (24,07)

  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);

  // Retângulo de canto contínuo (o mesmo do UIBezierPath do iOS 7+ e do grid de ícones da Apple)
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

  // Ícone de app no lado s: máscara do iOS para os quadrados cheios; os de Mac já trazem forma e margem
  function montaIcone(app, s) {
    const el = document.createElement("div");
    el.className = "apps-icone";
    el.style.width = s + "px";
    el.style.height = s + "px";
    if (app.tipo === "mac") {
      const img = new Image();
      img.src = app.src;
      const k = s / 824; // corpo de 824 px na tela de 1024
      img.style.width = f2(1024 * k) + "px";
      img.style.height = f2(1024 * k) + "px";
      img.style.left = f2(-100 * k) + "px";
      img.style.top = f2(-100 * k) + "px";
      el.appendChild(img);
    } else {
      const m = document.createElement("div");
      m.className = "apps-mascara";
      m.style.clipPath = `path("${canto(s, s, CANTO * s)}")`;
      const img = new Image();
      img.src = app.src;
      if (app.tipo === "ae") {
        // o SVG tem 240×234 e canto próprio: o fundo da máscara repete o azul dele e o desenho fica centrado
        m.style.background = "#00005B";
        img.style.width = s + "px";
        img.style.height = f2((s * 234) / 240) + "px";
        img.style.left = "0px";
        img.style.top = f2((s - (s * 234) / 240) / 2) + "px";
      } else {
        img.style.width = s + "px";
        img.style.height = s + "px";
        img.style.left = "0px";
        img.style.top = "0px";
      }
      m.appendChild(img);
      el.appendChild(m);
    }
    return el;
  }

  // O quadro do vídeo passa por cima do conteúdo do palco. Fronteira do que fica visível, na tela: tudo menos a área
  // do quadro da borda de cima para baixo, com os cantos arredondados dele. Calculada uma vez por quadro.
  let fronteira = null; // pontos [x, y] na tela; cobre() decide se o elemento precisa ser recortado
  let topoQuadro = 1920;
  function calculaFronteira(q) {
    topoQuadro = q.y;
    const G = 4000; // além da tela; cobre() prende o polígono à caixa de cada elemento
    const r = Math.min(q.r, q.w / 2);
    const p = [[-G, -G], [1080 + G, -G], [1080 + G, 1920 + G], [q.x + q.w, 1920 + G], [q.x + q.w, q.y + r]];
    for (let k = 1; k <= 6; k++) {
      const a = (k / 6) * (Math.PI / 2); // canto de cima à direita
      p.push([q.x + q.w - r + r * Math.cos(a), q.y + r - r * Math.sin(a)]);
    }
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI / 2 + (k / 6) * (Math.PI / 2); // canto de cima à esquerda
      p.push([q.x + r + r * Math.cos(a), q.y + r - r * Math.sin(a)]);
    }
    p.push([q.x, 1920 + G], [-G, 1920 + G]);
    return p;
  }
  // Recorta o elemento pela fronteira. tx, ty = translate do elemento; w, h = caixa; e = escala; ox, oy = origem da
  // escala (px). O polígono fica preso à caixa do elemento com uma folga para a sombra (FOLGA): um polígono maior
  // que a tela, num elemento com backdrop-filter, estoura a superfície do compositor e o quadro sai preto em 1080.
  const FOLGA = 120;
  function cobre(el, tx, ty, w, h, e, ox, oy) {
    const k = Math.max(e, 1e-3);
    // só recorta se o topo do quadro passa acima da base do elemento na tela, contando a sombra (~90 px)
    if (!fronteira || topoQuadro > ty + oy + (h - oy) * k + 90) {
      el.style.clipPath = "";
      return;
    }
    const pts = fronteira.map(([X, Y]) => {
      const x = M.clamp(ox + (X - tx - ox) / k, -FOLGA, w + FOLGA);
      const y = M.clamp(oy + (Y - ty - oy) / k, -FOLGA, h + FOLGA);
      return `${f2(x)}px ${f2(y)}px`;
    });
    el.style.clipPath = `polygon(${pts.join(", ")})`;
  }

  let raizEl, vidro, claude, toque, nome;
  const icones = []; // {el, rotulo, larg}
  let CX = 540, CY = 0, CY_DOCK = 0, CY_CLAUDE = 0, BASE_NOME = 0;
  let PASSO = 0, PAD_X = 0, ALT_DOCK = 0, RAIO_DOCK = 0, LARG_NOME = 0;

  M.precarrega(APPS.map((a) => a.src), SRC_CLAUDE);

  M.cena("apps", {
    z: 20,
    init(raiz) {
      raizEl = raiz;
      const Z = M.roteiro.geometria.zona_conteudo; // {x:80, y:236, w:920, h:536}
      CX = Z.x + Z.w / 2;
      const CZ = Z.y + Z.h / 2;

      // largura dos nomes define o passo do dock (o nome mais longo cabe sem encostar no vizinho)
      const med = document.createElement("div");
      med.className = "apps-medidor";
      raiz.appendChild(med);
      const largs = APPS.map((a) => {
        med.textContent = a.nome;
        return med.getBoundingClientRect().width;
      });
      med.remove();
      // O vidro tem a largura da zona (a mesma dos cartões de perfil, gráfico e iMessage). O passo é o maior que
      // ainda deixa o nome da ponta a MARGEM_NOME da borda; nunca menor que o par de nomes vizinhos mais largo.
      let par = 0;
      for (let i = 0; i < largs.length - 1; i++) par = Math.max(par, largs[i] / 2 + largs[i + 1] / 2);
      const ponta = Math.max(largs[0], largs[largs.length - 1]);
      PASSO = Math.max(par + GAP_NOMES, S + GAP_ICONE, (Z.w - ponta - 2 * MARGEM_NOME) / 3);
      PAD_X = (Z.w - 3 * PASSO - S) / 2;
      ALT_DOCK = PAD_TOPO + S + GAP_ROTULO + ALT_ROTULO + PAD_BASE;
      CY_DOCK = CZ; // o dock no meio da zona
      CY = CY_DOCK - ALT_DOCK / 2 + PAD_TOPO + S / 2; // centro da fileira de ícones
      RAIO_DOCK = CANTO * S + PAD_TOPO + 4; // concêntrico com o canto dos ícones

      vidro = document.createElement("div");
      vidro.className = "apps-vidro";
      raiz.appendChild(vidro);

      APPS.forEach((a, i) => {
        const el = montaIcone(a, S);
        const rotulo = document.createElement("div");
        rotulo.className = "apps-rotulo";
        rotulo.textContent = a.nome;
        rotulo.style.width = f2(largs[i] + 4) + "px";
        raiz.append(el, rotulo);
        icones.push({ el, rotulo, larg: largs[i] + 4 });
      });

      claude = montaIcone({ src: SRC_CLAUDE, tipo: "ios" }, S_CLAUDE);
      claude.className = "apps-claude";
      toque = document.createElement("div");
      toque.className = "apps-claude-toque";
      toque.style.clipPath = `path("${canto(S_CLAUDE, S_CLAUDE, CANTO * S_CLAUDE)}")`;
      claude.appendChild(toque);
      nome = document.createElement("div");
      nome.className = "apps-claude-nome";
      nome.textContent = "Claude";
      // sonda de linha de base: o grupo ícone + nome se centra pelo que se vê (do topo do ícone à base do nome)
      const sonda = document.createElement("span");
      sonda.className = "apps-sonda";
      nome.appendChild(sonda);
      raiz.append(claude, nome);
      const rn = nome.getBoundingClientRect();
      BASE_NOME = sonda.getBoundingClientRect().top - rn.top;
      LARG_NOME = rn.width + 4;
      nome.style.width = f2(LARG_NOME) + "px";
      const altGrupo = S_CLAUDE + GAP_NOME + BASE_NOME;
      CY_CLAUDE = CZ - ERGUE_CLAUDE - altGrupo / 2 + S_CLAUDE / 2;
    },

    update(t, L) {
      const ativo = t >= ATIVA[0] && t <= ATIVA[1];
      raizEl.style.display = ativo ? "" : "none";
      if (!ativo) return;
      fronteira = calculaFronteira((L || M.layout(t)).quadro); // o quadro do vídeo cobre o que estiver atrás dele

      // --- presença de cada app no dock: 1 enquanto está, 0 depois de removido
      const rem = SAI.map((s) => M.mola(t - s, MOLA_REMOVE));
      const w = rem.map((r) => M.clamp(1 - r, 0, 1));
      const soma = w.reduce((a, b) => a + b, 0);
      const cinza = M.mola(t - CINZA, MOLA_CINZA);

      // --- vidro: entra com o dock; recolhe com os apps; vira um ícone no centro e se dissolve no Claude
      const pv = M.mola(t - DOCK_ENTRA, M.MOLA.agil);
      // 0 com algum app no dock; 1 quando o último saiu. O vidro termina de se recolher um pouco antes do último
      // app sumir, para já ter o tamanho do ícone quando o Claude aparece dentro dele.
      const u = M.clamp((1 - soma) * 1.35);
      const larguraSlots = Math.max(soma, 1) * PASSO - (PASSO - S) + 2 * PAD_X;
      const vw = M.lerp(larguraSlots, S * 0.97, u);
      const vh = M.lerp(ALT_DOCK, S * 0.97, u);
      const vcy = M.lerp(CY_DOCK, CY, u);
      const vr = M.lerp(RAIO_DOCK, CANTO * S * 0.97 * 1.18, u);
      // o vidro acompanha o Claude enquanto ele cresce, por trás dele, até sumir
      const cresce = M.mola(t - CLAUDE_CRESCE, MOLA_CRESCE);
      const kClaude = M.lerp(S / S_CLAUDE, 1, cresce);
      const someVidro = M.mola(t - (CLAUDE_ENTRA + 0.06), MOLA_VIDRO_SOME);
      const ev = M.lerp(1, (kClaude * S_CLAUDE) / S, M.clamp(u)); // o vidro já recolhido cresce junto, atrás do Claude
      const yClaude = M.lerp(CY, CY_CLAUDE, cresce);
      const ov = M.clamp(pv) * (1 - someVidro);
      if (ov <= 0.002) vidro.style.visibility = "hidden";
      else {
        vidro.style.visibility = "visible";
        vidro.style.opacity = f4(ov);
        vidro.style.width = f2(vw) + "px";
        vidro.style.height = f2(vh) + "px";
        vidro.style.borderRadius = f2(vr) + "px";
        const e = M.lerp(0.96, 1, pv) * ev;
        const dy = 24 * (1 - pv);
        const vy = M.lerp(vcy, yClaude, M.clamp(u) * cresce);
        const ty = vy - vh / 2 + dy;
        vidro.style.transform = `translate(${f2(CX - vw / 2)}px, ${f2(ty)}px) scale(${f4(e)})`;
        cobre(vidro, CX - vw / 2, ty, vw, vh, e, vw / 2, vh / 2);
      }

      // --- ícones e nomes
      let acum = 0;
      icones.forEach((ic, i) => {
        const cx = CX - (soma * PASSO) / 2 + (acum + w[i] / 2) * PASSO;
        acum += w[i];
        const pe = M.mola(t - ICONE_ENTRA[i], M.MOLA.agil);
        const r = rem[i];
        const escala = M.lerp(0.5, 1, pe) * (1 - r);
        const op = M.clamp(pe * 2) * (1 - M.ease.meio(M.mapa(r, 0.2, 0.75, 0, 1))) * (1 - 0.22 * cinza);
        const dy = 22 * (1 - pe); // cada ícone sobe um pouco ao entrar
        if (op <= 0.002 || escala <= 0.002) {
          ic.el.style.visibility = "hidden";
          ic.rotulo.style.visibility = "hidden";
          return;
        }
        ic.el.style.visibility = "visible";
        ic.el.style.opacity = f4(op);
        const ty = CY - S / 2 + dy;
        ic.el.style.transform = `translate(${f2(cx - S / 2)}px, ${f2(ty)}px) scale(${f4(escala)})`;
        ic.el.style.filter = cinza > 0.001 ? `grayscale(${f4(cinza)})` : "";
        cobre(ic.el, cx - S / 2, ty, S, S, escala, S / 2, S / 2);

        const pr = M.mola(t - ICONE_ENTRA[i] - 0.03, M.MOLA.agil);
        // some em 3–4 quadros (não pisca); quando chega a encostar no vizinho, já está invisível
        const opr = M.clamp(pr * 1.8) * (1 - M.clamp(r * 1.8)) * (1 - 0.25 * cinza);
        if (opr <= 0.002) ic.rotulo.style.visibility = "hidden";
        else {
          ic.rotulo.style.visibility = "visible";
          ic.rotulo.style.opacity = f4(opr);
          // na remoção o nome encolhe junto com o ícone, na direção do centro dele (o par sai como um app do iOS);
          // assim ele nunca encosta no vizinho que desliza para fechar o espaço
          const er = M.lerp(0.9, 1, pr) * (1 - r);
          const cyIcone = CY + dy;
          const cyNome = CY + S / 2 + GAP_ROTULO + ALT_ROTULO / 2 + 14 * (1 - pr);
          const tyr = cyIcone + (cyNome - cyIcone) * (1 - r) - ALT_ROTULO / 2;
          ic.rotulo.style.transform = `translate(${f2(cx - ic.larg / 2)}px, ${f2(tyr)}px) scale(${f4(er)})`;
          cobre(ic.rotulo, cx - ic.larg / 2, tyr, ic.larg, ALT_ROTULO, er, ic.larg / 2, ALT_ROTULO / 2);
        }
      });

      // --- Claude: surge do tamanho exato do vidro recolhido (o vidro "se enche" de cor), cresce, ganha o nome,
      // recebe o toque e sai
      const pc = M.mola(t - CLAUDE_ENTRA, M.MOLA.agil);
      const pa = M.mola(t - ABRE, MOLA_ABRE);
      // dissolve enquanto cresce: some antes de a legenda seguinte nascer no alto (24,07)
      const fica = 1 - M.ease.entrada(M.entre(t, ABRE + 0.12, ABRE + 0.36));
      const oc = M.clamp(pc * 2.6) * fica; // enche o vidro em ~3 quadros: a mistura translúcida dura pouco
      if (oc <= 0.002) claude.style.visibility = "hidden";
      else {
        const aperta = M.passos(t, [[0, 1], [TOQUE[0], 0.9, { resposta: 0.16, amortecimento: 1 }], [TOQUE[1], 1, { resposta: 0.36, amortecimento: 0.8 }]]);
        const e = kClaude * M.lerp(0.97, 1, pc) * aperta * M.lerp(1, ESCALA_ABRE, pa);
        const ty = yClaude - S_CLAUDE / 2;
        claude.style.visibility = "visible";
        claude.style.opacity = f4(oc);
        claude.style.transform = `translate(${f2(CX - S_CLAUDE / 2)}px, ${f2(ty)}px) scale(${f4(e)})`;
        toque.style.opacity = f4(M.clamp((1 - aperta) / 0.1) * 0.22);
        cobre(claude, CX - S_CLAUDE / 2, ty, S_CLAUDE, S_CLAUDE, e, S_CLAUDE / 2, S_CLAUDE / 2);
      }
      const pn = M.mola(t - NOME_ENTRA, M.MOLA.agil);
      const on = M.clamp(pn * 1.6) * (1 - M.entre(t, ABRE, ABRE + 0.1)); // o nome sai no toque
      if (on <= 0.002) nome.style.visibility = "hidden";
      else {
        nome.style.visibility = "visible";
        nome.style.opacity = f4(on);
        const y = CY_CLAUDE + S_CLAUDE / 2 + GAP_NOME + 18 * (1 - pn);
        const en = M.lerp(0.97, 1, pn);
        nome.style.transform = `translate(${f2(CX - LARG_NOME / 2)}px, ${f2(y)}px) scale(${f4(en)})`;
        nome.style.transformOrigin = "50% 0";
        cobre(nome, CX - LARG_NOME / 2, y, LARG_NOME, 68, en, LARG_NOME / 2, 0);
      }
    },
  });
})();
