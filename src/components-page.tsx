import { BannaaExamples, bannaaResults } from "./bannaa-examples"
import { useState } from "react"
import { examples } from "./component-examples"
import source from "./component-examples.tsx?raw"
import { useBannaa } from "@/components/bannaa"
import { arabicFilter, formatNumber } from "@/lib/arabic"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

// Use the authored TSX even when production minification renames the functions.
const demos = source.split(/^function /m).slice(1)
const imports = Array.from(
  source.matchAll(/import \{([^}]+)\} from "([^"]+)"/g)
)
function snippet(id: string) {
  const demo = demos.find(
    (code) => code.split("Demo(")[0].toLowerCase() === id.replaceAll("-", "")
  )
  if (!demo) throw Error(id)
  const used = imports.flatMap(([, names, path]) => {
    const parts = names
      .split(",")
      .map((name) => name.trim())
      .filter((name) => name && new RegExp("\\b" + name + "\\b").test(demo))
    return parts.length ? [`import { ${parts.join(", ")} } from "${path}"`] : []
  })
  return [...used, "", "export function " + demo.trim()].join("\n")
}
function install(id: string) {
  const paths = Array.from(
    snippet(id).matchAll(/from "@\/components\/ui\/([\w-]+)"/g),
    (match) => match[1]
  )
  return "npx shadcn@latest add " + paths.join(" ")
}
function Copy({ value, label }: { value: string; label: string }) {
  const [state, set] = useState("")
  return (
    <div className="grid gap-2">
      <Button
        variant="outline"
        className="justify-self-start border-input"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set("تم النسخ")
          } catch {
            set("انسخ النص يدويًّا")
          }
        }}
      >
        {state || label}
      </Button>
      <pre
        dir="ltr"
        className="min-w-0 rounded-md bg-muted p-3 text-xs leading-6 break-all whitespace-pre-wrap"
      >
        <code>{value}</code>
      </pre>
    </div>
  )
}
export function ComponentsPage() {
  const { digits } = useBannaa()
  const [query, set] = useState(
    new URLSearchParams(location.search).has("dates") ? "بنّاء" : ""
  )
  const own = bannaaResults(query)
  const results = examples.filter(({ title, id, group }) =>
    arabicFilter({ label: title, keywords: [id, group] }, query)
  )
  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          دليل المكوّنات{" "}
          <span className="text-muted-foreground" aria-live="polite">
            {formatNumber(results.length + own.length, digits)}
          </span>
        </h1>
        <Input
          className="max-w-sm"
          type="search"
          aria-label="بحث في المكوّنات"
          placeholder="ابحث بالعربيّة أو الإنجليزيّة"
          value={query}
          onChange={(e) => set(e.target.value)}
        />
      </div>
      <p className="text-muted-foreground">
        تفترض الأمثلة إعداد بنّاء وتفعيل اتجاه الكتابة من اليمين إلى اليسار.
      </p>
      {own.length > 0 && <BannaaExamples ids={own} />}
      {!own.length && !results.length && <p>لا توجد نتائج</p>}
      {Array.from(new Set(results.map((r) => r.group))).map((group) => (
        <section key={group}>
          <h2 className="mb-4 text-xl font-bold">{group}</h2>
          <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
            {results
              .filter((r) => r.group === group)
              .map(({ id, title, Demo }) => (
                <article
                  id={id}
                  key={id}
                  className="min-w-0 rounded-xl border bg-card p-4 text-card-foreground"
                >
                  <h3 className="flex flex-wrap items-center justify-between gap-2 font-bold">
                    {title}
                    <bdi className="font-mono text-xs font-normal text-muted-foreground">
                      {id}
                    </bdi>
                  </h3>
                  <div
                    data-demo={id}
                    className="grid min-h-36 grid-cols-1 content-center py-6"
                  >
                    <Demo />
                  </div>
                  <details className="border-t pt-3 text-sm">
                    <summary className="cursor-pointer">
                      التثبيت والاستخدام
                    </summary>
                    <div className="mt-4 grid grid-cols-1 gap-4">
                      {id === "form" && (
                        <p>نموذج أصليّ باستخدام مكوّنات الحقول.</p>
                      )}
                      <Copy label="نسخ أمر التثبيت" value={install(id)} />
                      <Copy label="نسخ المثال" value={snippet(id)} />
                    </div>
                  </details>
                </article>
              ))}
          </div>
        </section>
      ))}
    </main>
  )
}
