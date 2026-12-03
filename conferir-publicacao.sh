#!/usr/bin/env bash
# Conferência antes de publicar no GitHub Pages (usada pelo fluxo do GitHub Actions; pode rodar localmente).
# Interrompe se: faltar arquivo do sistema, config.js não estiver preenchido, ou houver indício de segredo.
set -euo pipefail
cd "${1:-.}"
erro() { echo "::error::$1"; echo "ERRO: $1" >&2; exit 1; }
for f in index.html app.js protecao.js config.js vendor/supabase-2.118.0.js vendor/xlsx-0.18.5.full.min.js; do
  [ -f "$f" ] || erro "arquivo do sistema ausente: $f"
done
grep -qE "SEU-PROJETO|COLE-AQUI" config.js && erro "config.js ainda tem os valores de exemplo; preencha o endereço e a chave publicável do Supabase"
grep -qE "supabaseUrl: *'https://[a-z0-9-]+\.supabase\.co'" config.js || erro "config.js: supabaseUrl deve ser https://<ID>.supabase.co"
grep -qE "supabaseChave: *'(sb_publishable_|eyJ)" config.js || erro "config.js: supabaseChave deve ser a chave PUBLICÁVEL (sb_publishable_...)"
SEG='sb_secret_[A-Za-z0-9_-]{8,}|c2VydmljZV9yb2xl|InNlcnZpY2Vfcm9sZS|postgres(ql)?://[^ ]*:[^ ]*@'
if grep -RIlE --exclude-dir=vendor --exclude-dir=.git --exclude-dir=.github --exclude=conferir-publicacao.sh "$SEG" . ; then
  erro "possível segredo (secret key, service_role ou senha de banco) nos arquivos acima. Nada foi publicado. Remova do repositório e troque a chave no Supabase."
fi
echo "Conferência OK: arquivos do sistema presentes, config.js preenchido com chave publicável, nenhum segredo encontrado."
