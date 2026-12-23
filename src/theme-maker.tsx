import { useMemo, useState } from "react"
import { Button } from "./components/ui/button"
import { Input } from "./components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui/select"
import { SelectLabel } from "@ui-sdk/react/select"
import { Dashboard } from "./components/dashboard"
import { useBannaa } from "./components/bannaa"
import { arabicFilter, formatNumber } from "./lib/arabic"
import {
  choices,
  createTheme,
  defaults,
  readTheme,
  validate,
  type Recipe,
} from "./lib/create-theme"
import { Shuffle, Download, Link, Check } from "lucide-react"
import "./theme-maker.css"

const presets: Recipe[] = [
  { ...defaults, name: "palm", second: "#ae6430" },
  {
    name: "ink",
    brand: "#68378d",
    second: "#208579",
    structure: "grid",
    font: "plex",
    warmth: "neutral",
    corners: "square",
  },
  {
    name: "sumac",
    brand: "#a83334",
    second: "#987122",
    structure: "lines",
    font: "naskh",
    warmth: "warm",
    corners: "square",
  },
  {
    name: "sea",
    brand: "#154db3",
    second: "#ffca64",
    structure: "sidebar",
    font: "alexandria",
    warmth: "cool",
    corners: "round",
  },
]
const labels = {
  warmth: "درجة الخلفية",
  neutral: "محايدة",
  warm: "دافئة",
  cool: "باردة",
  corners: "الزوايا",
  soft: "ناعمة",
  square: "حادة",
  round: "مستديرة",
  font: "الخط",
  baloo: "بالو بهائي جان",
  plex: "آي بي إم بلكس",
  naskh: "نوتو نسخ",
  alexandria: "الإسكندرية",
  structure: "التخطيط",
  cards: "بطاقات",
  grid: "شبكة بإطارات",
  lines: "خطوط فاصلة",
  sidebar: "شريط جانبي ملوّن",
}
const roles: Record<string, string> = {
  pr: "اللون الأساسي",
  fo: "إطار التركيز",
  lg: "الشعار",
  c1: "الرسم الأساسي",
  c2: "الرسم المساند",
}
const pick = <T,>(values: readonly T[]) =>
  values[Math.floor(Math.random() * values.length)]
