import { createRoot } from "react-dom/client"
import "@/index.css"
import { BannaaProvider } from "@/components/bannaa"
import { Dashboard } from "@/components/dashboard"
import { Assistant, type AssistantProps } from "@/components/assistant"
import {
  createStoreResponder,
  type StoreSnapshot,
} from "@/components/store-assistant"
const store: StoreSnapshot = {
  orders: Array.from({ length: 10 }, (_, i) => ({
    id: 120 + i,
    name: "أحمد",
    city: "مكة",
    st: "late",
    ago: 2,
    amt: 350,
  })),
  products: [
    { name: "دفتر", stock: 8 },
    { name: "قلم", stock: 12 },
  ],
  cities: [
    { name: "مكة", sales: 120 },
    { name: "أبها", sales: 205 },
  ],
  daily: [120, 190, 170, 260, 195, 310].map((sales, i) => ({
    date: Date.UTC(2026, 11, i + 1),
    sales,
    previous: 90,
  })),
}
const demo = createStoreResponder(() => store)
const output = document.querySelector("output")!
let failures = 0
const respond: AssistantProps["respond"] = async function* (history, signal) {
  const question = history.at(-1)?.text
  if (question === "fail" && !failures++) throw Error()
  if (question === "invalid") {
    yield { type: "screen", spec: {} }
    return
  }
  if (question === "wait") {
    yield { type: "text", text: "انتظر" }
    await new Promise<void>((resolve) =>
      signal.addEventListener("abort", () => {
        output.value = "aborted"
        resolve()
      })
    )
    return
  }
  yield* demo(history, signal)
  if (location.search === "?hold")
    await new Promise<void>((resolve) =>
      window.addEventListener("finish", () => resolve(), { once: true, signal })
    )
}
const translated = new URLSearchParams(location.search).get("translated")
createRoot(document.getElementById("root")!).render(
  <BannaaProvider>
    {translated !== null ? (
      <Dashboard
        page={translated === "orders" ? "orders" : "assistant"}
        translate={(s) => s.replace(/\p{Script=Arabic}/gu, "x")}
      />
    ) : (
      <Assistant
        respond={Object.assign(respond, { demo: true })}
        question={
          location.search === "?ask"
            ? { id: 0, text: "سؤال من الصفحة" }
            : undefined
        }
        suggestions={[
          "كيف المبيعات؟",
          "المبيعات حسب المدينة",
          "الطلبات المتأخرة",
          "المخزون",
          "أضف طلبًا",
        ]}
        onAction={(action, values) => {
          output.value = JSON.stringify([action, values])
          if (action === "create_order")
            store.orders = [
              {
                id: 220,
                name: values.customer,
                city: values.city,
                amt: Number(values.amount),
                st: "prep",
                ago: 0,
              },
              ...store.orders,
            ]
          return "تم تنفيذ الإجراء"
        }}
      />
    )}
  </BannaaProvider>
)
