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
import "./theme-bannaa.css"
import "./theme-terminal.css"
import "./theme-diwan.css"
import "./theme-zellij.css"

export const themes = ["bannaa", "terminal", "diwan", "zellij"] as const
export type Settings = {
  theme: (typeof themes)[number]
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
  hash = false,
  nonce,
}: {
  children: ReactNode
  hash?: boolean
  nonce?: string
}) {
  const [settings, set] = useState(defaults)
  const server = useSyncExternalStore(
    subscribe,
    () => false,
    () => true
  )
  useLayoutEffect(() => {
    const load = () => set(initialize(defaults, themes, hash))
    load()
    if (hash) {
      addEventListener("hashchange", load)
      return () => removeEventListener("hashchange", load)
    }
  }, [hash])
  function update(change: Partial<Settings>) {
    const next = { ...settings, ...change }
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
              JSON.stringify(defaults) +
              "," +
              JSON.stringify(themes) +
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