function surprise() {
  const [brand, second] = pick([
    ["#075f66", "#df9853"],
    ["#a23557", "#568575"],
    ["#5746a3", "#d7905c"],
    ["#2b5770", "#b46042"],
    ["#854217", "#548383"],
  ])
  return {
    ...pick(presets),
    brand,
    second,
    warmth: pick(choices.warmth),
    font: pick(choices.font),
  }
}
export default function ThemeMaker({
  translate: t = (s) => s,
}: {
  translate?: (s: string) => string
}) {
  const { digits } = useBannaa()
  const [recipe, set] = useState(() => readTheme(location.search))
  const [name, rename] = useState(recipe.name)
  const [dark, toggle] = useState(
    () => new URLSearchParams(location.search).get("mode") === "dark"
  )
  const [message, notify] = useState("")
  const theme = useMemo(() => createTheme(recipe), [recipe])
  const mode = dark ? "dark" : "light"
  const report = theme[mode]
  const file = theme.item.name + ".json"
  const cmd = "npx shadcn@latest add ./" + file
  const url = new URL(location.pathname, location.origin)
  url.search = "themes&" + new URLSearchParams({ ...recipe, mode })
  const invalid = name !== recipe.name
  function update(next: Recipe) {
    set(next)
    notify("")
    rename(next.name)
  }
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value)
      notify(t("تم النسخ"))
    } catch {
      notify(t("تعذّر النسخ. اسمح بالوصول إلى الحافظة."))
    }
  }
  const n = (v: number) => formatNumber(v, digits, { maximumFractionDigits: 2 })
  return (
    <div className="maker">
      <style>{theme.css.replace(/^@import .*$/gm, "")}</style>
      <header className="maker-bar">
        <h1>{t("صمّم سمتك")}</h1>
        {presets.map((p, i) => (
          <Button key={p.name} variant="outline" onClick={() => update(p)}>
            <span className="maker-dot" style={{ background: p.brand }} />
            {t(["نخيل", "حبر", "سمّاق", "بحر"][i])}
          </Button>
        ))}
        <Button variant="ghost" onClick={() => update(surprise())}>
          <Shuffle />
          {t("فاجئني")}
        </Button>
        <div className="ms-auto flex gap-1">
          {[false, true].map((v) => (
            <Button
              key={String(v)}
              variant={dark === v ? "default" : "outline"}
              aria-pressed={dark === v}
              onClick={() => toggle(v)}
            >
              {t(v ? "داكن" : "فاتح")}
            </Button>
          ))}
        </div>
      </header>
      <div className="maker-layout">
        <section className="maker-tools">
          <label>
            {t("اسم السمة")}
            <Input
              dir="ltr"
              value={name}
              aria-invalid={invalid}
              maxLength={40}
              onChange={(e) => {
                const value = e.target.value
                rename(value)
                try {
                  update(validate({ ...recipe, name: value }))
                } catch {
                  /* Allow incomplete edits without interpolating them. */
                }
              }}
            />
          </label>
          {invalid && (
            <p role="alert">
              {t(
                "اختر اسمًا فريدًا يبدأ بحرف إنجليزي صغير، واستخدم الحروف الصغيرة والأرقام والشرطات فقط."
              )}
            </p>
          )}
          {(["brand", "second"] as const).map((key) => (
            <div key={key} className="flex items-center gap-2">
              <div className="grow">
                <label htmlFor={key}>
                  {t(key === "brand" ? "لون العلامة" : "اللون المساند")}
                </label>
                <span className="maker-color">
                  <input
                    id={key}
                    type="color"
                    value={recipe[key] || report.tokens.c2}
                    onChange={(e) =>
                      update({ ...recipe, [key]: e.target.value })
                    }
                  />
                  <input
                    type="text"
                    dir="ltr"
                    className="w-full min-w-0"
                    aria-label={t(
                      key === "brand" ? "رمز لون العلامة" : "رمز اللون المساند"
                    )}
                    key={recipe[key]}
                    defaultValue={recipe[key]}
                    placeholder={t("تلقائي")}
                    maxLength={7}
                    onBlur={(e) => {
                      e.target.value = recipe[key]
                    }}
                    onChange={(e) => {
                      const value = e.target.value
                      if (
                        /^#[a-f0-9]{6}$/i.test(value) ||
                        (key === "second" && !value)
                      )
                        update({ ...recipe, [key]: value })
                    }}
                  />
                </span>
              </div>
              {key === "second" && recipe.second && (
                <Button
                  className="self-end"
                  variant="ghost"
                  onClick={() => update({ ...recipe, second: "" })}
                >
                  {t("تلقائي")}
                </Button>
              )}
            </div>
          ))}
          {(Object.keys(choices) as (keyof typeof choices)[]).map((key) => (
            <div key={key} className="grid gap-[0.2rem]">
              <Select
                filter={arabicFilter}
                value={recipe[key] as string}
                onValueChange={(v) => v && update({ ...recipe, [key]: v })}
              >
                <SelectLabel className="font-semibold">
                  {t(labels[key])}
                </SelectLabel>
                <SelectTrigger className="w-full">
                  <SelectValue>{t(labels[recipe[key]])}</SelectValue>
                </SelectTrigger>
                <SelectContent className="p-1" alignItemWithTrigger={false}>
                  {choices[key].map((v) => (
                    <SelectItem key={v} value={v}>
                      {t(labels[v])}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          <div className="border-t pt-3">
            <strong className="flex items-center gap-1">
              <Check size={16} />
              {t("التباين كافٍ في المظهرين")}
            </strong>
            <p>
              {t("أدنى تباين للنصوص")}{" "}
              <bdi dir="ltr">
                {n(report.text)}:{n(1)}
              </bdi>
            </p>
            <p>
              {t("للحدود والتركيز والرسوم")}{" "}
              <bdi dir="ltr">
                {n(report.graphics)}:{n(1)}
              </bdi>
            </p>
            {report.adjustments.length ? (
              <details>
                <summary>{t("عدّلنا بعض الدرجات لتحسين التباين")}</summary>
                {report.adjustments.map((a) => (
                  <p key={a.token}>
                    {t(roles[a.token])}{" "}
                    <bdi dir="ltr">
                      {a.from} → {a.to}
                    </bdi>
                  </p>
                ))}
              </details>
            ) : (
              <p>{t("حافظنا على الألوان الأصلية.")}</p>
            )}
          </div>
          <fieldset disabled={invalid} className="grid grid-cols-2 gap-2">
            <Button
              className="col-span-2"
              onClick={() => {
                const a = document.createElement("a")
                a.download = file
                a.href =
                  "data:application/json;charset=utf-8," +
                  encodeURIComponent(JSON.stringify(theme.item, null, 2))
                a.click()
              }}
            >
              <Download />
              {t("تنزيل ملف السمة")}
            </Button>
            <Button variant="outline" onClick={() => copy(theme.css)}>
              {t("نسخ التنسيق")}
            </Button>
            <Button variant="outline" onClick={() => copy(url.href)}>
              <Link />
              {t("نسخ الرابط")}
            </Button>
            <Button
              variant="outline"
              className="col-span-2"
              onClick={() => copy(cmd)}
            >
              {t("نسخ أمر التثبيت")}
            </Button>
          </fieldset>
          <p>{t("بعد التثبيت، استورد ملف السمة وسجّل اسمها في مزوّد بنّاء.")}</p>
          <code
            dir="ltr"
            className="block wrap-anywhere"
          >{`import "@/components/theme-${recipe.name}.css"
<BannaaProvider themes={["${recipe.name}"]} defaultTheme="${recipe.name}">…</BannaaProvider>`}</code>
          <span role="status">{message}</span>
        </section>
        <div
          className={dark ? "dark" : ""}
          data-theme={recipe.name}
          id="theme-preview"
        >
          <Dashboard translate={t} />
        </div>
      </div>
    </div>
  )
}
