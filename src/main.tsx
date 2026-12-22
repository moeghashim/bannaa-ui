import "./index.css"
import "./site.css"
import { createRoot } from "react-dom/client"
import { useState } from "react"
import {
  BannaaProvider,
  useBannaa,
  themes,
  type Settings,
} from "./components/bannaa"
import { Dashboard } from "./components/dashboard"
import { Gallery } from "./gallery"
import { formatNumber } from "./lib/arabic"
function Options<K extends keyof Settings>({
  name,
  label,
  values,
}: {
  name: K
  label: string
  values: readonly Settings[K][]
}) {
  const prefs = useBannaa()
  const labels: Record<string, string> = {
    bannaa: "بنّاء",
    terminal: "طرفية",
    diwan: "ديوان",
    zellij: "زليج",
    light: "فاتح",
    dark: "داكن",
    gregory: "ميلادي",
    "islamic-umalqura": "هجري",
    latn: formatNumber(123),
    arab: formatNumber(123, "arab"),
  }
  return (
    <div role="group" aria-label={label}>
      <span>{label}</span>
      {values.map((v) => (
        <button
          key={v}
          aria-pressed={prefs[name] === v}
          onClick={() => prefs.update({ [name]: v })}
        >
          {labels[v]}
        </button>
      ))}
    </div>
  )
}
function Site() {
  const gallery = new URLSearchParams(location.search).has("gallery")
  const [copied, set] = useState("")
  return (
    <>
      <header className="strip">
        <Options name="theme" label="السمة" values={themes} />
        <Options name="mode" label="المظهر" values={["light", "dark"]} />
        <Options name="digits" label="الأرقام" values={["latn", "arab"]} />
        <Options
          name="calendar"
          label="التقويم"
          values={["gregory", "islamic-umalqura"]}
        />
        <a href={gallery ? "./" : "?gallery"}>
          {gallery ? "لوحة التحكم" : "المكوّنات"}
        </a>
        <a
          href="#install"
          onClick={(e) => {
            e.preventDefault()
            document.getElementById("install")?.scrollIntoView()
          }}
        >
          التثبيت
        </a>
      </header>
      {gallery ? <Gallery /> : <Dashboard />}
      <footer className="grid gap-3 p-6" id="install">
        <h2>التثبيت</h2>
        {[
          "start",
          "dashboard",
          "arabic",
          "chart-line",
          "chart-bar",
          ...themes.map((v) => "theme-" + v),
        ].map((item) => {
          const cmd = "npx shadcn@latest add moeghashim/bannaa-ui/" + item
          return (
            <div key={item} className="flex flex-wrap items-center gap-3">
              <button
                className="rounded border border-input px-3"
                onClick={async () => {
                  await navigator.clipboard.writeText(cmd)
                  set(item)
                }}
              >
                {copied === item ? "تم النسخ" : "نسخ"}
              </button>
              <bdi dir="ltr" className="font-mono text-sm break-all">
                {cmd}
              </bdi>
            </div>
          )
        })}
      </footer>
    </>
  )
}
createRoot(document.getElementById("root")!).render(
  <BannaaProvider hash>
    <Site />
  </BannaaProvider>
)
