#!/usr/bin/env bash
set -euo pipefail
root="$PWD"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"
npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo
cd demo
node "$root/scripts/create-theme.mjs" --name acme --brand "#0B6E4F"
npx shadcn@latest add ./theme-acme.json -y
cmp theme-acme.css src/components/theme-acme.css
echo 'import "./components/theme-acme.css"' >>src/main.tsx
npm run build
