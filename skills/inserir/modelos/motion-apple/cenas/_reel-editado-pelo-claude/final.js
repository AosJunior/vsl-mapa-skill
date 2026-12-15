// Final (25,40 a 30,00 s). Fala: «agora você pode fazer o seu também. Me segue para mais.»
//   25,40  o palco abre; um véu escuro de 35% (regra da Apple para texto claro sobre fundo claro) cobre tudo
//          fora do quadro do vídeo, acompanhando o quadro enquanto ele encolhe.
//   25,54  «agora»: o letreiro "Edição com Claude Descomplicado." se materializa linha a linha, cada uma no
//          instante em que o quadro, descendo, libera o espaço dela (tempos calculados no init a partir do
//          motor). Até o quadro assentar, o letreiro fica atrás dele (recorte na borda de cima): nunca há
//          texto sobre o vídeo. O texto menor vem logo depois.
//   27,06  fim de «também»: o letreiro sobe para abrir o vão; em 27,16 a linha de seguir do Instagram nasce
//          nele (com o quadro novo, a vaga dela antes do vão encosta no vídeo).
//   27,62  «segue»: o botão é tocado (afunda e volta) e vira "Seguindo", crescendo para a esquerda.
//   28,45  o motor faz o quadro recuar e sumir: o véu fecha o furo e escurece para o cartão final.
//   28,68  com o quadro quase invisível, o bloco inteiro desce ao centro da área segura (ou o mínimo acima
//          disso para a linha de seguir não entrar no trilho de botões do Instagram), avançando um pouco
//          enquanto o vídeo recua. O último quadro (29,97) é esse cartão parado.
// O bloco é centrado pelo desenho das letras (do topo do til de "Edição" ao pé da linha de seguir), não pela
// caixa de linha, para caber na zona de conteúdo (y 236 a 772) com a mesma folga em cima e embaixo.
(() => {
  const FOTO = "/brutos/imagens/claudedescomplicado-perfil.jpg";
  M.precarrega(FOTO);

  // Selo de verificado do Instagram (estrela de 12 pontas azul, visto branco)
  const SELO =
    '<svg class="fn-selo" viewBox="0 0 40 40" aria-hidden="true">' +
    '<path fill="#0095F6" d="M19.998 3.094 14.638 0l-2.972 5.15H5.432v6.354L0 14.64 3.094 20 0 25.359l5.432 3.137v5.905h5.975L14.638 40l5.36-3.094L25.358 40l3.232-5.6h6.162v-6.01L40 25.359 36.905 20 40 14.641l-5.248-3.03v-6.46h-6.419L25.358 0l-5.36 3.094Z"/>' +
    '<path fill="#fff" d="m27.413 14.319 2.254 2.287-11.43 11.5-6.835-6.93 2.244-2.258 4.587 4.581 9.18-9.18Z"/>' +
    "</svg>";

  const T = {
    abre: 25.4, // o palco abre (roteiro)
    // titulo, titulo2, sub1 e sub2 são calculados no init: cada linha do letreiro nasce quando o quadro do
    // vídeo, descendo, termina de liberar o espaço dela (≈ 25,54 e 25,57, dentro de «agora», 25,46–25,78)
    abreEspaco: 27.06, // o letreiro começa a subir um instante antes, para a linha de seguir nascer no vão aberto
    seguir: 27.16, // logo depois de «também» (termina 27,20)
    aperta: 27.53, // o dedo encosta
    solta: 27.63, // «segue» (27,60): solta e vira Seguindo
    // centra: calculado no init: o bloco desce quando o quadro (que some a partir de 28,45) já perdeu
    // SOME_CENTRA da opacidade (≈ 28,68): a linha de seguir só cruza a região dele com o vídeo a ≤ 15%
  };
  const SOME_CENTRA = 0.69;
  const ANTECIPA_LINHA = 1 / 60; // a linha começa meio quadro antes de o quadro a liberar por inteiro
  const SUB_DEPOIS = 0.23; // texto menor: depois que o título pousa
  const VEU_PALCO = 0.35;
  const VEU_FIM = 0.8;
  const ESPACO_SUB = 34; // título → texto menor
  const ESPACO_COM = 26; // linha de seguir → barra de comentário
  const ESPACO_CARTAO = 56; // texto menor → linha de seguir (a zona encolheu de 610 para 536 px)
  const AVANCO_FIM = 1.03; // o bloco avança um pouco enquanto o vídeo recua (sem invadir o trilho do Instagram)
  const FOLGA_BOTAO = 32; // margem lateral do rótulo dentro do botão
  const AZUL = [0, 149, 246];
  const CINZA = [239, 239, 239]; // botão "Seguindo" do Instagram

  const el = {};
  const med = {};
  let quadroSome, centroZona, centroFim;

  const cor = (a, b, x, escurece = 0) =>
    `rgb(${a.map((v, i) => Math.round(M.lerp(v, b[i], x) * (1 - escurece))).join(",")})`;

  M.cena("final", {
    z: 30,
    init(raiz) {
      const g = M.roteiro.geometria;
      quadroSome = M.roteiro.quadro_some;

      raiz.innerHTML = `
        <div class="fn-veu-cheio"></div>
        <div class="fn-veu"></div>
        <div class="fn-bloco" style="position:absolute;inset:0">
          <div class="fn-pos fn-pos-titulo"><div class="fn-titulo"><span class="fn-l1">Edição com Claude</span><span class="fn-l2">Descomplicado.</span></div></div>
          <div class="fn-pos fn-pos-sub"><div class="fn-sub"><span class="fn-s1">Nos próximos dias,</span><span class="fn-s2">comente <b>ECD</b> para participar</span></div></div>
          <div class="fn-pos fn-pos-cartao"><div class="fn-cartao">
            <img class="fn-avatar" src="${FOTO}" alt="" decoding="sync">
            <div class="fn-nome"><span>claudedescomplicado</span>${SELO}</div>
            <div class="fn-mola"></div>
            <div class="fn-botao"><span class="fn-b-seguir">Seguir</span><span class="fn-b-seguindo">Seguindo</span></div>
          </div></div>
          <div class="fn-pos fn-pos-com"><div class="fn-com">
            <span class="fn-com-campo"><span class="fn-com-ph">Adicione um comentário…</span><span class="fn-com-txt"></span><span class="fn-com-cursor"></span></span>
            <span class="fn-com-pub">Publicar</span>
          </div></div>
        </div>
        <span class="fn-medida fn-m1">Seguir</span><span class="fn-medida fn-m2">Seguindo</span>`;
      const q = (s) => raiz.querySelector(s);
      Object.assign(el, {
        veu: q(".fn-veu"),
        veuCheio: q(".fn-veu-cheio"),
        bloco: q(".fn-bloco"),
        posTitulo: q(".fn-pos-titulo"),
        posSub: q(".fn-pos-sub"),
        posCartao: q(".fn-pos-cartao"),
        l1: q(".fn-l1"),
        l2: q(".fn-l2"),
        s1: q(".fn-s1"),
        s2: q(".fn-s2"),
        cartao: q(".fn-cartao"),
        botao: q(".fn-botao"),
        seguir: q(".fn-b-seguir"),
        seguindo: q(".fn-b-seguindo"),
        posCom: q(".fn-pos-com"),
        com: q(".fn-com"),
        comPh: q(".fn-com-ph"),
        comTxt: q(".fn-com-txt"),
        comCursor: q(".fn-com-cursor"),
        comPub: q(".fn-com-pub"),
      });

      // larguras do botão nos dois estados; o cartão fica com a largura do estado mais largo
      med.wSeguir = Math.ceil(q(".fn-m1").getBoundingClientRect().width) + 2 * FOLGA_BOTAO;
      med.wSeguindo = Math.ceil(q(".fn-m2").getBoundingClientRect().width) + 2 * FOLGA_BOTAO;
      q(".fn-m1").remove();
      q(".fn-m2").remove();
      el.botao.style.width = med.wSeguindo + "px";
      el.cartao.style.width = Math.ceil(el.cartao.getBoundingClientRect().width) + "px";

      med.hT = el.posTitulo.getBoundingClientRect().height;
      med.hS = el.posSub.getBoundingClientRect().height;
      med.hC = el.posCartao.getBoundingClientRect().height;
      med.wC = el.cartao.getBoundingClientRect().width;
      el.com.style.width = med.wC + "px";
      med.hK = el.posCom.getBoundingClientRect().height;

      // Desenho das letras dentro da caixa de cada linha: topo (til de "Edição") e pé (cedilha, "p").
      const tinta = (span) => {
        const cs = getComputedStyle(span);
        const ctx = document.createElement("canvas").getContext("2d");
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const m = ctx.measureText(span.textContent);
        const lh = parseFloat(cs.lineHeight);
        const base = (lh - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
        return { topo: base - m.actualBoundingBoxAscent, pe: base + m.actualBoundingBoxDescent, lh };
      };
      const t1 = tinta(el.l1);
      const t2 = tinta(el.l2);
      med.tinta = t1.topo;

      // Centro da caixa do bloco tal que o desenho (topo do título → fim do bloco) fique no meio da zona.
      const z = g.zona_conteudo;
      centroZona = z.y + z.h / 2 - med.tinta / 2;

      // Cada linha do título nasce quando o quadro do vídeo, que desce enquanto o palco abre, passa do pé dela.
      // O quadro é do motor (função pura de t): procura o instante em 1/600 s.
      const libera = (y) => {
        for (let i = 0; i <= 900; i++) if (M.layout(T.abre + i / 600).quadro.y >= y) return T.abre + i / 600;
        return T.abre + 1.5;
      };
      const topo0 = centroZona - (med.hT + ESPACO_SUB + med.hS) / 2;
      T.titulo = libera(topo0 + t1.pe) - ANTECIPA_LINHA;
      T.titulo2 = Math.max(T.titulo + 1 / 30, libera(topo0 + t1.lh + t2.pe) - ANTECIPA_LINHA);
      T.sub1 = T.titulo2 + SUB_DEPOIS;
      T.sub2 = T.sub1 + 0.07;
      // a descida final segue a mola com que o motor apaga o quadro (função pura de t)
      T.centra = quadroSome == null ? Infinity : quadroSome + 1.5;
      for (let i = 0; quadroSome != null && i <= 900; i++)
        if (M.quadroSome(quadroSome + i / 600) >= SOME_CENTRA) {
          T.centra = quadroSome + i / 600;
          break;
        }

      // Centro do cartão final: o meio da área segura (pelo desenho, como na zona), a menos que a linha de
      // seguir seja larga demais para passar ao lado do trilho de botões do Instagram (x ≥ trilho a partir de
      // y trilho_de_y); aí o bloco sobe o mínimo para a linha de seguir terminar acima do trilho.
      centroFim = (g.seguro.topo + g.seguro.base) / 2 - med.tinta / 2;
      const folga = 14;
      const alturaFim = (med.hT + ESPACO_SUB + med.hS + ESPACO_CARTAO + med.hC + ESPACO_COM + med.hK) * AVANCO_FIM;
      const invadeTrilho = M.Q.W / 2 + (med.wC * AVANCO_FIM) / 2 > g.seguro.trilho_direito_x - folga;
      if (invadeTrilho) centroFim = Math.min(centroFim, g.seguro.trilho_direito_de_y - folga - alturaFim / 2);
      med.centroFim = centroFim;
      // comente ECD: a barra de comentário do Instagram nasce com o cartão final e o ECD é digitado
      T.com = T.centra + 0.18;
      T.teclas = [T.com + 0.24, T.com + 0.35, T.com + 0.46];
      T.publica = T.com + 0.58;
      med.T = { ...T };
      M.finalMedidas = med; // só para inspeção
    },

    update(t, L) {
      if (t < T.abre) {
        el.veu.style.display = "none";
        el.veuCheio.style.display = "none";
        el.bloco.style.visibility = "hidden";
        return;
      }
      el.bloco.style.visibility = "visible";
      // Enquanto o palco abre, o letreiro fica guardado atrás do quadro: só aparece o que está acima da borda
      // de cima dele. Depois de assentado, nada do bloco chega ao quadro, e o recorte sai.
      el.bloco.style.clipPath =
        t < T.abre + 1 ? `inset(0 0 ${M.clamp(M.Q.H - L.quadro.y, 0, M.Q.H).toFixed(1)}px 0)` : "";

      // Véu: escurece tudo fora do quadro do vídeo. Quando o quadro some, uma segunda camada (sem furo)
      // cresce na mesma medida e a do furo se apaga, para o fim ficar uniforme e sem costura na borda.
      const A = M.passos(t, [[0, 0], [T.abre, VEU_PALCO, M.MOLA.suave], [quadroSome, VEU_FIM, M.MOLA.suave]]);
      const some = M.quadroSome(t); // a mesma mola do motor
      const F = A * some; // camada cheia
      const H = F < 0.999 ? 1 - (1 - A) / (1 - F) : 0; // camada com furo: fora do quadro soma A
      el.veuCheio.style.display = F > 0.002 ? "block" : "none";
      el.veuCheio.style.opacity = F.toFixed(4);
      if (H < 0.002) el.veu.style.display = "none";
      else {
        const qd = L.quadro;
        const s = el.veu.style;
        s.display = "block";
        s.left = qd.x + "px";
        s.top = qd.y + "px";
        s.width = qd.w + "px";
        s.height = qd.h + "px";
        s.borderRadius = qd.r + "px";
        s.transform = some > 0 ? `scale(${M.lerp(1, 0.9, some).toFixed(4)})` : "";
        s.boxShadow = `0 0 0 2600px rgba(0,0,0,${H.toFixed(4)})`;
      }

      // layout: o bloco fica centrado na zona; abre espaço para a linha de seguir (o vão abre antes de ela
      // nascer: no quadro novo a vaga dela, sem o vão, encosta no vídeo); no fim, desce ao centro
      const c = M.mola(t - T.abreEspaco, M.MOLA.suave);
      const cK = M.mola(t - T.centra, M.MOLA.suave);
      const altura = med.hT + ESPACO_SUB + med.hS + c * (ESPACO_CARTAO + med.hC) + cK * (ESPACO_COM + med.hK);
      const centro = M.passos(t, [[0, centroZona], [T.centra, centroFim, M.MOLA.suave]]);
      const topo = centro - altura / 2;
      const ySub = topo + med.hT + ESPACO_SUB;
      el.posTitulo.style.transform = `translateY(${topo.toFixed(2)}px)`;
      el.posSub.style.transform = `translateY(${ySub.toFixed(2)}px)`;
      el.posCartao.style.transform = `translateY(${(ySub + med.hS + ESPACO_CARTAO).toFixed(2)}px)`;
      el.posCom.style.transform = `translateY(${(ySub + med.hS + ESPACO_CARTAO + med.hC + ESPACO_COM).toFixed(2)}px)`;
      const k = M.passos(t, [[0, 1], [T.centra, AVANCO_FIM, M.MOLA.suave]]);
      el.bloco.style.transformOrigin = `540px ${centro.toFixed(2)}px`;
      el.bloco.style.transform = k !== 1 ? `scale(${k.toFixed(4)})` : "";

      // materializar com mola
      M.materializa(el.l1, M.mola(t - T.titulo, M.MOLA.agil), { y: 34, escala: 0.96, desfoque: 10 });
      M.materializa(el.l2, M.mola(t - T.titulo2, M.MOLA.agil), { y: 34, escala: 0.96, desfoque: 10 });
      M.materializa(el.s1, M.mola(t - T.sub1, M.MOLA.agil), { y: 24, escala: 0.97, desfoque: 8 });
      M.materializa(el.s2, M.mola(t - T.sub2, M.MOLA.agil), { y: 24, escala: 0.97, desfoque: 8 });
      M.materializa(el.cartao, M.mola(t - T.seguir, M.MOLA.agil), { y: 36, escala: 0.95, desfoque: 8 });

      // botão: afunda no toque, volta com mola curta, vira "Seguindo" e cresce para a esquerda
      const aperto = M.passos(t, [[0, 1], [T.aperta, 0.92, { resposta: 0.14, amortecimento: 1 }], [T.solta, 1, { resposta: 0.34, amortecimento: 0.8 }]]);
      const fundo = M.clamp((1 - aperto) / 0.08);
      // a troca de estado é quase imediata, como no app; os rótulos trocam em sequência curta, sem se sobrepor
      // e sem quadro de botão vazio: quando "Seguir" chega a 7%, "Seguindo" já está em ~45%
      const troca = M.mola(t - T.solta, { resposta: 0.14, amortecimento: 1 });
      const sai = M.mola(t - T.solta, { resposta: 0.1, amortecimento: 1 });
      const entra = M.mola(t - (T.solta + 0.03), { resposta: 0.16, amortecimento: 1 });
      const largura = M.lerp(med.wSeguir, med.wSeguindo, M.mola(t - T.solta, { resposta: 0.42, amortecimento: 0.86 }));
      el.botao.style.width = largura.toFixed(2) + "px";
      el.botao.style.transform = aperto !== 1 ? `scale(${aperto.toFixed(4)})` : "";
      el.botao.style.background = cor(AZUL, CINZA, troca, 0.12 * fundo);
      el.seguir.style.opacity = (1 - sai).toFixed(4);
      el.seguir.style.filter = sai > 0.01 && sai < 0.99 ? `blur(${(3 * sai).toFixed(2)}px)` : "";
      el.seguindo.style.opacity = entra.toFixed(4);
      el.seguindo.style.filter = entra > 0.01 && entra < 0.99 ? `blur(${(3 * (1 - entra)).toFixed(2)}px)` : "";

      // comente ECD: a barra nasce, o ECD é digitado letra a letra e o Publicar acende (como no app)
      M.materializa(el.com, M.mola(t - T.com, M.MOLA.agil), { y: 30, escala: 0.95 });
      const n = T.teclas.filter((x) => t >= x).length;
      el.comTxt.textContent = "ECD".slice(0, n);
      el.comPh.style.display = n ? "none" : "inline";
      const pisca = n > 0 && n < 3 ? true : Math.floor(Math.max(0, t - (n === 3 ? T.teclas[2] : T.com)) / 0.5) % 2 === 0;
      el.comCursor.style.opacity = t >= T.com && pisca ? "1" : "0";
      const acende = n === 0 ? 0 : M.mola(t - T.teclas[0], { resposta: 0.2, amortecimento: 1 });
      el.comPub.style.opacity = (0.35 + 0.65 * acende).toFixed(4);
      const toca = M.passos(t, [[0, 1], [T.publica, 0.9, { resposta: 0.12, amortecimento: 1 }], [T.publica + 0.1, 1, { resposta: 0.3, amortecimento: 0.8 }]]);
      el.comPub.style.transform = toca !== 1 ? `scale(${toca.toFixed(4)})` : "";
    },
  });
})();
