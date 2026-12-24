"use client"
import { useId, useRef, useState } from "react"
import { ArrowUp, Maximize2, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"

export const chatBarCopy = {
  title: "اسأل المساعد",
  input: "اكتب سؤالك",
  expand: "فتح المحادثة",
  more: "أسئلة مقترحة",
  accept: "للقبول",
  hint: "اضغط Tab لقبول السؤال المقترح.",
  send: "إرسال",
}
export type ChatBarProps = {
  /** Shown in the empty field. Tab accepts it. */
  suggestion?: string
  /** Listed under the plus button. */
  suggestions?: readonly string[]
  onSend: (message: string) => void
  onExpand?: () => void
  labels?: Partial<typeof chatBarCopy>
}

/** A chat box that floats above the page. Make it the last child of the area it covers. */
export function ChatBar({
  suggestion,
  suggestions,
  onSend,
  onExpand,
  labels,
}: ChatBarProps) {
  const t = { ...chatBarCopy, ...labels }
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [draft, write] = useState("")
  const offered = !draft && suggestion
  function accept(text: string) {
    write(text)
    input.current?.focus()
  }
  return (
    <form
      data-slot="chat-bar"
      dir="rtl"
      aria-label={t.title}
      className="@container pointer-events-none sticky bottom-0 z-10 w-full px-3 pt-3 pb-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (!draft.trim()) return
        onSend(draft.trim())
        write("")
      }}
    >
      <div className="pointer-events-auto mx-auto flex max-w-2xl items-center gap-1 rounded-(--rc,999px) border border-input bg-card p-1.5 text-card-foreground shadow-lg focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {onExpand && (
          <>
            <Button
              type="button"
              variant="ghost"
              className="size-10 rounded-(--rc,999px)"
              aria-label={t.expand}
              onClick={onExpand}
            >
              <Maximize2 aria-hidden />
            </Button>
            <span aria-hidden className="h-5 w-px bg-border" />
          </>
        )}
        {!!suggestions?.length && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  className="size-10 rounded-(--rc,999px)"
                  aria-label={t.more}
                />
              }
            >
              <Plus aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              side="top"
              sideOffset={12}
              className="w-max max-w-[min(22rem,90vw)]"
            >
              {suggestions.map((s) => (
                <DropdownMenuItem
                  key={s}
                  className="py-2"
                  onClick={() => onSend(s)}
                >
                  <bdi>{s}</bdi>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <input
          ref={input}
          // The bar shows the focus ring. Themes would draw a second one here.
          style={{ outline: "none" }}
          className="h-10 min-w-0 flex-1 bg-transparent px-2 text-base text-ellipsis placeholder:text-muted-foreground placeholder:opacity-100 md:text-sm"
          dir={draft ? "auto" : undefined}
          aria-label={t.input}
          aria-describedby={offered ? id : undefined}
          placeholder={suggestion ?? t.input}
          autoComplete="off"
          enterKeyHint="send"
          value={draft}
          onChange={(e) => write(e.target.value)}
          onKeyDown={(e) => {
            // Only an empty field takes Tab, so the next Tab moves on as usual.
            if (
              e.key === "Tab" &&
              offered &&
              !e.shiftKey &&
              !e.ctrlKey &&
              !e.altKey &&
              !e.metaKey
            ) {
              e.preventDefault()
              accept(offered)
            }
          }}
        />
        {offered && (
          <>
            <span id={id} className="sr-only">
              {offered} {t.hint}
            </span>
            {/* The keyboard has Tab. This is the same action for a pointer. */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              className="hidden shrink-0 cursor-pointer items-center gap-1.5 px-2 text-xs text-muted-foreground @md:flex"
              onClick={() => accept(offered)}
            >
              <Kbd>Tab</Kbd>
              {t.accept}
            </button>
          </>
        )}
        <Button
          type="submit"
          className="size-10 rounded-(--rc,999px)"
          disabled={!draft.trim()}
          aria-label={t.send}
        >
          <ArrowUp aria-hidden />
        </Button>
      </div>
    </form>
  )
}
