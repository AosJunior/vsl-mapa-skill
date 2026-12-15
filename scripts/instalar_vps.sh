#!/usr/bin/env bash
# instalar_vps.sh · instala no bot [EDIÇÃO] Mapa da VPS a correção da edição de vídeo (skill vsl-mapa).
# Roda do Mac. --verificar (padrão) só lê; --aplicar escreve, com cópia de segurança antes.
# Uso e detalhes: instalar_vps.sh --help. Fonte do diagnóstico: docs/vsl/relatorio-vps-vs-mac.md
# (repositório do app), causa 6. Compatível com o bash 3.2 do macOS.
set -euo pipefail

uso() {
  cat <<'AJUDA'
Uso: instalar_vps.sh [--verificar | --aplicar] [--vsl-mapa <pasta>] [--host <ssh>] [--minutos-parado <n>]

Instala no bot [EDIÇÃO] Mapa da VPS a correção da edição de vídeo, em cinco passos:
  1. kit de skills que o bot lê por caminho (~/midia/kit-edicao/skills/), igual ao do Mac;
  2. as mesmas skills em /home/orca/.claude/skills/ do contêiner (a lista da ferramenta Skill);
  3. SOUL.md e memory/regras-edicao.md do bot, a partir de <vsl-mapa>/bot/; no MEMORY.md, só saem as linhas de
     bot/memoria-sai.txt e entram as de bot/memoria-entra.md: o resto, inclusive o que o Junior ensinou depois, fica;
  4. Whisper large-v3 completo (faster-whisper, 3,09 GB), se ainda não existir;
  5. conferência: md5 de cada SKILL.md nos dois destinos, os 3 arquivos do bot e o Whisper carregando.

Skills: decupar, inserir, sonorizar, black-motion e motion-apple (kit-video/skills do claude-descomplicado);
vsl-mapa (a pasta de --vsl-mapa, sem bot/ e sem este script); economizar-tokens, vox-mapa e roteiro-mapa
(.claude/skills do claude-descomplicado). Ficam de fora ._*, .git, node_modules, __pycache__ e .DS_Store;
o que existe só na VPS dessas pastas (um .git, um node_modules) fica onde está.

Modos:
  --verificar   padrão. Só lê a VPS e diz o que faria. No Mac, só uma pasta temporária, apagada no fim.
  --aplicar     faz as mudanças, com cópia de segurança datada antes de sobrescrever, e confere no fim.
                Rode só depois que a sessão dos bots avisar que o pacote operacao está instalado.

Opções:
  --vsl-mapa <pasta>     origem da skill vsl-mapa
                         (padrão: /Users/aosjunior/Developer/claude-descomplicado-wt/edicao-vsl-vps/.claude/skills/vsl-mapa)
  --host <ssh>           host ssh da VPS (padrão: vps-bots)
  --minutos-parado <n>   no --aplicar, o bot precisa estar sem atividade há n minutos para os arquivos
                         dele serem trocados (padrão: 10)
  -h, --help             esta ajuda

Nunca toca em .claude/settings.json, bot.json, CLAUDE.md, AGENTS.md nem em arquivo de env dos bots;
não reinicia serviço nem bot; não mata processo. Linha do MEMORY.md sai pelo `orca-ide bot memory forget`,
porque o Orca devolve a linha tirada de outro jeito.
AJUDA
}

# ---------------------------------------------------------------- configuração
MODO=verificar
HOST=vps-bots
VSL_MAPA=/Users/aosjunior/Developer/claude-descomplicado-wt/edicao-vsl-vps/.claude/skills/vsl-mapa
MINUTOS_PARADO=10

while [ $# -gt 0 ]; do
  case "$1" in
    --verificar) MODO=verificar ;;
    --aplicar) MODO=aplicar ;;
    --vsl-mapa) VSL_MAPA=${2:?--vsl-mapa pede uma pasta}; shift ;;
    --host) HOST=${2:?--host pede um nome}; shift ;;
    --minutos-parado) MINUTOS_PARADO=${2:?--minutos-parado pede um número}; shift ;;
    -h|--help) uso; exit 0 ;;
    *) echo "Opção desconhecida: $1 (veja --help)" >&2; exit 2 ;;
  esac
  shift
done
VSL_MAPA=${VSL_MAPA%/}

KIT_MAC=/Users/aosjunior/Developer/claude-descomplicado/kit-video/skills
CLAUDE_MAC=/Users/aosjunior/Developer/claude-descomplicado/.claude/skills
NOMES="decupar inserir sonorizar black-motion motion-apple vsl-mapa economizar-tokens vox-mapa roteiro-mapa"
ESPERADO="decupar:4738e3e9 inserir:9fb9b6e3 sonorizar:0288b2b9"   # versões do Reels, as do Mac

