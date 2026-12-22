#!/usr/bin/env bash
set -euo pipefail
root="$PWD"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
npx shadcn build -o "$tmp/r"
# Resolve only this repo's GitHub references locally. Keep upstream items live.
node --input-type=module - "$tmp/r" <<'JS'
import fs from 'node:fs'
const dir=process.argv[2]
for(const file of fs.readdirSync(dir)){
 const path=dir+"/"+file
 const item=JSON.parse(fs.readFileSync(path))
 if(!item.registryDependencies)continue
 item.registryDependencies=item.registryDependencies.map(d=>d.startsWith("moeghashim/bannaa-ui/")?dir+"/"+d.split("/").pop()+".json":d)
 fs.writeFileSync(path,JSON.stringify(item))
}
JS
cd "$tmp"
npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo
cd demo
npx shadcn@latest add "$tmp/r/theme-zellij.json" -y
grep -q 'theme-zellij.css' src/index.css
npm run build
grep -q 'data-theme=.*zellij' dist/assets/*.css
"$root/node_modules/.bin/shadcn" add "$tmp/r/dashboard.json" "$tmp/r/chart-bar.json" -y --overwrite
cat >src/main.tsx <<'TS'
import "./index.css"
import { createRoot } from "react-dom/client"
import { BannaaProvider } from "@/components/bannaa"
import { Dashboard } from "@/components/dashboard"

createRoot(document.getElementById("root")!).render(
  <BannaaProvider><Dashboard /></BannaaProvider>
)
TS
npm run build
