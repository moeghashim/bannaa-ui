import { lazy, Suspense, useEffect, useState } from "react"
import { Pause, Play } from "lucide-react"
import { themes, useBannaa } from "./components/bannaa"
import { Input } from "./components/ui/input"
import { Badge } from "./components/ui/badge"
import { arabicFilter, formatDate, formatNumber, plural } from "./lib/arabic"
import { recordings, snapshot } from "./recordings"
import {
  Command,
  CopyButton,
  command,
  createApp,
  href,
  repo,
  t,
  themeNames,
} from "./site-tools"
const GeneratedScreen = lazy(() =>
  import("./components/generate").then((m) => ({ default: m.GeneratedScreen }))
)
const examples = recordings.slice(0, 3)
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const agent =
  t(
    "أنشئ واجهة عربية من اليمين إلى اليسار. اقرأ",
    "Build an Arabic RTL interface. Read"
  ) +
  " https://moeghashim.github.io/bannaa-ui/llms.txt " +
  t("واتّبع", "and follow") +
  " " +
  repo +
  "/blob/main/skills/bannaa-ui/SKILL.md\n" +
  t("مشروع جديد", "New project") +
  ": " +
  createApp +
  "\n" +
  t("مشروع قائم", "Existing project") +
  ": " +
  command("start")
