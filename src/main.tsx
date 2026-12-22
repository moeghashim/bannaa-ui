import "./index.css"
import "./site.css"
import { createRoot } from "react-dom/client"
import { lazy, Suspense, useEffect, useState } from "react"
import { Menu, SlidersHorizontal } from "lucide-react"
import {
  BannaaProvider,
  useBannaa,
  themes,
  type Settings,
} from "./components/bannaa"
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "./components/ui/popover"
import { formatNumber } from "./lib/arabic"
import { t, en, href, repo, themeNames, llms } from "./site-tools"

import {
  dashboardPage,
  dashboardTitle,
  type DashboardPage,
} from "./components/dashboard-nav"
const pages = {
  home: [t("بنّاء", "Bannaa"), lazy(() => import("./home"))],
  generate: [
    t("التوليد", "Generate"),
    lazy(() =>
      import("./generate-page").then((m) => ({ default: m.GeneratePage }))
    ),
  ],
  components: [
    t("المكوّنات", "Components"),
    lazy(() =>
      import("./components-page").then((m) => ({ default: m.ComponentsPage }))
    ),
  ],
  blocks: [
    t("الشاشات", "Screens"),
    lazy(() => import("./blocks").then((m) => ({ default: m.Blocks }))),
  ],
  dashboard: [
    t("لوحة التحكم", "Dashboard"),
    lazy(() =>
      import("./components/dashboard").then((m) => ({ default: m.Dashboard }))
    ),
  ],
  themes: [t("صمّم سمتك", "Theme maker"), lazy(() => import("./theme-maker"))],
  install: [t("التثبيت", "Install"), lazy(() => import("./install"))],
} as const
const names = Object.keys(pages) as (keyof typeof pages)[]
const query = new URLSearchParams(location.search)
const page = names.find((name) => query.has(name)) ?? "home"
const Current = pages[page][1]
const wide = page === "dashboard" ? " wide" : ""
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
    ...themeNames,
    light: t("فاتح", "Light"),
    dark: t("داكن", "Dark"),
    gregory: t("ميلادي", "Gregorian"),
    "islamic-umalqura": t("هجري", "Hijri"),
    latn: formatNumber(123),
    arab: formatNumber(123, "arab"),
  }
  return (
    <div role="group" aria-label={label}>
      <strong>{label}</strong>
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
  const [search, setSearch] = useState(location.search)
  const { theme } = useBannaa()
  useEffect(() => {
    const pop = () => setSearch(location.search)
    addEventListener("popstate", pop)
    return () => removeEventListener("popstate", pop)
  }, [])
  const languageQuery = new URLSearchParams(search)
  const active = dashboardPage(languageQuery.get("dashboard"))
  if (en) languageQuery.delete("lang")
  else languageQuery.set("lang", "en")
  const dashboardHref = (id: DashboardPage) =>
    href(id === "home" ? "dashboard" : "dashboard=" + id) + "#" + theme
  function change(id: DashboardPage) {
    if (id === active) return
    history.pushState(null, "", dashboardHref(id))
    setSearch(location.search)
  }
  useEffect(() => {
    function language() {
      document.documentElement.lang = t("ar", "en")
      document.documentElement.dir = t("rtl", "ltr")
      document.title =
        (page === "dashboard" ? dashboardTitle(active) : pages[page][0]) +
        " | " +
        t("واجهات عربية", "Arabic interfaces")
    }
    language()
    addEventListener("hashchange", language)
    return () => removeEventListener("hashchange", language)
  }, [theme, active])
  const links = names.map((name) => (
    <a
      key={name}
      href={href(name === "home" ? "" : name) + "#" + theme}
      aria-current={page === name ? "page" : undefined}
    >
      {pages[name][0]}
    </a>
  ))
  const settings = t("إعدادات العرض", "Display settings")
  return (
    <>
      <header className={"strip" + wide}>
        <nav aria-label={t("صفحات العرض", "Pages")}>{links}</nav>
        <Popover>
          <PopoverTrigger className="mobile" aria-label={t("القائمة", "Menu")}>
            <Menu size={18} />
          </PopoverTrigger>
          <PopoverContent
            className="mobile-pages"
            aria-label={t("القائمة", "Menu")}
          >
            {links}
          </PopoverContent>
        </Popover>
        <a
          href={location.pathname + "?" + languageQuery + "#" + theme}
          lang={t("en", "ar")}
        >
          {t("English", "العربية")}
        </a>
        <Popover>
          <PopoverTrigger className="preferences" aria-label={settings}>
            <SlidersHorizontal size={18} />
          </PopoverTrigger>
          <PopoverContent className="prefs" aria-label={settings} align="end">
            {page !== "themes" && (
              <>
                <Options
                  name="theme"
                  label={t("السمة", "Theme")}
                  values={themes}
                />
                <Options
                  name="mode"
                  label={t("المظهر", "Mode")}
                  values={["light", "dark"]}
                />
              </>
            )}
            <Options
              name="digits"
              label={t("الأرقام", "Digits")}
              values={["latn", "arab"]}
            />
            <Options
              name="calendar"
              label={t("التقويم", "Calendar")}
              values={["gregory", "islamic-umalqura"]}
            />
          </PopoverContent>
        </Popover>
      </header>
      <Suspense fallback={null}>
        {page === "home" || page === "install" ? (
          <Current />
        ) : (
          <div dir="rtl" lang="ar">
            {page === "dashboard" ? (
              <Current
                page={active}
                onPageChange={change}
                href={dashboardHref}
              />
            ) : (
              <Current />
            )}
          </div>
        )}
      </Suspense>
      <footer className={"site-footer" + wide}>
        <a href={repo}>
          <bdi>GitHub</bdi>
        </a>
        <a href={llms}>
          <bdi>llms.txt</bdi>
        </a>
        <a href={repo + "/blob/main/CREDITS.md"}>
          {t("المصادر والتراخيص", "Credits and licences")}
        </a>
      </footer>
    </>
  )
}
createRoot(document.getElementById("root")!).render(
  <BannaaProvider hash>
    <Site />
  </BannaaProvider>
)
