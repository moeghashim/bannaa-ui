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
export NEXT_TELEMETRY_DISABLED=1
npx shadcn@latest init -t next -b ui-sdk --rtl -d -y -n demo --no-monorepo
cd demo
items=()
for item in "$tmp"/r/*.json; do
  if [[ "$item" != "$tmp/r/registry.json" ]]; then items+=("$item"); fi
done
"$root/node_modules/.bin/shadcn" add "${items[@]}" -y --overwrite
app=app
if [[ -d src/app ]]; then app=src/app; fi
cat >"$app/page.tsx" <<'TS'
import { BannaaProvider } from "@/components/bannaa"
import { Dashboard } from "@/components/dashboard"
import { DatePicker } from "@/components/date-picker"

export default function Page() {
  return <BannaaProvider><DatePicker /><Dashboard /></BannaaProvider>
}
TS
npm run build
