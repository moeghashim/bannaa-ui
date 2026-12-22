import { useEffect, useState } from "react"
import { Login } from "./components/login"
import { Settings } from "./components/settings"
import { Invoice } from "./components/invoice"
import { Chat, type ChatMessage } from "./components/chat"
import { States, type StatesProps } from "./components/states"
import { formatNumber } from "./lib/arabic"
import { useBannaa } from "./components/bannaa"
import "./blocks.css"

const variants: StatesProps["state"][] = [
  "empty",
  "noResults",
  "error",
  "forbidden",
  "offline",
  "loading",
]
function Conversation() {
  const [messages, set] = useState<ChatMessage[]>([
    { role: "user", id: "question", text: "كيف أضبط اتجاه الصفحة؟" },
    {
      role: "assistant",
      id: "reply",
      text: 'حدّد اللغة والاتجاه على عنصر الصفحة.\n\nSet the document language and direction.\n\n```html\n<html lang="ar" dir="rtl">\n```',
    },
  ])
  const [streaming, start] = useState(false)
  useEffect(() => {
    if (!streaming) return
    const response =
      'استخدم الخاصية dir="auto" لتحديد اتجاه كل فقرة بحسب أول حرف قوي فيها.'
    let length = 0
    const timer = setInterval(() => {
      const text = response.slice(0, ++length)
      set((previous) =>
        previous.map((m, i) => (i === previous.length - 1 ? { ...m, text } : m))
      )
      if (length >= response.length) start(false)
    }, 60)
    return () => clearInterval(timer)
  }, [streaming])
  return (
    <Chat
      messages={messages}
      streaming={streaming}
      onStop={() => start(false)}
      suggestions={["وماذا عن الفقرات؟", "كيف أخلط اللغتين؟"]}
      onSend={(text) => {
        set([
          ...messages,
          { role: "user", id: "q" + messages.length, text },
          { role: "assistant", id: "a" + messages.length, text: "" },
        ])
        start(true)
      }}
    />
  )
}
export function Blocks() {
  const { digits } = useBannaa()
  const [name, save] = useState("ليان من دار الخيال"),
    [language, change] = useState<"ar" | "en">("ar"),
    [notifications, toggle] = useState(true)
  const [login, status] = useState(""),
    [feedback, notify] = useState(""),
    [action, respond] = useState("")
  const blocks = {
    login: (
      <>
        <Login
          onRequest={() => {
            status("تجربة محلية، أدخل أي رمز من ستة أرقام.")
          }}
          onVerify={(_, code) => {
            status(/^\d{6}$/.test(code) ? "تم التحقق في العرض التجريبي." : "")
          }}
        />
        <p role="status" className="mt-3 text-center">
          {login}
        </p>
      </>
    ),
    settings: (
      <>
        <Settings
          name={name}
          language={language}
          notifications={notifications}
          onSave={(v) => {
            save(v)
            notify("حُفظ الاسم.")
          }}
          onLanguageChange={(v) => {
            change(v)
            notify("حُفظ تفضيل اللغة في العرض التجريبي.")
          }}
          onNotificationsChange={toggle}
          onDelete={() => notify("تم تأكيد الحذف في العرض التجريبي.")}
        />
        <p role="status">{feedback}</p>
      </>
    ),
    invoice: (
      <Invoice
        number={"INV-" + formatNumber(824, digits)}
        seller="مطبعة الورق الطائر"
        customer="دار الخيال للتجارب"
        date="2026-04-18"
        vatBasisPoints={1500}
        items={[
          { code: "INK-A", name: "حبر أزرق", quantity: 3, unitHalalas: 8250 },
          { code: "PAP-B", name: "ورق قطني", quantity: 5, unitHalalas: 6400 },
          {
            code: "DES-C",
            name: "تصميم الغلاف",
            quantity: 1,
            unitHalalas: 120000,
          },
        ]}
      />
    ),
    chat: <Conversation />,
    states: (
      <>
        <div className="grid gap-5 md:grid-cols-2">
          {variants.map((state) => (
            <States
              key={state}
              state={state}
              onAction={() => respond("تم تنفيذ الإجراء في العرض التجريبي.")}
            />
          ))}
        </div>
        <p role="status">{action}</p>
      </>
    ),
  }
  return (
    <main className="blocks-page mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-bold">شاشات جاهزة</h1>
      {Object.entries(blocks).map(([key, block]) => (
        <section key={key} data-block={key} className="my-10 border-t pt-5">
          <bdi
            dir="ltr"
            className="mb-8 block font-mono text-sm wrap-anywhere text-muted-foreground"
          >
            npx shadcn@latest add moeghashim/bannaa-ui/{key}
          </bdi>
          {block}
        </section>
      ))}
    </main>
  )
}
