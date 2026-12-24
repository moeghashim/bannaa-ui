"use client"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { ChatComposer, ChatEntry, chatCopy } from "./chat"
import { GeneratedScreen } from "./generate"
import { validateScreen, type ScreenLabels } from "./screen-catalogue"

export type AssistantChunk =
  { type: "text"; text: string } | { type: "screen"; spec: unknown }
export type AssistantTurn = {
  role: "assistant" | "user"
  text: string
  spec?: unknown
}
export const assistantLabels = {
  ...chatCopy,
  title: "المساعد",
  intro: "كيف يمكنني مساعدتك؟",
  hint: "اطلب ملخّصًا أو رسمًا بيانيًا أو نموذجًا تفاعليًا.",
  reset: "محادثة جديدة",
  error: "تعذّر إكمال الرد. حاول مرة أخرى.",
  retry: "إعادة المحاولة",
  ready: "اكتمل الرد.",
  stopped: "توقّف الرد.",
  demo: "ردود تجريبية محسوبة من بيانات المتجر في هذه الصفحة دون نموذج ذكاء اصطناعي. لربط نموذج، استبدل دالة ⁦respond⁩ بطلب إلى خادمك.",
}
export type AssistantProps = {
  respond: (
    history: readonly AssistantTurn[],
    signal: AbortSignal
  ) => AsyncIterable<AssistantChunk>
  suggestions?: readonly string[]
  /** A question asked elsewhere on the page. Each new `id` sends it once. */
  question?: { id: number; text: string }
  onAction?: (action: string, values: Record<string, string>) => string | void
  /** Extra buttons for the header, such as one that closes a panel. */
  actions?: ReactNode
  labels?: Partial<typeof assistantLabels & ScreenLabels>
}

