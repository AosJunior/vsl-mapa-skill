// Cena "conversa" (palco 1,40–7,16 s): o print vivo da conversa real em que o Junior pediu esta edição.
// A janela do app Claude (macOS, aparência clara) materializa na zona de conteúdo enquanto ele diz
// «editado pelo Claude». A conversa avança como no app: a resposta chega em streaming, a segunda mensagem
// sobe, o conteúdo rola com mola quando falta espaço. Cada item da lista fica pronto na palavra em que é
// dito (o círculo enche de laranja e o check se desenha). Em «sonora», o círculo pronto de "Trilha sonora"
// cresce e vira a capa da música que está tocando (o check dá lugar ao equalizador) e o rótulo vira o título.
// Tudo é função pura de t: fora da cena a janela sai do desenho (display:none), então nada dela sobra na
// tela mesmo quando os quadros são pedidos fora de ordem.
(() => {
  const ICONE = "/brutos/imagens/icone-claude.png";
  M.precarrega(ICONE);

  const LINHA = 66; // linha da lista
  const LINHA_ABERTA = 96; // "Trilha sonora" aberta como música tocando
  const TOPO_LISTA = 18; // quando a lista chega, o balão do usuário fica a 18 px do alto da vista (como no app)
  const NBSP = "\u00a0";
  const RESPOSTA_1 = ["Pronto.", "O", "vídeo", "caiu", "de", `59${NBSP}s`, "para", `28${NBSP}s.`];
  const TAREFAS = ["Legenda", "Animações", "Trilha sonora"];
  // capa: o círculo pronto (44 px, centro 24,33 na linha) cresce até a capa (76 px, centro 38,48)
  const CAPA = { dx: 24 - 38, dy: 33 - 48, escala: 44 / 76, raioIni: 38, raioFim: 16 };
  const ROTULO = { dx: 96 - 68, dy: -4 }; // rótulo → título, ao lado da capa
  // equalizador: duas senoides por barra [Hz, fase, Hz, fase], determinístico; altura máx. 40 px
  const EQ = [
    [2.3, 0.4, 5.1, 1.7],
    [3.0, 2.2, 4.3, 0.6],
    [2.6, 4.1, 5.9, 2.9],
    [3.4, 1.1, 4.7, 4.4],
  ];
  const EQ_MAX = 40;

  const E = {}; // elementos
  const T = {}; // tempos (s)
  const R = {}; // alvos de rolagem (px)

  const CHECK = "M13.3 22.9 L19.2 28.6 L30.7 16.3";
  const svgCirculo = `<svg class="cv-circulo" viewBox="0 0 44 44" aria-hidden="true">
      <circle class="cv-anel" cx="22" cy="22" r="20.7"/>
      <circle class="cv-cheio" cx="22" cy="22" r="22"/>
      <path class="cv-check" pathLength="1" d="${CHECK}"/>
    </svg>`;
  const svgSeta = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M14 22.6V5.8M7.2 12.6 14 5.8l6.8 6.8"/></svg>`;

  // "pop" do círculo quando fica pronto: cresce um pouco e assenta (mola curta; amortecimento ≥ 0,8, sem quique)
  const ASSENTA = { resposta: 0.45, amortecimento: 0.82 };
  const pop = (t, tc) =>
    M.passos(t, [
      [0, 1],
      [tc - 0.09, 1.1, M.MOLA.agil],
      [tc + 0.03, 1, ASSENTA],
    ]);

  M.cena("conversa", {
    z: 20,
    init(raiz) {
      raiz.innerHTML = `
        <div class="cv-janela">
          <div class="cv-barra">
            <i class="cv-luz cv-luz--fechar"></i><i class="cv-luz cv-luz--minimizar"></i><i class="cv-luz cv-luz--zoom"></i>
            <div class="cv-titulo">Claude</div>
          </div>
          <div class="cv-vista">
            <div class="cv-rolo">
              <div class="cv-eu cv-eu1">/decupar IMG_3786.MOV</div>
              <div class="cv-ia cv-ia1">
                <img class="cv-avatar" src="${ICONE}" alt="">
                <p class="cv-texto">${RESPOSTA_1.map((w) => `<span class="cv-palavra">${w}</span>`).join(" ")}</p>
              </div>
              <div class="cv-eu cv-eu2">/inserir quero algo muito<br>profissional, bem smooth</div>
              <ul class="cv-tarefas">
                ${TAREFAS.map((r) => `<li class="cv-tarefa">${svgCirculo}<span class="cv-rotulo">${r}</span></li>`).join("")}
              </ul>
            </div>
          </div>
          <div class="cv-entrada"><span class="cv-dica">Responder ao Claude…</span><span class="cv-enviar">${svgSeta}</span></div>
        </div>`;

      const $ = (s, el = raiz) => el.querySelector(s);
      E.janela = $(".cv-janela");
      E.vista = $(".cv-vista");
      E.rolo = $(".cv-rolo");
      E.eu1 = $(".cv-eu1");
      E.eu2 = $(".cv-eu2");
      E.avatar = $(".cv-ia1 .cv-avatar");
      E.palavras = [...raiz.querySelectorAll(".cv-palavra")];
      E.tarefas = $(".cv-tarefas");
      E.linhas = [...raiz.querySelectorAll(".cv-tarefa")];
      E.circulos = E.linhas.map((li) => ({ svg: $(".cv-circulo", li), cheio: $(".cv-cheio", li), check: $(".cv-check", li) }));

      // música tocando dentro da linha "Trilha sonora"
      E.trilha = E.linhas[2];
      E.trilha.insertAdjacentHTML(
        "beforeend",
        `<span class="cv-capa"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="${CHECK}"/></svg>${EQ.map(
          (_, i) => `<i style="left:${12.25 + i * 14.5}px"></i>`,
        ).join("")}</span>
         <span class="cv-sub">escolhida pelo Claude</span>`,
      );
      E.rotulo3 = $(".cv-rotulo", E.trilha);
      E.capa = $(".cv-capa", E.trilha);
      E.capaCheck = $(".cv-capa svg", E.trilha);
      E.barras = [...E.capa.querySelectorAll("i")];
      E.sub = $(".cv-sub", E.trilha);

      // tempos: deixas do roteiro e palavras da fala
      const d = M.roteiro.deixas;
      T.entra = d.conversa_entra + 0.22; // 1,62: o vídeo já está descendo; a janela chega em «editado» (1,78)
      T.avatar = T.entra + 0.14; // resposta 1: ícone, depois palavras em streaming
      T.palavras = T.entra + 0.18; // 1,80; a frase fica inteira por volta de 2,3 s, antes de a conversa rolar
      T.passo = 0.045;
      T.eu2 = M.acha("pelo").ini + 0.1; // 2,44: segunda mensagem do usuário
      T.lista = M.acha("claude").fim - 0.06; // 2,78: a conversa rola e a resposta 2 (lista) começa
      T.linhas = [T.lista + 0.06, T.lista + 0.13, T.lista + 0.2]; // 2,84 / 2,91 / 2,98
      T.checks = [d.check_legenda, d.check_animacao, d.check_trilha]; // 3,26 / 4,30 / 5,62
      T.player = M.acha("sonora").ini - 0.04; // 5,82: a linha se abre na música tocando
      T.sub = M.acha("escolhida").ini - 0.06; // 6,26: "escolhida pelo Claude" chega em «escolhida»
      T.sai = d.conversa_sai - 0.15; // 6,95: em «ele.»; some por inteiro até 7,13, antes de o vídeo crescer

      // rolagem: quando a resposta 2 começa, a mensagem do usuário fica no alto da vista (como no app) e a
      // lista desce no espaço livre; quando a música abre, a vista acompanha o fim e o balão desliza um
      // pouco para baixo da barra de título (só a margem dele; o texto continua inteiro).
      const vistaH = E.vista.clientHeight;
      const r0 = E.rolo.getBoundingClientRect().top;
      const pad = parseFloat(getComputedStyle(E.rolo).paddingBottom);
      const fundo = (el) => el.getBoundingClientRect().bottom - r0 + pad;
      const topoEu2 = E.eu2.getBoundingClientRect().top - r0;
      R.eu2 = Math.max(0, fundo(E.eu2) - vistaH);
      R.lista = Math.max(R.eu2, topoEu2 - TOPO_LISTA);
      R.player = Math.max(R.lista, fundo(E.tarefas) + (LINHA_ABERTA - LINHA) - vistaH);
      // trava de layout: a lista fechada cabe inteira com o balão no alto, e o texto do balão nunca entra
      // embaixo da barra de título quando a música abre (só a margem interna dele, 15 px)
      const folgaLista = vistaH - (fundo(E.tarefas) - R.lista);
      const corteBalao = R.player - topoEu2;
      if (folgaLista < 0 || corteBalao > 15)
        console.warn(`conversa: a conversa não cabe na vista (folga ${folgaLista.toFixed(0)} px, corte ${corteBalao.toFixed(0)} px)`);
    },

    update(t) {
      const j = E.janela;
      // janela: abre como uma janela do macOS (escala + opacidade, leve desfoque) e sai mais rápido
      const pe = M.mola(t - T.entra, M.MOLA.agil);
      const ps = M.mola(t - T.sai, M.MOLA.saida);
      const op = M.clamp(pe) * (1 - M.clamp(ps * 1.12));
      if (op <= 0.002) {
        // fora do ar: a janela inteira sai do desenho (os filhos com visibility:visible não escapam)
        j.style.display = "none";
        return;
      }
      j.style.display = "";
      j.style.visibility = "visible";
      j.style.opacity = op.toFixed(4);
      const esc = M.lerp(0.92, 1, pe) * M.lerp(1, 0.95, ps);
      const y = 16 * (1 - pe) - 20 * ps;
      j.style.transform = `translateY(${y.toFixed(2)}px) scale(${esc.toFixed(4)})`;
      const desf = 8 * (1 - M.clamp(pe)) + 7 * ps;
      j.style.filter = desf > 0.05 ? `blur(${desf.toFixed(2)}px)` : "";

      // rolagem com mola. Borda de rolagem: no alto, só quando há conteúdo sob a barra de título;
      // embaixo, um esmaecido curto antes da barra de entrada (como no app)
      const rol = M.passos(t, [
        [0, 0],
        [T.eu2, R.eu2],
        [T.lista, R.lista],
        [T.player, R.player],
      ]);
      E.rolo.style.transform = `translateY(${(-rol).toFixed(2)}px)`;
      const borda = M.clamp(rol, 0, 20);
      const mascara = `linear-gradient(to bottom, transparent 0px, #000 ${borda.toFixed(1)}px, #000 calc(100% - 16px), transparent 100%)`;
      E.vista.style.maskImage = mascara;
      E.vista.style.webkitMaskImage = mascara;

      // 1ª mensagem: já está na janela (herda a visibilidade dela)
      E.eu1.style.visibility = "inherit";

      // resposta 1 em streaming: palavra por palavra, cada uma assenta com opacidade e foco
      M.materializa(E.avatar, M.mola(t - T.avatar, M.MOLA.agil), { y: 0, escala: 0.7 });
      E.palavras.forEach((w, i) => {
        const p = M.mola(t - (T.palavras + i * T.passo), { resposta: 0.26, amortecimento: 1 });
        if (p <= 0.001) {
          w.style.visibility = "hidden";
          return;
        }
        w.style.visibility = "visible";
        w.style.opacity = p.toFixed(4);
        w.style.filter = p < 0.995 ? `blur(${(4 * (1 - p)).toFixed(2)}px)` : "";
      });

      // 2ª mensagem do usuário: sobe da barra de entrada
      M.materializa(E.eu2, M.mola(t - T.eu2, M.MOLA.agil), { y: 44, escala: 0.94 });

      // resposta 2: a lista chega linha a linha
      E.linhas.forEach((li, i) => M.materializa(li, M.mola(t - T.linhas[i], M.MOLA.agil), { y: 22, escala: 0.97 }));

      // pronto: o círculo enche de laranja e o traço do check se desenha, com um toque de mola
      E.circulos.forEach((c, i) => {
        const tc = T.checks[i];
        const f = M.mola(t - (tc - 0.09), M.MOLA.agil);
        c.cheio.style.opacity = M.clamp(f * 1.5).toFixed(4);
        c.cheio.style.transform = `scale(${M.lerp(0.25, 1, M.clamp(f)).toFixed(4)})`;
        const k = M.entre(t, tc - 0.03, tc + 0.19);
        c.check.style.opacity = k > 0 ? "1" : "0";
        c.check.style.strokeDashoffset = (1 - M.ease.saida(k)).toFixed(4);
        c.svg.style.transform = `scale(${pop(t, tc).toFixed(4)})`;
      });

      // "Trilha sonora" se abre na música tocando: o círculo pronto vira a capa, o rótulo vira o título.
      // Círculo e capa herdam a visibilidade da linha (o círculo não aparece antes do rótulo dele).
      // Troca de símbolo em sequência, como o "replace" dos SF Symbols: o check encolhe e some enquanto a
      // forma ainda arredonda, e só então as barras sobem da base (os dois brancos nunca se cruzam).
      const pm = t >= T.player ? M.mola(t - T.player, M.MOLA.suave) : 0;
      const saiCheck = M.ease.meio(M.clamp((pm - 0.12) / 0.3));
      const entraEq = M.ease.saida(M.clamp((pm - 0.45) / 0.3));
      E.trilha.style.height = M.lerp(LINHA, LINHA_ABERTA, pm).toFixed(2) + "px";
      if (t < T.player) {
        E.circulos[2].svg.style.visibility = "inherit";
        E.capa.style.visibility = "hidden";
      } else {
        E.circulos[2].svg.style.visibility = "hidden";
        const c = E.capa;
        c.style.visibility = "inherit";
        const s = M.lerp(CAPA.escala * pop(t, T.checks[2]), 1, pm);
        c.style.transform = `translate(${(CAPA.dx * (1 - pm)).toFixed(2)}px, ${(CAPA.dy * (1 - pm)).toFixed(2)}px) scale(${s.toFixed(4)})`;
        c.style.borderRadius = M.lerp(CAPA.raioIni, CAPA.raioFim, M.clamp(pm)).toFixed(2) + "px";
        // o check acompanha a capa no começo e sai encolhendo antes de as barras entrarem
        E.capaCheck.style.opacity = (1 - saiCheck).toFixed(4);
        E.capaCheck.style.transform = `scale(${M.lerp(1, 0.55, saiCheck).toFixed(4)})`;
      }
      E.rotulo3.style.transform = `translate(${(ROTULO.dx * pm).toFixed(2)}px, ${(ROTULO.dy * pm).toFixed(2)}px)`;
      // equalizador: as barras nascem baixas e ganham altura com mola (a música "entra")
      const amp = M.mola(t - (T.player + 0.16), M.MOLA.suave);
      E.barras.forEach((b, i) => {
        const [f1, p1, f2, p2] = EQ[i];
        const s = 0.5 + 0.3 * Math.sin(2 * Math.PI * f1 * t + p1) + 0.2 * Math.sin(2 * Math.PI * f2 * t + p2);
        b.style.height = (EQ_MAX * (0.25 + 0.75 * s) * M.lerp(0.18, 1, amp)).toFixed(2) + "px";
        b.style.opacity = entraEq.toFixed(4);
      });
      M.materializa(E.sub, M.mola(t - T.sub, M.MOLA.agil), { y: 10, escala: 1 });
    },
  });
})();
