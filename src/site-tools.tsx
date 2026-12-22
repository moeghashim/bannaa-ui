import { useState } from "react"
import { Copy, Check } from "lucide-react"
import { Button } from "./components/ui/button"

export const en = new URLSearchParams(location.search).get("lang") === "en"
export const t = (ar: string, english: string) => (en ? english : ar)
// The site is served at both /bannaa-ui/ and /ui, where "./" would mean "/".
const root = location.pathname
export const llms = root.replace(/\/?$/, "/llms.txt")
export const href = (page: string) =>
  root + (page ? "?" + page : "") + (en ? (page ? "&" : "?") + "lang=en" : "")
export const repo = "https://github.com/moeghashim/bannaa-ui"
export const command = (item: string) =>
  "npx shadcn@latest add moeghashim/bannaa-ui/" + item
/** Creates a Vite app with the dashboard, so it needs no existing project. */
export const createApp =
  "npx shadcn@latest init -t vite -b ui-sdk --rtl -d -y -n demo --no-monorepo moeghashim/bannaa-ui/dashboard"
export const themeNames: Record<string, string> = {
  bannaa: t("بنّاء", "Bannaa"),
  terminal: t("طرفية", "Terminal"),
  diwan: t("ديوان", "Diwan"),
  zellij: t("زليج", "Zellij"),
}
export function CopyButton({
  value,
  label = t("نسخ", "Copy"),
}: {
  value: string
  label?: string
}) {
  const [message, set] = useState("")
  return (
    <Button
      aria-live="polite"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          set(t("تم النسخ", "Copied"))
        } catch {
          set(t("تعذّر النسخ", "Copy failed"))
        }
        setTimeout(() => set(""), 2200)
      }}
    >
      {message ? <Check /> : <Copy />}
      {message || label}
    </Button>
  )
}
export function Command({
  item,
  value = command(item),
}: {
  item: string
  value?: string
}) {
  return (
    <div className="command">
      <bdi dir="ltr">{value}</bdi>
      <CopyButton value={value} />
    </div>
  )
}
