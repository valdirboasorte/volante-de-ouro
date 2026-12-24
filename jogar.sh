#!/bin/sh
# Volante de Ouro: abre o jogo no navegador, com o 3D e os sons (Linux e Mac).
# O navegador não deixa uma página aberta direto da pasta ler as texturas e os sons; por isso este
# atalho liga um servidor só nesta máquina (http://localhost:4338). Nada sai do computador.
# Uso: dois cliques em "Executar no terminal", ou  sh jogar.sh  dentro da pasta. Ctrl+C encerra.
cd "$(dirname "$0")" || exit 1
PORTA=4338
URL="http://localhost:$PORTA/"

abrir() {
  if command -v xdg-open >/dev/null 2>&1; then xdg-open "$URL" >/dev/null 2>&1
  elif command -v open >/dev/null 2>&1; then open "$URL"
  else echo "Abra $URL no navegador."; fi
}

if ! command -v python3 >/dev/null 2>&1; then
  echo "Falta o Python 3. Instale-o e rode este arquivo de novo."
  exit 1
fi

echo "Volante de Ouro em $URL"
echo "Deixe esta janela aberta enquanto joga. Ctrl+C encerra."
(sleep 1; abrir) &
exec python3 -m http.server "$PORTA" --bind 127.0.0.1
