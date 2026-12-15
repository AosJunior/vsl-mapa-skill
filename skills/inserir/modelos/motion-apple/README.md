# Reel com motion no estilo Apple (modelo)

O código vem do Reel "o Claude dá um pau no ChatGPT", sobre os mods do Claude Code, de 24/10/2026. Para outro vídeo,
reaproveite o motor e troque as cenas. O contrato que os agentes seguiram é o `LEIAME.md`: zonas, API do motor,
linha do tempo e régua Apple e anti-slop.

- `motor.js`: o vídeo vai para uma janela com a geometria de cada trecho (`roteiro.palco[].geo`).
  - A `dividida`, do gancho, põe o vídeo na metade de baixo.
  - O `palco` é a janela arredondada embaixo, com o rosto centralizado pelo Vision e o vídeo desfocado de fundo.
  - O motor ainda traz:
    - molas no estilo SwiftUI;
    - foco para trechos sem rosto (`roteiro.foco`);
    - zoom seco em tela cheia (`roteiro.zoom`);
    - janela que recua no fim (`roteiro.quadro_some`).
  - Carrega todas as fontes antes das cenas.
- `render.mjs`: grava quadro a quadro com Playwright e monta o vídeo com FFmpeg.
  - `--pagina` renderiza outra página (ex.: duas versões do gancho).
  - Em 1080, use `--escala 1 --fundo 1080 --trabalhadores 3` (92 s levaram 8 min).
- `cenas/`, deste Reel:
  - `gancho`: luta no ringue em tela dividida, com título que desliza, HUD de vida, impacto e K.O.
  - `claudecode`: app do Claude abrindo do ícone, aviso de mods, faixa de frameworks e lista.
  - `arvore`: painel do mod com câmera virtual, contadores e a árvore de delegação.
  - `prompt`: prompt digitado palavra a palavra com a fala, print à iOS e medidor de contexto.
  - `final`: perfil do Instagram com Seguir → Seguindo e o cartão final no centro.
  - `legenda`: letra sincronizada à Apple Music.
- `cenas/_alternativas/gancho-b.*`: a versão do gancho que perdeu (placar com faixas brancas).
- `cenas/_reel-editado-pelo-claude/`: as cenas do Reel de 23/10 (conversa, perfil, frase com explosão, dock de
  apps, final com ECD). Usam o formato antigo do roteiro e servem só de referência de técnica.
- `dados/reais.json`: os dados reais que as cenas leem. Em outro vídeo, troque pelo do vídeo novo.

O que é de cada vídeo e não vem no modelo:
- `fundo/<res>/fNNNNN.jpg`: os quadros do vídeo, extraídos com ffmpeg (`-start_number 0`).
- `dados/palavras.json`: as palavras da transcrição do corte, com as correções.
- `dados/rostos.json`: rostos achados com `swift ferramentas/rostos.swift fundo/540 dados/rostos-brutos.json 2` e
  processados com `python3 ferramentas/rostos_processa.py <n_quadros> "<de>-<ate>,..."` (só os trechos de selfie).
- `fontes/`: SF Pro (Display, Text, Rounded), New York e SF Mono, copiadas de `/Library/Fonts`,
  `/System/Library/Fonts` e `/System/Applications/Utilities/Terminal.app/Contents/Resources/Fonts`.
- `../brutos/imagens`: ícones da App Store (iTunes Search API, `artworkUrl512` trocando para 1024x1024bb.png) e fotos
  de perfil (ScrapeCreators).
