// Cena "final" (86,36 a 92,10 s), z 25, no palco: a selfie do Junior fica na janela de baixo até o fim.
// Fala: «E se você quiser, claro, continuar usando IA do jeito certo, é só seguir o Claude descomplicado. Vai, segue aí.»
//   86,36 fim de «contexto»  o medidor da cena "prompt" se recolhe para o centro da zona; o ícone do Instagram,
//                      inteiro e com o canto dele, acende no centro do cartão que encolhe em volta (M.medidorFecha dá o
//                      centro, o lado e a opacidade); com o ícone opaco a forma ganha o fundo branco do app por baixo
//                      dele e o resto do cartão escuro se desfaz. Uma forma só vira a outra: sem buraco e sem dois
//                      objetos. Ícone pronto em ~86,62, logo antes de «E se você» (86,64).
//                      Sem a cena "prompt", o ícone se materializa sozinho em 86,60.
//   86,98 «você»       o ícone abre o app como no iPhone: a forma cresce do ícone até o cartão (a zona, 920×536), o
//                      desenho do ícone se dissolve no branco do app e o cabeçalho do perfil assenta linha a linha
//                      (barra com usuário e selo, foto e números, nome e bio, botões); tudo parado antes de «claro».
//                      Fecha o vídeo como ele abriu: no começo o ícone do Claude abre o app; aqui, o do Instagram.
//   89,48 «é só»       o dedo chega no Seguir (círculo de toque do iOS)
//   89,60 / 89,70      aperta / solta em volta de «seguir» (89,66–89,88): o toque cai na palavra e o botão vira
//                      "Seguindo" cinza com a seta, com mola, na primeira metade dela
//   89,78              o contador de seguidores rola de 662 para 663 (.numericText), com um pulso curto
//   91,04 «Vai»        o cartão dá um impulso (pico de ~3% em 91,21, dentro de «Vai»; assenta até 91,6) e a sombra
//                      acompanha; a origem fica no alto do cartão para o topo não passar de y 230
//   até 92,10          fica parado
// Tudo é função pura de t. Dados: dados/reais.json → perfil_claudedescomplicado.
(() => {
  const IMG = "/brutos/imagens/";
  const FOTO = IMG + "claudedescomplicado-perfil.jpg";
  const ICONE = IMG + "icone-instagram.png";
  M.precarrega(FOTO, ICONE);

  const PERFIL = {
    usuario: "claudedescomplicado",
    nome: "Ademilson Júnior | Claude Descomplicado",
    bio: ["Simplifico IA para quem não é programador", "Construo sistemas que se encaixam na realidade do seu negócio"],
    posts: "27",
    seguidores: { fixo: "66", antes: "2", depois: "3" }, // 662 → 663 no toque
    seguindo: "42",
  };

  const T = {
    entra: 86.6, // o ícone começa a se materializar (chega em «se você»)
    abre: 86.98, // «você»: o app abre a partir do ícone
    linhas: 0.09, // a 1ª linha do perfil começa esse tanto depois de abrir (quando o ícone já está quase dissolvido)
    cascata: 0.04, // entre uma linha e a seguinte
    iconeSome: [0.02, 0.13], // o desenho do ícone se dissolve no branco do app nesse trecho (depois de abrir)
    dedo: 89.48, // «é só»
    aperta: 89.6,
    solta: 89.7, // «seguir» 89,66–89,88
    conta: 89.78,
    impulso: 91.04, // «Vai» 91,14
    fim: 92.8,
  };

  // geometria (px de 1080×1920 e, dentro do cartão, px do cartão 920×536)
  const S_ICONE = 224; // ~86 pt: maior que um ícone da tela de início, para ler de relance
  const CANTO = 0.225; // canto contínuo do ícone (fração do lado), o do grid da Apple
  M.iconeFinal = { lado: S_ICONE, canto: CANTO }; // a cena "prompt" recolhe o medidor até este ícone
  const R_CARTAO = 44;
  const LAY = {
    w: 920,
    h: 536,
    margem: 40,
    navCY: 46, // margem visual de ~31 px em cima (do topo do cartão ao topo das letras) e ~30 embaixo
    foto: { x: 40, y: 90, d: 136 },
    vaoTexto: 16, // foto → nome
    vaoBotoes: 22, // bio → botões
    botaoH: 74,
    botaoVao: 14,
    statIni: 40 + 136 + 40, // os números começam depois da foto
    statFim: 920 - 40,
  };
  const TOQUE_D = 104; // círculo de toque: ~40 pt, a polpa do dedo

  // molas
  const MOLA_ICONE = { resposta: 0.42, amortecimento: 0.86 };
  const MOLA_ABRE = { resposta: 0.52, amortecimento: 0.9 };
  const MOLA_LINHA = M.MOLA.agil;
  const MOLA_IMP_SOBE = { resposta: 0.26, amortecimento: 0.9 };
  const MOLA_IMP_VOLTA = { resposta: 0.6, amortecimento: 0.85 };
  const IMPULSO = 1.032; // alvo da escala no impulso (o pico real fica em ~1,03, porque a volta começa antes)
  const Y_IMPULSO = 236 + 168; // origem do impulso: o topo cresce 168·3% ≈ 5 px, a base 368·3% ≈ 11 px

  const AZUL = [0, 149, 246]; // #0095f6
  const CINZA = [239, 239, 239]; // #efefef, botão secundário do Instagram

  // Selo de verificado do Instagram (estrela de 12 pontas azul, visto branco), o mesmo do Reel anterior
  const SELO =
    '<svg class="fn-selo" viewBox="0 0 40 40" aria-hidden="true">' +
    '<path fill="#0095F6" d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z"/>' +
    '<path fill="#fff" d="m27.413 14.319 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"/>' +
    "</svg>";
  // ícones da interface, desenhados em traço (mesma espessura nos quatro)
  const VOLTAR =
    '<svg class="fn-voltar" viewBox="0 0 24 42" aria-hidden="true"><path d="M20 3 3 21l17 18" fill="none" stroke="#000" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MAIS =
    '<svg class="fn-mais" viewBox="0 0 44 10" aria-hidden="true"><circle cx="5" cy="5" r="4.4"/><circle cx="22" cy="5" r="4.4"/><circle cx="39" cy="5" r="4.4"/></svg>';
  const SETA =
    '<svg class="fn-seta" viewBox="0 0 20 12" aria-hidden="true"><path d="M2 2.5 10 10l8-7.5" fill="none" stroke="#000" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SUGERIR =
    '<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="#000" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 17h11M8.5 11.5v11"/><circle cx="26" cy="13.5" r="7"/><path d="M14 35c.9-6.6 5.6-10.5 12-10.5S37.1 28.4 38 35"/></svg>';

  const f2 = (v) => v.toFixed(2);
  const f4 = (v) => v.toFixed(4);
  const mistura = (a, b, x, escurece = 0) =>
    `rgb(${a.map((v, i) => Math.round(M.lerp(v, b[i], x) * (1 - escurece))).join(",")})`;

  // Retângulo de canto contínuo (o mesmo do UIBezierPath do iOS e do grid de ícones da Apple)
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

  // sombra do ícone e do cartão (a do cartão é --sombra-cartao); lift = impulso final
  function sombra(p, lift) {
    const a = (x, y) => M.lerp(x, y, M.clamp(p));
    const k = 1 + 0.5 * lift;
    return (
      `0 ${f2(a(14, 28) * k)}px ${f2(a(32, 70) * k)}px rgba(0,0,0,${(a(0.3, 0.3) + 0.06 * lift).toFixed(3)}), ` +
      `0 ${f2(a(4, 8) * k)}px ${f2(a(10, 20) * k)}px rgba(0,0,0,${(a(0.14, 0.16) + 0.03 * lift).toFixed(3)})`
    );
  }

  let raizEl;
  const el = {};
  let CX = 540, CY = 504, TOQUE = { x: 0, y: 0 };
  let linhas = []; // [[elementos], ...] na ordem em que assentam

  M.cena("final", {
    z: 25,
    init(raiz) {
      raizEl = raiz;
      const Z = M.roteiro.geometrias.palco.zona; // {x:80, y:236, w:920, h:536}
      CX = Z.x + Z.w / 2;
      CY = Z.y + Z.h / 2;
      // o medidor da cena "prompt" tem de terminar exatamente no retângulo deste ícone
      const ic = M.promptMedidas?.icone;
      if (ic && (Math.abs(ic.x + ic.w / 2 - CX) > 0.01 || Math.abs(ic.y + ic.h / 2 - CY) > 0.01 || ic.w !== S_ICONE))
        console.error("final: o medidor não se recolhe no retângulo do ícone");

      raiz.innerHTML = `
        <div class="fn-grupo">
          <div class="fn-sombra"></div>
          <div class="fn-forma">
            <div class="fn-app">
              <div class="fn-nav">${VOLTAR}<div class="fn-titulo"><span>${PERFIL.usuario}</span>${SELO}</div>${MAIS}</div>
              <img class="fn-avatar" src="${FOTO}" alt="" decoding="sync">
              <div class="fn-stat"><div class="fn-num">${PERFIL.posts}</div><div class="fn-rot">publicações</div></div>
              <div class="fn-stat"><div class="fn-num fn-num-seg">${PERFIL.seguidores.fixo}<span class="fn-roda"><span class="fn-d-antes">${PERFIL.seguidores.antes}</span><span class="fn-d-novo">${PERFIL.seguidores.depois}</span></span></div><div class="fn-rot">seguidores</div></div>
              <div class="fn-stat"><div class="fn-num">${PERFIL.seguindo}</div><div class="fn-rot">seguindo</div></div>
              <div class="fn-texto"><div class="fn-nome">${PERFIL.nome}</div>${PERFIL.bio.map((b) => `<div class="fn-bio">${b}</div>`).join("")}</div>
              <div class="fn-botoes">
                <div class="fn-b fn-seguir"><span class="fn-b-seguir">Seguir</span><span class="fn-b-seguindo">Seguindo${SETA}</span></div>
                <div class="fn-b fn-msg">Mensagem</div>
                <div class="fn-b fn-add">${SUGERIR}</div>
              </div>
            </div>
            <img class="fn-icone" src="${ICONE}" alt="" decoding="sync">
          </div>
        </div>
        <div class="fn-toque"></div>`;
      const q = (s) => raiz.querySelector(s);
      const qa = (s) => [...raiz.querySelectorAll(s)];
      Object.assign(el, {
        grupo: q(".fn-grupo"),
        sombra: q(".fn-sombra"),
        forma: q(".fn-forma"),
        app: q(".fn-app"),
        icone: q(".fn-icone"),
        nav: q(".fn-nav"),
        voltar: q(".fn-voltar"),
        titulo: q(".fn-titulo"),
        mais: q(".fn-mais"),
        avatar: q(".fn-avatar"),
        stats: qa(".fn-stat"),
        numSeg: q(".fn-num-seg"),
        roda: q(".fn-roda"),
        dAntes: q(".fn-d-antes"),
        dNovo: q(".fn-d-novo"),
        texto: q(".fn-texto"),
        botoes: q(".fn-botoes"),
        seguir: q(".fn-seguir"),
        lSeguir: q(".fn-b-seguir"),
        lSeguindo: q(".fn-b-seguindo"),
        msg: q(".fn-msg"),
        add: q(".fn-add"),
        toque: q(".fn-toque"),
      });

      // ---- barra: voltar à esquerda, usuário + selo centrado, mais à direita
      const wTit = el.titulo.getBoundingClientRect().width;
      el.titulo.style.left = f2((LAY.w - wTit) / 2) + "px";
      el.titulo.style.top = f2(LAY.navCY - 25) + "px";
      el.voltar.style.left = LAY.margem - 4 + "px";
      el.voltar.style.top = f2(LAY.navCY - 21) + "px";
      el.mais.style.left = LAY.w - LAY.margem - 44 + "px";
      el.mais.style.top = f2(LAY.navCY - 5) + "px";

      // ---- foto
      const F = LAY.foto;
      Object.assign(el.avatar.style, { left: F.x + "px", top: F.y + "px", width: F.d + "px", height: F.d + "px" });

      // ---- algarismo que muda: a caixa tem a largura de um algarismo tabular
      const sonda = document.createElement("span");
      sonda.className = "fn-num fn-medida";
      sonda.textContent = "0";
      raiz.appendChild(sonda);
      const wDig = sonda.getBoundingClientRect().width;
      sonda.remove();
      el.roda.style.width = f2(wDig) + "px";
      el.roda.style.height = "56px";

      // ---- números: cada bloco mede o seu maior conteúdo; os três se distribuem com o mesmo vão entre si,
      // o primeiro depois da foto e o último na margem direita (como no app, "seguindo" encosta na margem)
      const largTexto = (e) => {
        const r = document.createRange();
        r.selectNodeContents(e);
        return r.getBoundingClientRect().width;
      };
      const larg = el.stats.map((s) => Math.ceil(Math.max(...[...s.children].map(largTexto))));
      const vao = (LAY.statFim - LAY.statIni - larg.reduce((a, b) => a + b, 0)) / 2;
      const hStat = el.stats[0].getBoundingClientRect().height;
      let x = LAY.statIni;
      el.stats.forEach((s, i) => {
        s.style.left = f2(x) + "px";
        s.style.width = larg[i] + "px";
        s.style.top = f2(F.y + F.d / 2 - hStat / 2) + "px";
        x += larg[i] + vao;
      });
      el.vaoStats = vao;

      // ---- nome e bio
      const topoTexto = F.y + F.d + LAY.vaoTexto;
      el.texto.style.top = topoTexto + "px";
      const hTexto = el.texto.getBoundingClientRect().height;

      // ---- botões: Seguir e Mensagem dividem a linha; o de sugestões é quadrado
      const topoBotoes = topoTexto + hTexto + LAY.vaoBotoes;
      const wB = (LAY.w - 2 * LAY.margem - LAY.botaoH - 2 * LAY.botaoVao) / 2;
      el.botoes.style.top = f2(topoBotoes) + "px";
      for (const b of [el.seguir, el.msg]) Object.assign(b.style, { width: f2(wB) + "px", height: LAY.botaoH + "px" });
      Object.assign(el.add.style, { width: LAY.botaoH + "px", height: LAY.botaoH + "px" });
      if (topoBotoes + LAY.botaoH > LAY.h - 20)
        console.error(`final: o perfil não cabe no cartão (botões terminam em ${f2(topoBotoes + LAY.botaoH)} de ${LAY.h})`);

      // onde o dedo toca: no Seguir, à direita do rótulo (o círculo não cobre a palavra "Seguir")
      const lSeguir = el.lSeguir.firstChild;
      const rg = document.createRange();
      rg.selectNodeContents(el.lSeguir);
      const wRot = rg.getBoundingClientRect().width;
      const xRot = LAY.margem + wB / 2; // centro do botão e do rótulo, px do cartão
      const xToque = Math.min(xRot + wRot / 2 + TOQUE_D * 0.5 + 8, LAY.margem + wB - TOQUE_D * 0.5 - 8);
      TOQUE = { x: CX - LAY.w / 2 + xToque, y: CY - LAY.h / 2 + topoBotoes + LAY.botaoH / 2 + 6 };
      if (!lSeguir) console.error("final: rótulo do Seguir vazio");
      el.toque.style.width = el.toque.style.height = TOQUE_D + "px";

      linhas = [[el.nav], [el.avatar, ...el.stats], [el.texto], [el.botoes]];
      M.finalMedidas = { wTit, larg, vao, hTexto, topoBotoes, base: topoBotoes + LAY.botaoH, wB, TOQUE }; // só para inspeção
      raiz.style.display = "none";
    },

    update(t) {
      // o medidor da cena "prompt" se recolhendo até o ícone (null antes de começar ou sem a cena)
      const recolhe = typeof M.medidorFecha === "function";
      const fe = recolhe ? M.medidorFecha(t) : null;
      if (t < (recolhe ? M.medidorInicio : T.entra) || t > T.fim) {
        raizEl.style.display = "none";
        return;
      }
      raizEl.style.display = "";

      // ---- antes de abrir: o retângulo do medidor que se recolhe (ou o ícone que se materializa sozinho);
      // depois a forma cresce até o cartão
      const pe = fe ? 1 : M.mola(t - T.entra, MOLA_ICONE);
      // no recolhimento, o ícone inteiro (com o canto dele) acende no centro do cartão que encolhe em volta
      const b = fe
        ? { cx: fe.cx, cy: fe.cy, w: fe.lado, h: fe.lado, r: CANTO * fe.lado }
        : { cx: CX, cy: CY, w: S_ICONE, h: S_ICONE, r: CANTO * S_ICONE };
      const acende = fe ? fe.icone : 1; // o desenho do ícone acende sobre o medidor
      const assume = acende >= 0.999; // com o ícone opaco a forma ganha o fundo branco do app (fica por baixo dele)
      const p = M.mola(t - T.abre, MOLA_ABRE);
      const w = M.lerp(b.w, LAY.w, p);
      const h = M.lerp(b.h, LAY.h, p);
      const r = M.lerp(b.r, R_CARTAO, M.clamp(p));
      const cx = M.lerp(b.cx, CX, p), cy = M.lerp(b.cy, CY, p);

      // impulso final (em «Vai»): ~3% no pico, a partir de um ponto no alto do cartão (Y_IMPULSO), para o topo
      // não passar de y 230 (fica em ~231) e a base parar a ~10 px da legenda (~783)
      const kImp = M.passos(t, [[0, 1], [T.impulso, IMPULSO, MOLA_IMP_SOBE], [T.impulso + 0.16, 1, MOLA_IMP_VOLTA]]);
      const lift = M.clamp((kImp - 1) / (IMPULSO - 1));

      const g = el.grupo.style;
      g.visibility = "visible";
      const op = M.clamp(pe * 1.5);
      g.opacity = op >= 0.9995 ? "1" : f4(op);
      // fecho: depois de «aí» a janela do vídeo recua (roteiro.quadro_some) e o cartão desce para o centro da tela
      const fecho = M.quadroSome(t);
      const k = M.lerp(0.9, 1, pe) * kImp * M.lerp(1, 1.05, fecho);
      const dy = 34 * (1 - pe) + (960 - CY) * fecho;
      // origem: o centro da zona na entrada do ícone; no impulso, o ponto alto (os dois nunca acontecem juntos)
      g.transformOrigin = `${f2(CX)}px ${f2(t < T.impulso - 0.5 ? CY : Y_IMPULSO)}px`;
      g.transform = Math.abs(k - 1) > 1e-4 || Math.abs(dy) > 0.01 ? `translateY(${f2(dy)}px) scale(${f4(k)})` : "";
      const bl = 7 * (1 - M.clamp(pe));
      g.filter = bl > 0.05 ? `blur(${f2(bl)}px)` : "";

      // forma e sombra (enquanto o ícone acende sobre o medidor, sem fundo e com a sombra acendendo junto)
      const x0 = cx - w / 2, y0 = cy - h / 2;
      const fs = el.forma.style;
      fs.left = f2(x0) + "px";
      fs.top = f2(y0) + "px";
      fs.width = f2(w) + "px";
      fs.height = f2(h) + "px";
      fs.clipPath = `path("${canto(w, h, r)}")`;
      fs.background = assume ? "" : "transparent";
      const ss = el.sombra.style;
      ss.opacity = acende >= 0.9995 ? "1" : f4(acende);
      ss.left = f2(x0) + "px";
      ss.top = f2(y0) + "px";
      ss.width = f2(w) + "px";
      ss.height = f2(h) + "px";
      ss.borderRadius = f2(r * 1.15) + "px"; // canto contínuo ≈ círculo um pouco maior, sob o desfoque da sombra
      ss.boxShadow = sombra(p, lift);

      // desenho do ícone: acende sobre o medidor que se recolhe e se dissolve no branco do app no começo da abertura
      const ic = acende * (1 - M.ease.meio(M.entre(t, T.abre + T.iconeSome[0], T.abre + T.iconeSome[1])));
      if (ic <= 0.002) el.icone.style.visibility = "hidden";
      else {
        const D = Math.max(w, h);
        const is = el.icone.style;
        is.visibility = "visible";
        is.opacity = ic >= 0.9995 ? "1" : f4(ic);
        is.width = is.height = f2(D) + "px";
        is.transform = `translate(${f2((w - D) / 2)}px, ${f2((h - D) / 2)}px)`;
      }

      // conteúdo do app: escala com a janela (preenche a forma, como o lançamento do iOS) e assenta linha a linha
      const s = Math.max(w / LAY.w, h / LAY.h);
      el.app.style.transform =
        Math.abs(s - 1) < 1e-4 ? "" : `translate(${f2((w - LAY.w * s) / 2)}px, ${f2((h - LAY.h * s) / 2)}px) scale(${f4(s)})`;
      linhas.forEach((grupo, i) => {
        const a = M.mola(t - (T.abre + T.linhas + i * T.cascata), MOLA_LINHA);
        for (const e of grupo) {
          if (a <= 0.002) {
            e.style.visibility = "hidden";
            continue;
          }
          e.style.visibility = "visible";
          e.style.opacity = a >= 0.9995 ? "1" : f4(M.clamp(a));
          const yy = 16 * (1 - a);
          e.style.transform = Math.abs(yy) > 0.01 ? `translateY(${f2(yy)}px)` : "";
          const b = 5 * (1 - M.clamp(a));
          e.style.filter = b > 0.05 ? `blur(${f2(b)}px)` : "";
        }
      });

      // ---- toque no Seguir: o botão afunda, volta com mola curta e vira "Seguindo"
      const aperto = M.passos(t, [
        [0, 1],
        [T.aperta, 0.95, { resposta: 0.14, amortecimento: 1 }],
        [T.solta, 1, { resposta: 0.36, amortecimento: 0.8 }],
      ]);
      const fundo = M.clamp((1 - aperto) / 0.05); // escurece um pouco enquanto apertado (estado destacado)
      // A cor e os rótulos trocam juntos, sem quadro de botão vazio: um quadro depois de soltar, o fundo já está
      // num azul claro, "Seguir" (branco) a ~27% e "Seguindo" (preto, legível no azul claro) a ~50%.
      const troca = M.mola(t - T.solta, { resposta: 0.14, amortecimento: 1 });
      const sai = M.mola(t - T.solta, { resposta: 0.08, amortecimento: 1 });
      const entra = M.mola(t - T.solta, { resposta: 0.12, amortecimento: 1 });
      const molaRot = M.mola(t - T.solta, { resposta: 0.34, amortecimento: 0.8 });
      const bs = el.seguir.style;
      bs.transform = Math.abs(aperto - 1) > 1e-4 ? `scale(${f4(aperto)})` : "";
      bs.background = mistura(AZUL, CINZA, troca, 0.1 * fundo);
      el.lSeguir.style.opacity = f4(1 - sai);
      el.lSeguir.style.filter = sai > 0.01 && sai < 0.99 ? `blur(${f2(3 * sai)}px)` : "";
      el.lSeguindo.style.opacity = f4(M.clamp(entra));
      el.lSeguindo.style.filter = entra > 0.01 && entra < 0.99 ? `blur(${f2(3 * (1 - entra))}px)` : "";
      el.lSeguindo.style.transform = entra > 0.001 ? `scale(${f4(M.lerp(0.9, 1, molaRot))})` : "";

      // círculo de toque: desce (encolhe até o tamanho da polpa), aperta, solta e some crescendo de leve
      const pd = M.mola(t - T.dedo, { resposta: 0.22, amortecimento: 1 });
      const pl = M.mola(t - T.solta, { resposta: 0.3, amortecimento: 1 });
      const opT = M.clamp(pd * 1.25) * (1 - M.clamp(pl * 1.15));
      const ts = el.toque.style;
      if (opT <= 0.002) ts.visibility = "hidden";
      else {
        const kp = M.passos(t, [
          [0, 1],
          [T.aperta, 0.86, { resposta: 0.12, amortecimento: 1 }],
          [T.solta, 1, { resposta: 0.24, amortecimento: 1 }],
        ]);
        const kt = M.lerp(1.35, 1, pd) * kp * M.lerp(1, 1.22, pl);
        ts.visibility = "visible";
        ts.opacity = f4(opT);
        ts.transform = `translate(${f2(TOQUE.x - TOQUE_D / 2)}px, ${f2(TOQUE.y - TOQUE_D / 2)}px) scale(${f4(kt)})`;
      }

      // ---- contador: o último algarismo rola de 2 para 3 e o número dá um pulso curto
      const u = M.mola(t - T.conta, { resposta: 0.34, amortecimento: 1 });
      const desce = 30; // ~0,6 em do número de 50 px
      const da = el.dAntes.style, dn = el.dNovo.style;
      da.opacity = f4(M.clamp(1 - u * 1.5));
      da.transform = u > 0.001 ? `translateY(${f2(-desce * u)}px)` : "";
      da.filter = u > 0.01 && u < 0.99 ? `blur(${f2(5 * u)}px)` : "";
      dn.opacity = f4(M.clamp(u * 1.5 - 0.25));
      dn.transform = u < 0.999 ? `translateY(${f2(desce * (1 - u))}px)` : "";
      dn.filter = u > 0.01 && u < 0.99 ? `blur(${f2(5 * (1 - u))}px)` : "";
      const kNum = M.passos(t, [
        [0, 1],
        [T.conta, 1.12, { resposta: 0.22, amortecimento: 1 }],
        [T.conta + 0.16, 1, { resposta: 0.5, amortecimento: 0.86 }],
      ]);
      el.numSeg.style.transform = Math.abs(kNum - 1) > 1e-4 ? `scale(${f4(kNum)})` : "";
    },
  });
})();
