"use client"
import {
  createContext,
  useContext,
  useLayoutEffect,
  useSyncExternalStore,
  useState,
  type ReactNode,
} from "react"
import type { Calendar, Digits } from "@/lib/arabic"

export const themes = ["bannaa", "terminal", "diwan", "zellij"] as const
export type Settings = {
  theme: (typeof themes)[number] | (string & Record<never, never>)
  mode: "dark" | "light"
  digits: Digits
  calendar: Calendar
}
const defaults: Settings = {
  theme: "bannaa",
  mode: "light",
  digits: "latn",
  calendar: "gregory",
}
const Context = createContext<
  Settings & { update: (change: Partial<Settings>) => void }
>({
  ...defaults,
  update: () => {
    throw Error("Missing BannaaProvider")
  },
})
export function useBannaa() {
  return useContext(Context)
}

// Keep this function self-contained so the same code can run before hydration.
function initialize(
  fallback: Settings,
  names: readonly string[],
  hash: boolean
): Settings {
  let saved: Partial<Settings> = {}
  try {
    saved = JSON.parse(localStorage.getItem("bannaa") || "{}") || {}
  } catch {
    /* Storage may be unavailable. */
  }
  const theme =
    hash && names.includes(location.hash.slice(1))
      ? location.hash.slice(1)
      : saved.theme
  const settings: Settings = {
    theme: names.includes(theme || "")
      ? (theme as Settings["theme"])
      : fallback.theme,
    mode:
      saved.mode === "dark" || saved.mode === "light"
        ? saved.mode
        : matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light",
    digits: saved.digits === "arab" ? "arab" : "latn",
    calendar:
      saved.calendar === "islamic-umalqura" ? "islamic-umalqura" : "gregory",
  }
  const root = document.documentElement
  root.dir = "rtl"
  root.lang = "ar"
  root.dataset.theme = settings.theme
  root.classList.toggle("dark", settings.mode === "dark")
  return settings
}
const subscribe = () => () => {}
export function BannaaProvider({
  children,
  themes: extraThemes = [],
  defaultTheme = defaults.theme,
  hash = false,
  nonce,
}: {
  children: ReactNode
  themes?: readonly string[]
  defaultTheme?: Settings["theme"]
  hash?: boolean
  nonce?: string
}) {
  const names = [
    ...themes,
    ...extraThemes.filter((name) => /^[a-zA-Z0-9_-]+$/.test(name)),
  ]
  const fallback = names.includes(defaultTheme) ? defaultTheme : defaults.theme
  const [settings, set] = useState({ ...defaults, theme: fallback })
  const registered = JSON.stringify(names)
  const server = useSyncExternalStore(
    subscribe,
    () => false,
    () => true
  )
  useLayoutEffect(() => {
    const load = () =>
      set(
        initialize(
          { ...defaults, theme: fallback },
          JSON.parse(registered),
          hash
        )
      )
    load()
    if (hash) {
      addEventListener("hashchange", load)
      return () => removeEventListener("hashchange", load)
    }
  }, [hash, registered, fallback])
  function update(change: Partial<Settings>) {
    const next = { ...settings, ...change }
    if (!names.includes(next.theme)) next.theme = fallback
    try {
      localStorage.setItem("bannaa", JSON.stringify(next))
    } catch {
      /* In-memory settings still work. */
    }
    if (hash && change.theme) history.replaceState(null, "", "#" + next.theme)
    document.documentElement.dataset.theme = next.theme
    document.documentElement.classList.toggle("dark", next.mode === "dark")
    set(next)
  }
  return (
    <Context.Provider value={{ ...settings, update }}>
      {server && (
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html:
              "(" +
              initialize.toString() +
              ")(" +
              JSON.stringify({ ...defaults, theme: fallback }) +
              "," +
              registered +
              "," +
              hash +
              ")",
          }}
        />
      )}
      {children}
    </Context.Provider>
  )
}