function Demo() {
  const { theme, mode } = useBannaa()
  const [index, select] = useState(0)
  const [tick, advance] = useState(0)
  const [paused, pause] = useState(reduced.matches)
  const [done, finish] = useState(false)
  const { sections } = examples[index]
  const prompt =
    index === 1
      ? "أنشئ فاتورة عربية تفصّل تكاليف التصميم مع زر للدفع."
      : examples[index].prompt
  const total = sections.reduce((n, s) => n + s.items.length, 0)
  const step = reduced.matches ? total : Math.max(1, tick - prompt.length + 1)
  const playing = step < total
  const [rotation, rotate] = useState({ base: theme, offset: 0 })
  if (rotation.base !== theme) rotate({ base: theme, offset: 0 })
  const preview =
    themes[
      (themes.findIndex((v) => v === theme) + rotation.offset) % themes.length
    ]
  useEffect(() => {
    if (paused || reduced.matches) return
    const timer = setTimeout(
      () => {
        if (playing) advance((n) => n + 1)
        else {
          select((i) => (i + 1) % examples.length)
          rotate((r) => ({ ...r, offset: (r.offset + 1) % themes.length }))
          advance(0)
          finish(false)
        }
      },
      tick < prompt.length ? 36 : playing ? 330 : 5500
    )
    return () => clearTimeout(timer)
  }, [paused, playing, tick, index, prompt])
  return (
    <section className="intro">
      <div className="pitch">
        <h1>
          {t("صِف فكرتك،", "Describe an app.")}
          <br />
          <span>{t("وولّد واجهة عربية", "Generate Arabic UI.")}</span>
        </h1>
        <p>
          {t(
            "بنّاء مكتبة مفتوحة المصدر لبناء تطبيقات عربية من اليمين إلى اليسار، يدويًا أو بمساعد برمجي.",
            "Bannaa is an open-source kit for building right-to-left React apps by hand or with a coding agent."
          )}
        </p>
        <div className="examples">
          {examples.map(({ title }, i) => (
            <button
              lang="ar"
              key={title}
              aria-pressed={index === i}
              onClick={() => {
                select(i)
                rotate({ base: theme, offset: 0 })
                advance(paused ? Infinity : 0)
                finish(false)
              }}
            >
              {title}
            </button>
          ))}
          {!reduced.matches && (
            <button
              aria-label={
                paused ? t("متابعة", "Play") : t("إيقاف مؤقت", "Pause")
              }
              onClick={() => pause(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
        <blockquote lang="ar" dir="rtl" aria-label={prompt}>
          {prompt.slice(0, reduced.matches ? undefined : tick + 1)}
          {tick < prompt.length && !reduced.matches && <i />}
        </blockquote>
        <small>
          {t(
            "أمثلة مسجّلة تُعرض دون اتصال بنموذج ذكاء اصطناعي.",
            "Recorded examples. No live model calls."
          )}
        </small>
        <a href={href("generate") + "#" + theme}>
          {t("جرّب تعديل الشاشة", "Edit a screen")}
        </a>
      </div>
      <div
        className={"stage " + mode}
        data-theme={preview}
        dir="rtl"
        lang="ar"
        onFocusCapture={() => pause(true)}
        onPointerDown={() => pause(true)}
      >
        <Suspense fallback={null}>
          <GeneratedScreen
            key={index}
            spec={snapshot(sections, step)}
            streaming={playing}
            onAction={() => finish(true)}
          />
        </Suspense>
        {done && <p role="status">تمت تجربة الإجراء محليًا</p>}
      </div>
    </section>
  )
}
function Proof() {
  const { digits, calendar, update } = useBannaa()
  const [query, set] = useState("احمد")
  const [count, choose] = useState(2)
  return (
    <section>
      <h2>{t("جرّب العربية في التفاصيل", "Try Arabic in practice")}</h2>
      <div className="proof">
        <div>
          <label htmlFor="fold-search">
            {t("ابحث بلا همزات", "Search without hamza")}
          </label>
          <Input
            dir="rtl"
            id="fold-search"
            type="search"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <bdi>
            {["أحمد", "أمل", "إياد"]
              .filter((label) => arabicFilter({ label }, query))
              .join("، ") || t("لا نتائج", "No matches")}
          </bdi>
        </div>
        <div>
          <button
            onClick={() =>
              update({
                calendar:
                  calendar === "gregory" ? "islamic-umalqura" : "gregory",
              })
            }
          >
            {calendar === "gregory"
              ? t("حوّل إلى الهجري", "Switch to Hijri")
              : t("حوّل إلى الميلادي", "Switch to Gregorian")}
          </button>
          <bdi>{formatDate(new Date(), digits, calendar)}</bdi>
        </div>
        <div>
          <button
            onClick={() =>
              update({ digits: digits === "arab" ? "latn" : "arab" })
            }
          >
            {t("بدّل شكل الأرقام", "Switch digits")}
          </button>
          <bdi>{formatNumber(12345.67, digits)}</bdi>
        </div>
        <div>
          {t("صيغ العدد الست", "Six plural forms")}
          <div className="examples">
            {[0, 1, 2, 5, 11, 100].map((n) => (
              <button
                key={n}
                aria-pressed={n === count}
                onClick={() => choose(n)}
              >
                {formatNumber(n, digits)}
              </button>
            ))}
          </div>
          <bdi>
            {plural(
              count,
              {
                zero: "لا طلبات",
                one: "طلب واحد",
                two: "طلبان",
                few: "# طلبات",
                many: "# طلبًا",
                other: "# طلب",
              },
              digits
            )}
          </bdi>
        </div>
      </div>
    </section>
  )
}
export default function Home() {
  const { theme, mode, update } = useBannaa()
  const [fresh, setFresh] = useState(true)
  return (
    <main className="public">
      <Demo />
      <section className="start">
        <div
          className="examples"
          role="group"
          aria-label={t("نوع المشروع", "Project type")}
        >
          <button aria-pressed={fresh} onClick={() => setFresh(true)}>
            {t("مشروع جديد", "New project")}
          </button>
          <button aria-pressed={!fresh} onClick={() => setFresh(false)}>
            {t("مشروع قائم", "Existing project")}
          </button>
        </div>
        <Command item="start" value={fresh ? createApp : undefined} />
        <CopyButton
          value={agent}
          label={t("للمساعد البرمجي", "For your agent")}
        />
        <a href={href("install") + "#" + theme}>
          {t("كل أوامر التثبيت", "All install commands")}
        </a>
      </section>
      <section>
        <h2>{t("اختر سمة للموقع", "Choose a theme")}</h2>
        <div className="samples">
          {themes.map((name) => (
            <button
              key={name}
              data-theme={name}
              className={mode}
              aria-pressed={name === theme}
              onClick={() => update({ theme: name })}
            >
              <strong>{themeNames[name]}</strong>
              <span dir="rtl" lang="ar">
                طلب الطباعة <Badge>قيد التجهيز</Badge>
              </span>
            </button>
          ))}
        </div>
      </section>
      <Proof />
      <section className="links">
        {[
          ["dashboard", t("لوحة التحكم", "Dashboard")],
          ["components", t("المكوّنات", "Components")],
          ["blocks", t("الشاشات", "Screens")],
          ["components&dates", t("التواريخ والرسوم", "Dates and charts")],
          ["themes", t("صمّم سمتك", "Make a theme")],
        ].map(([page, label]) => (
          <a key={page} href={href(page) + "#" + theme}>
            {label}
          </a>
        ))}
      </section>
      <section>
        <h2>{t("تقنيات نعتمد عليها", "Built with")}</h2>
        <bdi dir="ltr">
          shadcn/ui · Vercel UI SDK · Signalt table by Codehagen · Recharts ·
          HijriDate
        </bdi>
        <p>
          {t("الخطوط", "Fonts")} —{" "}
          <bdi>
            Baloo Bhaijaan 2 · DM Sans · IBM Plex Sans Arabic · IBM Plex Mono ·
            Noto Naskh Arabic · Noto Sans Arabic · Alexandria · Geist Variable
          </bdi>
        </p>
        <a href={repo + "/blob/main/CREDITS.md"}>
          {t("جميع المصادر والتراخيص", "Full credits and licences")}
        </a>
      </section>
    </main>
  )
}
