import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { GeneratedScreen } from "./components/generate"
import { systemPrompt } from "./components/screen-catalogue"
import { recordings } from "./recordings"

const defaults = {
  title: "توليد الشاشات",
  notice: "أمثلة مسجّلة تُعرض تدريجيًا. يمكنك تعديل البيانات أو لصق شاشتك هنا.",
  copy: "نسخ التعليمات للمساعد",
  copied: "تم النسخ",
  replay: "إعادة العرض",
  editing: "بيانات الشاشة",
  invalid: "تعذّرت قراءة البيانات. تحقّق من صيغة النص.",
  done: "اكتملت المعاينة",
  playing: "جارٍ عرض المثال المسجّل…",
  action: "تمت تجربة الإجراء محليًا",
  failed: "تعذّر النسخ",
}
export function GeneratePage({
  labels,
}: {
  labels?: Partial<typeof defaults>
}) {
  const t = { ...defaults, ...labels }
  const [index, select] = useState(0)
  const [step, setStep] = useState(1)
  const [edit, setEdit] = useState<string>()
  const [status, setStatus] = useState("")
  const { prompt, sections } = recordings[index]
  const total = sections.reduce((sum, s) => sum + s.items.length, 0)
  const playing = edit === undefined && step < total
  useEffect(() => {
    if (playing) {
      const timer = setTimeout(() => setStep((n) => n + 1), 320)
      return () => clearTimeout(timer)
    }
  }, [playing, step, index])
  function replay(i: number) {
    select(i)
    setStep(1)
    setEdit(undefined)
    setStatus("")
  }
  let remaining = step
  let spec: unknown = {
    sections: sections
      .map((s) => {
        const items = s.items.slice(0, Math.max(0, remaining))
        remaining -= items.length
        return { ...s, items }
      })
      .filter((s) => s.items.length),
  }
  let error = false
  if (edit !== undefined) {
    try {
      spec = JSON.parse(edit)
    } catch {
      error = true
    }
  }
  return (
    <main className="mx-auto grid max-w-7xl gap-5 p-5 md:p-8">
      <h1 className="text-3xl font-bold">{t.title}</h1>
      <p className="text-muted-foreground">{t.notice}</p>
      <div className="flex flex-wrap gap-2">
        {recordings.map((r, i) => (
          <Button
            key={i}
            aria-pressed={i === index}
            variant={i === index ? "default" : "outline"}
            onClick={() => replay(i)}
          >
            {r.title}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted p-4">
        <bdi className="me-auto">{prompt}</bdi>
        <Button variant="outline" onClick={() => replay(index)}>
          {t.replay}
        </Button>
        <Button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(systemPrompt + "\n" + prompt)
              setStatus(t.copied)
            } catch {
              setStatus(t.failed)
            }
          }}
        >
          {t.copy}
        </Button>
      </div>
      <p role="status">{status || (playing ? t.playing : t.done)}</p>
      <div className="grid items-start gap-6 lg:grid-cols-[3fr_2fr]">
        {error ? (
          <p role="alert">{t.invalid}</p>
        ) : (
          <GeneratedScreen
            key={index}
            spec={spec}
            streaming={playing}
            onAction={() => setStatus(t.action)}
          />
        )}
        <Textarea
          dir="ltr"
          aria-label={t.editing}
          spellCheck={false}
          className="field-sizing-fixed h-[65vh] min-w-0 bg-card font-mono text-sm"
          value={edit ?? JSON.stringify(spec, null, 2)}
          onChange={(e) => {
            setEdit(e.target.value)
            setStatus("")
          }}
        />
      </div>
    </main>
  )
}
