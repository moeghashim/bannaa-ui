"use client"
import { useState, useId, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardTitle } from "@/components/ui/card"
import { ArrowUp, Square } from "lucide-react"

const copy = {
  title: "المحادثة",
  assistant: "المساعد",
  user: "أنت",
  writing: "جارٍ كتابة الرد…",
  input: "اكتب رسالتك",
  send: "إرسال",
  stop: "إيقاف الرد",
  required: "اكتب رسالة قبل الإرسال.",
}
export type ChatMessage = {
  id: string
  role: "assistant" | "user"
  text: string
}
export type ChatProps = {
  messages: readonly ChatMessage[]
  suggestions?: readonly string[]
  streaming: boolean
  onSend: (message: string) => void
  onStop: () => void
  labels?: Partial<typeof copy>
}
function Message({ text }: { text: string }) {
  return text.split(/^```[^\n]*$/m).map((part, i) =>
    i % 2 ? (
      <pre
        key={i}
        dir="ltr"
        className="my-2 rounded-lg bg-muted p-3 whitespace-pre-wrap text-foreground"
      >
        <code>{part.replace(/^\n|\n$/g, "")}</code>
      </pre>
    ) : (
      part.split(/\r?\n/).map((paragraph, j) => (
        <p key={i + "-" + j} dir="auto" className="whitespace-pre-wrap">
          {paragraph}
        </p>
      ))
    )
  )
}
export function Chat({
  messages,
  suggestions,
  streaming,
  onSend,
  onStop,
  labels,
}: ChatProps) {
  const t = { ...copy, ...labels },
    id = useId(),
    input = useRef<HTMLTextAreaElement>(null)
  const [draft, write] = useState(""),
    [invalid, setInvalid] = useState(false)
  function send(text: string) {
    if (streaming) return
    input.current?.focus()
    setInvalid(!text.trim())
    if (text.trim()) {
      onSend(text.trim())
      write("")
    }
  }
  return (
    <Card dir="rtl" className="gap-6 p-5">
      <CardTitle>
        <h2 className="text-xl">{t.title}</h2>
      </CardTitle>
      <div
        role="log"
        aria-label={t.title}
        aria-busy={streaming}
        className="grid gap-5 wrap-anywhere"
      >
        {messages.map(({ id, role, text }) => (
          <div
            key={id}
            className={
              role === "user"
                ? "ms-auto max-w-[90%] rounded-xl bg-accent p-3 text-accent-foreground"
                : "min-w-0"
            }
          >
            <strong className="mb-1 block">{t[role]}</strong>
            <Message text={text} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {streaming ? (
          <p role="status">{t.writing}</p>
        ) : (
          suggestions?.map((s) => (
            <Button
              variant="outline"
              key={s}
              className="h-auto border-input wrap-anywhere whitespace-normal dark:bg-transparent"
              onClick={() => send(s)}
            >
              <bdi>{s}</bdi>
            </Button>
          ))
        )}
      </div>
      <form
        className="grid gap-3"
        onSubmit={(e) => {
          e.preventDefault()
          send(draft)
        }}
      >
        <Textarea
          className="dark:bg-transparent"
          ref={input}
          dir="auto"
          aria-label={t.input}
          placeholder={t.input}
          aria-invalid={invalid}
          aria-describedby={invalid ? id : undefined}
          value={draft}
          onChange={(e) => {
            write(e.target.value)
            setInvalid(false)
          }}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault()
              send(draft)
            }
          }}
        />
        {invalid && (
          <p id={id} role="alert" className="text-destructive">
            {t.required}
          </p>
        )}
        {streaming ? (
          <Button className="justify-self-end" type="button" onClick={onStop}>
            <Square aria-hidden />
            {t.stop}
          </Button>
        ) : (
          <Button className="justify-self-end" type="submit">
            <ArrowUp aria-hidden />
            {t.send}
          </Button>
        )}
      </form>
    </Card>
  )
}