export function Assistant({
  respond,
  suggestions,
  question,
  onAction,
  actions,
  labels,
}: AssistantProps) {
  const t = { ...assistantLabels, ...labels }
  const input = useRef<HTMLTextAreaElement>(null)
  const active = useRef<AbortController | null>(null)
  const [history, setHistory] = useState<AssistantTurn[]>([])
  const [pending, setPending] = useState<AssistantTurn | null>(null)
  const [notice, setNotice] = useState<"error" | "ready" | "stopped" | null>(
    null
  )
  const failed = useRef<AssistantTurn[]>([])
  const [session, setSession] = useState(0)
  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => {
    if (session) input.current?.focus()
  }, [session])
  function cancel() {
    active.current?.abort()
    active.current = null
    failed.current = []
    setPending(null)
    setNotice("stopped")
  }
  async function request(turns: AssistantTurn[]) {
    if (active.current) return
    input.current?.focus()
    const controller = new AbortController()
    failed.current = []
    active.current = controller
    let reply: AssistantTurn = { role: "assistant", text: "" }
    setNotice(null)
    setPending(reply)
    try {
      for await (const chunk of respond(turns, controller.signal)) {
        if (controller.signal.aborted) return
        if (chunk.type === "text" && typeof chunk.text === "string")
          reply = { ...reply, text: reply.text + chunk.text }
        else if (chunk.type === "screen") reply = { ...reply, spec: chunk.spec }
        else throw Error()
        setPending(reply)
      }
      if (controller.signal.aborted) return
      if ("spec" in reply) {
        const parsed = validateScreen(reply.spec)
        if (
          !parsed.success ||
          !parsed.data.sections.some((s) => s.items.length)
        )
          throw Error()
        reply = { ...reply, spec: parsed.data }
      } else if (!reply.text.trim()) throw Error()
      setHistory((h) => [...h, reply])
      setNotice("ready")
    } catch {
      if (!controller.signal.aborted) {
        failed.current = turns
        setNotice("error")
      }
    } finally {
      if (active.current === controller) {
        active.current = null
        setPending(null)
      }
    }
  }
  function send(text: string) {
    const turns: AssistantTurn[] = [...history, { role: "user", text }]
    setHistory(turns)
    request(turns)
  }
  const asked = useRef<number>(undefined)
  useEffect(() => {
    if (!question || asked.current === question.id) return
    // Wait a tick, so Strict Mode's extra unmount does not abort the request.
    const timer = setTimeout(() => {
      asked.current = question.id
      active.current?.abort()
      active.current = null
      send(question.text)
    })
    return () => clearTimeout(timer)
  })
  function act(action: string, values: Record<string, string>) {
    const text = onAction?.(action, values)
    if (text) setHistory((h) => [...h, { role: "assistant", text }])
  }
  const last = history.at(-1)
  return (
    <section
      data-slot="assistant"
      dir="rtl"
      className="mx-auto flex h-[min(50rem,84dvh)] max-h-full min-h-80 w-full max-w-4xl min-w-0 flex-col gap-3 rounded-xl bg-card p-3 text-card-foreground ring-1 ring-border sm:p-5"
    >
      <header className="flex items-center justify-between gap-2">
        <h2 className="me-auto text-xl font-bold">{t.title}</h2>
        <Button
          variant="outline"
          className="border-input dark:bg-transparent"
          onClick={() => {
            cancel()
            setHistory([])
            setNotice(null)
            setSession((s) => s + 1)
          }}
        >
          {t.reset}
        </Button>
        {actions}
      </header>
      {"demo" in respond && respond.demo === true && (
        <p className="text-xs leading-relaxed text-muted-foreground">
          {t.demo}
        </p>
      )}
      <MessageScrollerProvider
        key={session}
        autoScroll={history.length > 0}
        scrollEdgeThreshold={4}
      >
        {/* Wider than its messages, so focus rings and the scrollbar fit beside them. */}
        <MessageScroller className="@container -mx-3 w-auto">
          <MessageScrollerViewport aria-label={t.title}>
            <MessageScrollerContent
              role="log"
              aria-label={t.title}
              aria-live="off"
              aria-busy={!!pending}
              // 100cqw - 100% is the scrollbar's width. Take it out of the padding.
              className="py-2 ps-3 pe-[max(0px,calc(0.75rem-(100cqw-100%)))] wrap-anywhere"
            >
              {!history.length && (
                <div className="m-auto max-w-md space-y-3 text-center">
                  <h3 className="text-xl font-bold sm:text-2xl">{t.intro}</h3>
                  <p>{t.hint}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {suggestions?.map((s) => (
                      <Button
                        key={s}
                        variant="outline"
                        className="h-auto border-input px-3 py-1.5 whitespace-normal dark:bg-transparent"
                        onClick={() => send(s)}
                      >
                        <bdi>{s}</bdi>
                      </Button>
                    ))}
                  </div>
                </div>
              )}
              {(pending ? [...history, pending] : history).map((turn, i) => (
                <ChatEntry
                  key={i}
                  role={turn.role}
                  text={turn.text}
                  labels={labels}
                >
                  {"spec" in turn && (
                    <div
                      // A chart or table brings its own card. Drop the outer one.
                      className="mt-5 [&_[data-slot=card]:has([data-slot=card])]:contents [&_[data-slot=card]:has([data-slot=card])>[data-slot=card-content]]:p-0"
                      inert={turn === pending}
                    >
                      <GeneratedScreen
                        spec={turn.spec}
                        labels={labels}
                        streaming={turn === pending}
                        onAction={act}
                      />
                    </div>
                  )}
                </ChatEntry>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
        </MessageScroller>
      </MessageScrollerProvider>
      <div
        role="status"
        aria-live="polite"
        className={notice === "error" || notice === "stopped" ? "" : "sr-only"}
      >
        {notice === "ready" ? last?.text || t.ready : notice && t[notice]}
      </div>
      {notice === "error" && (
        <Button
          variant="outline"
          className="self-start border-input dark:bg-transparent"
          onClick={() => request(failed.current)}
        >
          {t.retry}
        </Button>
      )}
      <ChatComposer
        compact
        key={"composer" + session}
        input={input}
        streaming={!!pending}
        labels={labels}
        onStop={cancel}
        onSend={send}
      />
    </section>
  )
}