CT=junior                                  # contêiner incus onde os bots rodam
USR=orca                                   # usuário dos bots dentro dele
MIDIA_HOST=/home/junior/midia              # device "midia" do incus: no contêiner é /home/orca/midia
MIDIA_CT=/home/orca/midia
KIT_REL=kit-edicao/skills
SKILLS_CT=/home/orca/.claude/skills
BOT_CT=/home/orca/.orca/bots/edicao-mapa
BOT_NOME='[EDIÇÃO] Mapa'                   # o nome que o orca-ide aceita em --bot
BOT_ARQS="SOUL.md MEMORY.md memory/regras-edicao.md"
BACKUP_BOT=/home/orca/backups/edicao-mapa
LOCK=/tmp/edicao-render.lock               # lock de render da edição (referencias/bot-vps.md)
FW_PKG='faster-whisper==1.2.1'             # a versão que já está no cache do uv do contêiner
AV_PKG='av==15.1.0'                        # o av 16 tirou o metadata_errors que o faster-whisper 1.2.1 usa; o av<15 não instala aqui
MODELO_DIR=models--Systran--faster-whisper-large-v3   # WhisperModel("large-v3") do faster-whisper
MODELO_BIN_BYTES=3087284237
DOWNLOAD_GB=3,09
LIVRE_MIN_GB=8
DATA=$(date +%Y-%m-%d-%H%M)
PACOTE_REMOTO=/tmp/instalar-vsl-mapa-$DATA.tgz

SSH_OPTS="-o BatchMode=yes -o ConnectTimeout=20 -o ServerAliveInterval=30"

# ---------------------------------------------------------------- utilidades
passo() { printf '\n== %s\n' "$*"; }
log() { printf '%s\n' "$*"; }
aviso() { printf '  AVISO: %s\n' "$*"; }
morre() { printf '\nERRO: %s\n' "$*" >&2; exit 1; }
verbo() { if [ "$MODO" = aplicar ]; then printf '%s' "$2"; else printf '%s' "$1"; fi; }
curto() { printf '%s' "${1:0:8}"; }

# Atribuições de variável para o topo de um script remoto, com aspas seguras.
vars() { local kv; for kv in "$@"; do printf '%s=%q\n' "${kv%%=*}" "${kv#*=}"; done; }
# Script pelo stdin. No host, como o usuário do ssh (ou como $1, via sudo); no contêiner, como orca.
no_host() { ssh $SSH_OPTS "$HOST" 'bash -s'; }
no_host_como() { if [ "$1" = "$USUARIO_SSH" ]; then no_host; else ssh $SSH_OPTS "$HOST" "sudo -n -u $1 bash -s"; fi; }
no_ct() { ssh $SSH_OPTS "$HOST" "sudo -n incus exec $CT -- su - $USR -s /bin/bash"; }

origem() {
  case "$1" in
    decupar|inserir|sonorizar|black-motion|motion-apple) printf '%s' "$KIT_MAC/$1" ;;
    vsl-mapa) printf '%s' "$VSL_MAPA" ;;
    *) printf '%s' "$CLAUDE_MAC/$1" ;;
  esac
}

# Manifesto "caminho<TAB>md5", ordenado, sem lixo do macOS, .git nem node_modules.
manifesto_local() {
  (cd "$1" && find . -type f ! -name '._*' ! -name .DS_Store ! -path '*/.git/*' ! -path '*/node_modules/*' \
    ! -path '*/__pycache__/*' -print0 | xargs -0 md5 -r) | while IFS= read -r l; do p=${l#* }; printf '%s\t%s\n' "${p#./}" "${l%% *}"; done \
    | LC_ALL=C sort
}

# Manifesto remoto: "nome<TAB>caminho<TAB>md5", mais as marcas __AUSENTE__, __LINK__ e __OUTRO_DONO__.
MANIFESTO_REMOTO=$(cat <<'REMOTO'
if ! cd "$DESTINO" 2>/dev/null; then printf '__SEM_DESTINO__\t-\t-\n'; exit 0; fi
for n in $NOMES; do
  if [ -L "$n" ]; then printf '%s\t__LINK__\t%s\n' "$n" "$(readlink "$n")"; continue; fi
  if [ ! -d "$n" ]; then printf '%s\t__AUSENTE__\t-\n' "$n"; continue; fi
  printf '%s\t__OUTRO_DONO__\t%s\n' "$n" "$(find "$n" ! -user "$DONO" 2>/dev/null | wc -l)"
  (cd "$n" && find . -type f ! -name '._*' ! -name .DS_Store ! -path '*/.git/*' ! -path '*/node_modules/*' \
    ! -path '*/__pycache__/*' -print0 | xargs -0 -r md5sum) | while read -r h p; do printf '%s\t%s\t%s\n' "$n" "${p#./}" "$h"; done
done
REMOTO
)

# Aplica as skills num destino. Roda no host (kit) ou no contêiner (orca).
APLICAR_SKILLS_REMOTO=$(cat <<'REMOTO'
set -eu
X=$(mktemp -d /tmp/instalar-vsl-mapa.XXXXXX)
tar -xzf "$PACOTE" -C "$X"
for n in $TROCAR; do
  if [ -d "$DESTINO/$n" ]; then
    mkdir -p "$BACKUP"
    cp -a "$DESTINO/$n" "$BACKUP/$n"
    echo "  $n: cópia de segurança em $BACKUP/$n"
  fi
  if [ -s "$X/__apagar__/$ROTULO/$n" ]; then
    while IFS= read -r p; do
      if [ -n "$p" ] && [ -e "$DESTINO/$n/$p" ]; then rm -f -- "$DESTINO/$n/$p"; echo "  $n: tirou $p (só existia na VPS)"; fi
    done < "$X/__apagar__/$ROTULO/$n"
  fi
  mkdir -p "$DESTINO/$n"
  cp -a "$X/skills/$n/." "$DESTINO/$n/"
  find "$DESTINO/$n" -mindepth 1 -type d -empty ! -path '*/.git*' ! -path '*/node_modules*' ! -path '*/__pycache__*' -delete
  echo "  $n: copiado do Mac"
done
rm -rf "$X"
REMOTO
)

# ---------------------------------------------------------------- 0 · pré-checagem
TMP=$(mktemp -d "${TMPDIR:-/tmp}/instalar-vps.XXXXXX")
LIMPAR_REMOTO=0
limpar() {
  rm -rf "$TMP"
  if [ "$LIMPAR_REMOTO" = 1 ]; then
    { vars P="$PACOTE_REMOTO" C="$CT"; echo 'rm -f "$P"; sudo -n incus exec "$C" -- rm -f "$P" </dev/null'; } | no_host >/dev/null 2>&1 || true
  fi
}
trap limpar EXIT
mkdir -p "$TMP/pacote/skills" "$TMP/pacote/__bot__/memory" "$TMP/pacote/__apagar__/kit" "$TMP/pacote/__apagar__/ct" \
  "$TMP/man" "$TMP/dif" "$TMP/bot.vps"
FALHAS=0
FALHAS_CONF=0

log "instalar_vps.sh · modo: $MODO · host: $HOST · $(date '+%d/%m/%Y %H:%M')"
if [ "$MODO" = aplicar ]; then log "Rode o --aplicar só depois que a sessão dos bots avisar que o pacote operacao está instalado."; fi

passo "0 · Pré-checagem"
for n in $NOMES; do
  o=$(origem "$n")
  [ -f "$o/SKILL.md" ] || morre "origem sem SKILL.md: $o"
done
for f in SOUL.md memory/regras-edicao.md memoria-entra.md memoria-sai.txt; do [ -f "$VSL_MAPA/bot/$f" ] || morre "texto do bot ausente: $VSL_MAPA/bot/$f"; done
for e in $ESPERADO; do
  n=${e%%:*}; m=$(md5 -q "$(origem "$n")/SKILL.md")
  if [ "$(curto "$m")" = "${e#*:}" ]; then log "  origem $n: SKILL.md $(curto "$m"), a versão do Reels esperada"
  else aviso "origem $n mudou desde o diagnóstico: SKILL.md $(curto "$m"), esperado ${e#*:}"; fi
done

PRE=$({ vars CT="$CT" USR="$USR" MIDIA_HOST="$MIDIA_HOST" MIDIA_CT="$MIDIA_CT" KIT_REL="$KIT_REL"; cat <<'REMOTO'
echo "usuario=$(id -un)"
if sudo -n true 2>/dev/null; then echo "sudo=ok"; else echo "sudo=nao"; exit 0; fi
echo "estado=$(sudo -n incus list "$CT" -c s --format csv 2>/dev/null | head -1)"
echo "fonte=$(sudo -n incus config device get "$CT" midia source 2>/dev/null)"
echo "alvo=$(sudo -n incus config device get "$CT" midia path 2>/dev/null)"
echo "dono_kit=$(stat -c %U "$MIDIA_HOST/$KIT_REL" 2>/dev/null)"
echo "ino_host=$(stat -c %i "$MIDIA_HOST/$KIT_REL" 2>/dev/null)"
echo "ino_ct=$(sudo -n incus exec "$CT" -- stat -c %i "$MIDIA_CT/$KIT_REL" </dev/null 2>/dev/null)"
echo "uid_ct=$(sudo -n incus exec "$CT" -- id -u "$USR" </dev/null 2>/dev/null)"
echo "gid_ct=$(sudo -n incus exec "$CT" -- id -g "$USR" </dev/null 2>/dev/null)"
echo "livre_host=$(sudo -n df -B1 --output=avail /var/lib/incus/disks 2>/dev/null | tail -1 | tr -d ' ')"
REMOTO
} | no_host) || morre "o ssh para $HOST falhou"
val() { printf '%s\n' "$PRE" | sed -n "s/^$1=//p" | head -1; }
USUARIO_SSH=$(val usuario)
[ "$(val sudo)" = ok ] || morre "sudo -n não funciona em $HOST"
[ "$(val estado)" = RUNNING ] || morre "contêiner $CT não está rodando (estado: $(val estado))"
[ "$(val fonte)" = "$MIDIA_HOST" ] && [ "$(val alvo)" = "$MIDIA_CT" ] \
  || morre "a montagem midia mudou: fonte '$(val fonte)', alvo '$(val alvo)'"
[ -n "$(val ino_host)" ] && [ "$(val ino_host)" = "$(val ino_ct)" ] || morre "o kit do host e o do contêiner não são a mesma pasta"
DONO_KIT=$(val dono_kit)
UID_CT=$(val uid_ct); GID_CT=$(val gid_ct)
[ -n "$UID_CT" ] || morre "usuário $USR não existe no contêiner $CT"
log "  ssh: $USUARIO_SSH@$HOST, sudo -n ok, contêiner $CT rodando"
log "  montagem: $MIDIA_HOST (host) é $MIDIA_CT (contêiner), device midia do incus; mesma pasta (inode $(val ino_host))"
log "  $USR no contêiner: uid $UID_CT, gid $GID_CT; dono do kit no host: $DONO_KIT"

# ---------------------------------------------------------------- preparo no Mac
for n in $NOMES; do
  ex=(--exclude '._*' --exclude .git --exclude node_modules --exclude __pycache__ --exclude .DS_Store)
  if [ "$n" = vsl-mapa ]; then ex=("${ex[@]}" --exclude /bot --exclude /scripts/instalar_vps.sh); fi
  rsync -a "${ex[@]}" "$(origem "$n")/" "$TMP/pacote/skills/$n/"
  manifesto_local "$TMP/pacote/skills/$n" > "$TMP/man/$n.mac"
done
for f in SOUL.md memory/regras-edicao.md; do cp "$VSL_MAPA/bot/$f" "$TMP/pacote/__bot__/$f"; done
# MEMORY.md: o alvo é o da VPS, menos as linhas de bot/memoria-sai.txt, mais as de bot/memoria-entra.md (passo 3).
alvo_bot() { if [ "$1" = MEMORY.md ]; then printf "%s" "$TMP/pacote/__bot__/MEMORY.md"; else printf "%s" "$VSL_MAPA/bot/$1"; fi; }
compor_memoria() { # atual sai entra saida esquecer
python3 -I - "$@" <<'PY'
import sys
atual, sai, entra, saida, esquecer = sys.argv[1:6]
try:
    linhas = open(atual, encoding="utf-8").read().split("\n")
except FileNotFoundError:
    linhas = ["# Memory", "", "One line per fact, newest first. Longer notes go in memory/<topic>.md.", ""]
prefixos = [p.strip() for p in open(sai, encoding="utf-8") if p.strip() and not p.startswith("#")]
def fato(l):
    return l[2:].split(" · from: ")[0]
tirar = [l for l in linhas if l.startswith("- ") and any(fato(l).startswith(p) for p in prefixos)]
fica = [l for l in linhas if l not in tirar]
ja = set(l for l in fica if l.startswith("- "))
novas = [l.rstrip("\n") for l in open(entra, encoding="utf-8") if l.startswith("- ") and l.rstrip("\n") not in ja]
i = next((k for k, l in enumerate(fica) if l.startswith("- ")), len(fica))
open(saida, "w", encoding="utf-8").write("\n".join(fica[:i] + novas + fica[i:]))
open(esquecer, "w", encoding="utf-8").write("".join(fato(l) + "\n" for l in tirar))
PY
}

md5_mac() { awk -F'\t' '$1=="SKILL.md"{print $2; exit}' "$TMP/man/$1.mac"; }
marca() { awk -F'\t' -v n="$2" -v m="$3" '$1==n && $2==m {print $3; exit}' "$1"; }
comparar() {   # $1 manifesto do Mac, $2 manifesto remoto, $3 skill: linhas N (novo), A (alterado), R (só na VPS)
  awk -F'\t' -v n="$3" '
    NR==FNR { mac[$1]=$2; next }
    $1==n && $2!="__LINK__" && $2!="__AUSENTE__" && $2!="__OUTRO_DONO__" { vps[$2]=$3 }
    END { for (p in mac) { if (!(p in vps)) print "N\t" p; else if (mac[p]!=vps[p]) print "A\t" p }
          for (p in vps) if (!(p in mac)) print "R\t" p }' "$1" "$2" | LC_ALL=C sort
}
ler_manifesto() {   # $1 rótulo, $2 destino, $3 dono esperado
  if [ "$1" = kit ]; then
    { vars DESTINO="$2" NOMES="$NOMES" DONO="$3"; printf '%s\n' "$MANIFESTO_REMOTO"; } | no_host > "$TMP/man/$1.vps"
  else
    { vars DESTINO="$2" NOMES="$NOMES" DONO="$3"; printf '%s\n' "$MANIFESTO_REMOTO"; } | no_ct > "$TMP/man/$1.vps"
  fi
  if grep -q '^__SEM_DESTINO__' "$TMP/man/$1.vps"; then morre "destino $2 não existe"; fi
}

# Planeja um destino: diz o que mudaria e grava a lista de troca e a de arquivos a tirar.
planejar() {   # $1 rótulo, $2 destino
  local n est mv mm nn na nr lista
  : > "$TMP/trocar.$1"
  for n in $NOMES; do
    mm=$(md5_mac "$n")
    est=$(marca "$TMP/man/$1.vps" "$n" __LINK__)
    if [ -n "$est" ]; then aviso "$n em $2 é link para $est; link não é trocado, fica como está"; FALHAS=$((FALHAS+1)); continue; fi
    comparar "$TMP/man/$n.mac" "$TMP/man/$1.vps" "$n" > "$TMP/dif/$1.$n"
    if [ ! -s "$TMP/dif/$1.$n" ]; then log "  $n: igual ao Mac (SKILL.md $(curto "$mm")), nada a fazer"; continue; fi
    nn=$(grep -c '^N' "$TMP/dif/$1.$n" || true); na=$(grep -c '^A' "$TMP/dif/$1.$n" || true); nr=$(grep -c '^R' "$TMP/dif/$1.$n" || true)
    grep '^R' "$TMP/dif/$1.$n" | cut -f2- > "$TMP/pacote/__apagar__/$1/$n" || true
    echo "$n" >> "$TMP/trocar.$1"
    if [ -n "$(marca "$TMP/man/$1.vps" "$n" __AUSENTE__)" ]; then
      log "  $n: ausente; $(verbo entraria entrou) do Mac com $nn arquivos (SKILL.md $(curto "$mm"))"
    else
      mv=$(awk -F'\t' -v n="$n" '$1==n && $2=="SKILL.md"{print $3; exit}' "$TMP/man/$1.vps")
      log "  $n: SKILL.md $(curto "${mv:-ausente}") -> $(curto "$mm"); $(verbo trocaria trocou) $na alterados, $(verbo poria pôs) $nn novos, $(verbo tiraria tirou) $nr que só existem na VPS (ficam na cópia)"
      lista=$(head -6 "$TMP/dif/$1.$n" | awk -F'\t' '{t=($1=="A"?"muda":($1=="N"?"novo":"sai")); printf "%s%s %s", (NR>1?", ":""), t, $2}')
      if [ -n "$lista" ]; then
        if [ $((na+nn+nr)) -gt 6 ]; then lista="$lista ..."; fi
        log "      ex.: $lista"
      fi
      od=$(marca "$TMP/man/$1.vps" "$n" __OUTRO_DONO__)
      if [ "${od:-0}" -gt 0 ]; then aviso "$n tem $od arquivos com outro dono em $2; a cópia pode falhar neles"; fi
    fi
  done
}

# ---------------------------------------------------------------- 1 · kit
passo "1 · Kit que o bot lê por caminho: $MIDIA_HOST/$KIT_REL (no contêiner, $MIDIA_CT/$KIT_REL)"
ler_manifesto kit "$MIDIA_HOST/$KIT_REL" "$DONO_KIT"
planejar kit "$MIDIA_HOST/$KIT_REL"
BACKUP_KIT="$MIDIA_HOST/kit-edicao/skills-copia-$DATA"
if [ -s "$TMP/trocar.kit" ]; then
  log "  cópia de segurança $(verbo iria foi) para $BACKUP_KIT/ (no contêiner, $MIDIA_CT/kit-edicao/skills-copia-$DATA/), como dono $DONO_KIT"
fi

# ---------------------------------------------------------------- 2 · ~/.claude/skills
passo "2 · Skills da ferramenta Skill: $SKILLS_CT (contêiner $CT, usuário $USR)"
ler_manifesto ct "$SKILLS_CT" "$USR"
planejar ct "$SKILLS_CT"
BACKUP_CT="/home/orca/.claude/skills-copia-$DATA"
if [ -s "$TMP/trocar.ct" ]; then log "  cópia de segurança $(verbo iria foi) para $BACKUP_CT/ (fora de skills/, para não virar skill repetida)"; fi

# ---------------------------------------------------------------- 3 · arquivos do bot
passo "3 · Instruções do bot: $BOT_CT"
B64=$({ vars B="$BOT_CT"; cat <<'REMOTO'
cd "$B" 2>/dev/null || exit 0
L=""; for f in SOUL.md MEMORY.md memory/regras-edicao.md; do [ -f "$f" ] && L="$L $f"; done
[ -n "$L" ] && tar -czf - $L | base64 -w0
exit 0
REMOTO
} | no_ct)
if [ -n "$B64" ]; then printf '%s' "$B64" | base64 -D | tar -xzf - -C "$TMP/bot.vps"; fi
PARADO=$({ vars BOT_NOME="$BOT_NOME"; cat <<'REMOTO'
timeout 30 orca-ide bot chats --bot "$BOT_NOME" --json </dev/null 2>/dev/null | python3 -c '
import json, sys, time
try:
    cs = json.load(sys.stdin)["result"]["chats"]
    print(int((time.time() - max(c.get("lastActivityAt") or 0 for c in cs) / 1000) // 60))
except Exception:
    print("?")'
REMOTO
} | no_ct)
log "  última atividade do bot: há ${PARADO} min"
compor_memoria "$TMP/bot.vps/MEMORY.md" "$VSL_MAPA/bot/memoria-sai.txt" "$VSL_MAPA/bot/memoria-entra.md" \
  "$TMP/pacote/__bot__/MEMORY.md" "$TMP/pacote/__apagar__/memoria"
ESCREVER=""
for f in $BOT_ARQS; do
  if [ -f "$TMP/bot.vps/$f" ] && cmp -s "$TMP/bot.vps/$f" "$(alvo_bot "$f")"; then log "  $f: já está como deve ficar, nada a fazer"; continue; fi
  ESCREVER="$ESCREVER $f"
  if [ -f "$TMP/bot.vps/$f" ]; then
    log "  $f: $(verbo 'seria trocado' 'foi trocado') (md5 $(curto "$(md5 -q "$TMP/bot.vps/$f")") -> $(curto "$(md5 -q "$(alvo_bot "$f")")")). Diferença:"
    diff -u "$TMP/bot.vps/$f" "$(alvo_bot "$f")" | tail -n +3 | sed 's/^/      /' | head -60 || true
  else
    log "  $f: ausente; $(verbo 'seria criado' 'foi criado')"
  fi
done
if [ -s "$TMP/pacote/__apagar__/memoria" ]; then
  log "  linhas do MEMORY.md que $(verbo sairiam saíram) pelo orca-ide bot memory forget --bot '$BOT_NOME':"
  sed 's/^/      - /' "$TMP/pacote/__apagar__/memoria"
fi
if [ -n "$ESCREVER" ]; then log "  cópia de segurança $(verbo iria foi) para $BACKUP_BOT/$DATA/; .claude/settings.json, bot.json, CLAUDE.md, AGENTS.md e o journal ficam intocados"; fi

# ---------------------------------------------------------------- 4 · whisper
passo "4 · Whisper large-v3 completo no contêiner (formato do faster-whisper, WhisperModel(\"large-v3\"))"
WH=$({ vars MODELO_DIR="$MODELO_DIR"; cat <<'REMOTO'
H=${HF_HUB_CACHE:-${HF_HOME:-$HOME/.cache/huggingface}/hub}
bin=$(ls -1 "$H/$MODELO_DIR"/snapshots/*/model.bin 2>/dev/null | head -1)
tam=0; [ -n "$bin" ] && tam=$(stat -L -c %s "$bin" 2>/dev/null || echo 0)
echo "cache=$H"
echo "bin=$bin"
echo "tam=$tam"
echo "livre=$(df -B1 --output=avail "$HOME" | tail -1 | tr -d ' ')"
echo "uv=$(command -v uv 2>/dev/null)"
echo "fw=$(ls -d "$HOME"/.cache/uv/archive-v0/*/faster_whisper-*.dist-info 2>/dev/null | sed 's/.*faster_whisper-//; s/\.dist-info//' | sort -u | tr '\n' ' ')"
echo "turbo=$(ls -d "$H"/models--*turbo* 2>/dev/null | sed 's|.*/||' | tr '\n' ' ')"
REMOTO
} | no_ct)
wv() { printf '%s\n' "$WH" | sed -n "s/^$1=//p" | head -1; }
gb() { awk -v b="${1:-0}" 'BEGIN{printf "%.0f", b/1073741824}'; }
LIVRE_CT=$(wv livre); LIVRE_HOST=$(val livre_host)
log "  cache do Hugging Face: $(wv cache)"
log "  uv: $(wv uv); faster-whisper no cache do uv: $(wv fw); já baixado: $(wv turbo)"
log "  disco livre: contêiner $(gb "$LIVRE_CT") GiB; host $(gb "$LIVRE_HOST") GiB (o disco do contêiner é uma imagem esparsa no host, então o download gasta o do host)"
PRECISA_MODELO=0
if [ "$(wv tam)" = "$MODELO_BIN_BYTES" ]; then
  log "  large-v3 já existe ($(wv bin)); pula o download"
else
  PRECISA_MODELO=1
  if [ "$(wv tam)" != 0 ]; then aviso "model.bin com tamanho $(wv tam), esperado $MODELO_BIN_BYTES; o download completa"; fi
  log "  $(verbo baixaria baixou) $DOWNLOAD_GB GB (Systran/faster-whisper-large-v3: model.bin, config, tokenizer, vocabulário) com: uv run --with $FW_PKG ... download_model(\"large-v3\")"
  if [ "$(gb "$LIVRE_CT")" -lt "$LIVRE_MIN_GB" ] || [ "$(gb "$LIVRE_HOST")" -lt "$LIVRE_MIN_GB" ]; then
    aviso "menos de $LIVRE_MIN_GB GiB livres; o download não roda"
    PRECISA_MODELO=2
  fi
fi
[ -n "$(wv uv)" ] || { aviso "uv ausente no contêiner"; PRECISA_MODELO=2; }

# ---------------------------------------------------------------- aplicar
if [ "$MODO" = aplicar ]; then
  passo "Aplicando"
  case "$PARADO" in ''|*[!0-9]*) BOT_OK=0 ;; *) if [ "$PARADO" -ge "$MINUTOS_PARADO" ]; then BOT_OK=1; else BOT_OK=0; fi ;; esac
  if [ -s "$TMP/trocar.kit" ] || [ -s "$TMP/trocar.ct" ] || [ -n "$ESCREVER" ]; then
    COPYFILE_DISABLE=1 tar --no-xattrs --no-mac-metadata -C "$TMP/pacote" -czf "$TMP/pacote.tgz" .
    ssh $SSH_OPTS "$HOST" "cat > '$PACOTE_REMOTO' && chmod 644 '$PACOTE_REMOTO'" < "$TMP/pacote.tgz"
    LIMPAR_REMOTO=1
    ssh $SSH_OPTS "$HOST" "sudo -n incus file push '$PACOTE_REMOTO' '$CT$PACOTE_REMOTO' --uid $UID_CT --gid $GID_CT --mode 0644"
    log "  pacote enviado: $PACOTE_REMOTO no host e no contêiner (uid $UID_CT)"
  fi
  if [ -s "$TMP/trocar.kit" ]; then
    log "  [1 · kit]"
    { vars PACOTE="$PACOTE_REMOTO" DESTINO="$MIDIA_HOST/$KIT_REL" BACKUP="$BACKUP_KIT" ROTULO=kit TROCAR="$(tr '\n' ' ' < "$TMP/trocar.kit")"
      printf '%s\n' "$APLICAR_SKILLS_REMOTO"; } | no_host_como "$DONO_KIT" || { aviso "o passo 1 falhou"; FALHAS=$((FALHAS+1)); }
  fi
  if [ -s "$TMP/trocar.ct" ]; then
    log "  [2 · ~/.claude/skills]"
    { vars PACOTE="$PACOTE_REMOTO" DESTINO="$SKILLS_CT" BACKUP="$BACKUP_CT" ROTULO=ct TROCAR="$(tr '\n' ' ' < "$TMP/trocar.ct")"
      printf '%s\n' "$APLICAR_SKILLS_REMOTO"; } | no_ct || { aviso "o passo 2 falhou"; FALHAS=$((FALHAS+1)); }
  fi
  if [ -n "$ESCREVER" ]; then
    log "  [3 · bot]"
    if [ "$BOT_OK" = 1 ]; then
      { vars PACOTE="$PACOTE_REMOTO" B="$BOT_CT" BK="$BACKUP_BOT/$DATA" BOT_NOME="$BOT_NOME" ESCREVER="$ESCREVER"; cat <<'REMOTO'
set -eu
X=$(mktemp -d /tmp/instalar-vsl-mapa.XXXXXX)
tar -xzf "$PACOTE" -C "$X"
mkdir -p "$BK/memory"
for f in SOUL.md MEMORY.md memory/regras-edicao.md; do if [ -f "$B/$f" ]; then cp -a "$B/$f" "$BK/$f"; fi; done
echo "  cópia de segurança dos 3 arquivos em $BK"
ok_mem=1
if [ -s "$X/__apagar__/memoria" ]; then
  while IFS= read -r fato; do
    if [ -z "$fato" ]; then continue; fi
    if timeout 60 orca-ide bot memory forget --bot "$BOT_NOME" --fact "$fato" </dev/null >/dev/null 2>&1; then
      echo "  esqueceu: $fato"
    else
      echo "  FALHOU o forget: $fato"; ok_mem=0
    fi
  done < "$X/__apagar__/memoria"
fi
for f in $ESCREVER; do
  if [ "$f" = MEMORY.md ] && [ "$ok_mem" = 0 ]; then
    echo "  MEMORY.md não foi trocado: um forget falhou, e linha tirada fora do forget volta no fim do turno"; continue
  fi
  mkdir -p "$(dirname "$B/$f")"
  cp "$X/__bot__/$f" "$B/$f.novo.$$"; chmod 664 "$B/$f.novo.$$"; mv -f "$B/$f.novo.$$" "$B/$f"
  echo "  escreveu $f"
done
rm -rf "$X"
REMOTO
      } | no_ct || { aviso "o passo 3 falhou"; FALHAS=$((FALHAS+1)); }
    else
      aviso "o bot teve atividade há ${PARADO} min (mínimo: $MINUTOS_PARADO); os arquivos dele não foram trocados. Rode de novo quando ele estiver parado."
      FALHAS=$((FALHAS+1))
    fi
  fi
  if [ "$PRECISA_MODELO" = 1 ]; then
    log "  [4 · whisper] baixando $DOWNLOAD_GB GB; leva alguns minutos"
    { vars FW_PKG="$FW_PKG" AV_PKG="$AV_PKG"; cat <<'REMOTO'
nice -n 10 uv run --quiet --with "$FW_PKG" --with "$AV_PKG" python -c 'from faster_whisper.utils import download_model; print("  baixado em", download_model("large-v3"))' </dev/null
REMOTO
    } | no_ct || { aviso "o download do large-v3 falhou"; FALHAS=$((FALHAS+1)); }
  elif [ "$PRECISA_MODELO" = 2 ]; then
    FALHAS=$((FALHAS+1))
  fi
fi

# ---------------------------------------------------------------- 5 · conferência
passo "5 · Conferência$( [ "$MODO" = verificar ] && printf ' (estado de hoje; o --aplicar repete depois de instalar)')"
if [ "$MODO" = aplicar ]; then
  ler_manifesto kit "$MIDIA_HOST/$KIT_REL" "$DONO_KIT"
  ler_manifesto ct "$SKILLS_CT" "$USR"
fi
printf '  %-18s %-9s %-9s %-16s %s\n' skill Mac kit .claude/skills "árvore inteira"
for n in $NOMES; do
  mm=$(md5_mac "$n")
  mk=$(awk -F'\t' -v n="$n" '$1==n && $2=="SKILL.md"{print $3; exit}' "$TMP/man/kit.vps")
  mc=$(awk -F'\t' -v n="$n" '$1==n && $2=="SKILL.md"{print $3; exit}' "$TMP/man/ct.vps")
  dk=$(comparar "$TMP/man/$n.mac" "$TMP/man/kit.vps" "$n" | wc -l | tr -d ' ')
  dc=$(comparar "$TMP/man/$n.mac" "$TMP/man/ct.vps" "$n" | wc -l | tr -d ' ')
  ok=igual
  if [ "$dk" != 0 ] || [ "$dc" != 0 ]; then ok="difere (kit: $dk arquivos, .claude/skills: $dc)"; FALHAS_CONF=1; fi
  printf '  %-18s %-9s %-9s %-16s %s\n' "$n" "$(curto "$mm")" "$(curto "${mk:-ausente}")" "$(curto "${mc:-ausente}")" "$ok"
done
CONF=$({ vars K="$MIDIA_HOST/$KIT_REL"; echo 'echo "kit=$(grep -c "^## 6. Conferir a fala" "$K/sonorizar/SKILL.md" 2>/dev/null)"'; } | no_host)
CONF2=$({ vars S="$SKILLS_CT"; echo 'echo "ct=$(grep -c "^## 6. Conferir a fala" "$S/sonorizar/SKILL.md" 2>/dev/null)"'; } | no_ct)
log "  sonorizar com \"## 6. Conferir a fala\": kit ${CONF#kit=}, .claude/skills ${CONF2#ct=} (1 = versão do Reels)"
if [ "$MODO" = aplicar ]; then
  rm -rf "$TMP/bot.vps"; mkdir -p "$TMP/bot.vps"
  B64=$({ vars B="$BOT_CT"; cat <<'REMOTO'
cd "$B" 2>/dev/null || exit 0
L=""; for f in SOUL.md MEMORY.md memory/regras-edicao.md; do [ -f "$f" ] && L="$L $f"; done
[ -n "$L" ] && tar -czf - $L | base64 -w0
exit 0
REMOTO
  } | no_ct)
  if [ -n "$B64" ]; then printf '%s' "$B64" | base64 -D | tar -xzf - -C "$TMP/bot.vps"; fi
fi
for f in $BOT_ARQS; do
  if [ -f "$TMP/bot.vps/$f" ] && cmp -s "$TMP/bot.vps/$f" "$(alvo_bot "$f")"; then log "  bot $f: como deve ficar"
  else log "  bot $f: $( [ -f "$TMP/bot.vps/$f" ] && printf 'difere do repositório' || printf 'ausente')"; FALHAS_CONF=1; fi
done
if [ "$MODO" = aplicar ]; then
  TESTE=$({ vars MODELO_DIR="$MODELO_DIR" FW_PKG="$FW_PKG" AV_PKG="$AV_PKG" LOCK="$LOCK"; cat <<'REMOTO'
set -o pipefail
H=${HF_HUB_CACHE:-${HF_HOME:-$HOME/.cache/huggingface}/hub}
bin=$(ls -1 "$H/$MODELO_DIR"/snapshots/*/model.bin 2>/dev/null | head -1)
echo "tam=$( [ -n "$bin" ] && stat -L -c %s "$bin" || echo 0)"
[ -n "$bin" ] || exit 0
A=$HOME/.local/opt/whisper/amostra.wav
if [ ! -f "$A" ]; then
  A=/tmp/instalar-vsl-mapa-teste.wav
  ffmpeg -v error -y -f lavfi -i "sine=frequency=440:duration=3" -ar 16000 -ac 1 "$A" </dev/null
fi
PY=$(cat <<'P'
import sys, time
from faster_whisper import WhisperModel
t0 = time.time()
m = WhisperModel("large-v3", device="cpu", compute_type="int8")
t1 = time.time()
segs, info = m.transcribe(sys.argv[1], word_timestamps=True, condition_on_previous_text=False)
txt = " ".join(s.text.strip() for s in segs)
print("teste=carregou em %.0f s; %.0f s de áudio transcritos em %.0f s; idioma %s: %s"
      % (t1 - t0, info.duration, time.time() - t1, info.language, txt[:100]))
P
)
if ! flock -w 300 "$LOCK" nice -n 10 env HF_HUB_OFFLINE=1 uv run --quiet --with "$FW_PKG" --with "$AV_PKG" python -c "$PY" "$A" </dev/null 2>&1 | tail -3; then
  echo "teste=falhou (ou o lock $LOCK ficou ocupado por mais de 5 min)"
fi
REMOTO
  } | no_ct) || true
  tam=$(printf '%s\n' "$TESTE" | sed -n 's/^tam=//p' | head -1)
  if [ "$tam" = "$MODELO_BIN_BYTES" ]; then log "  whisper: model.bin com $MODELO_BIN_BYTES bytes"; else log "  whisper: model.bin ausente ou incompleto ($tam bytes)"; FALHAS_CONF=1; fi
  printf '%s\n' "$TESTE" | grep -v '^tam=' | sed 's/^teste=//; s/^/  whisper: /'
  printf '%s\n' "$TESTE" | grep -q '^teste=carregou' || FALHAS_CONF=1
else
  if [ "$PRECISA_MODELO" = 0 ]; then log "  whisper: large-v3 presente; o teste de carga roda no --aplicar (aqui ele criaria ambiente no cache do uv)"
  else log "  whisper: large-v3 ausente; o teste de carga roda no --aplicar, depois do download"; fi
fi

passo "Resumo"
if [ "$MODO" = verificar ]; then
  log "  Modo verificar: nada foi escrito na VPS. Para instalar: $0 --aplicar"
  exit 0
fi
if [ "$FALHAS" = 0 ] && [ "$FALHAS_CONF" = 0 ]; then
  log "  Tudo instalado e conferido. Cópias: $BACKUP_KIT, $BACKUP_CT, $BACKUP_BOT/$DATA (as que existirem)."
  exit 0
fi
log "  Ficou pendência ($FALHAS no passo a passo, conferência $( [ "$FALHAS_CONF" = 0 ] && printf ok || printf 'com diferença')). Leia os avisos acima; o script é idempotente e pode rodar de novo."
exit 1
