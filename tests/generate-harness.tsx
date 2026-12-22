import { createRoot } from "react-dom/client"
import { useState } from "react"
import { GeneratedScreen } from "../src/components/generate"

function Harness() {
  const [step, setStep] = useState("first")
  const [request, setRequest] = useState(0)
  const [output, setOutput] = useState("")
  const field = { type: "input", label: "Answer", name: "a" }
  const spec = {
    sections: [
      {
        layout: "stack",
        items: [
          field,
          {
            type: "button",
            label: "Send",
            action: step === "second" ? "second" : "first",
          },
          ...(step === "duplicate"
            ? [field]
            : step === "partial"
              ? []
              : [{ type: "text", text: "Details" }]),
        ],
      },
    ],
  }
  return (
    <>
      {["first", "partial", "stream", "duplicate", "second"].map((s) => (
        <button key={s} onClick={() => setStep(s)}>
          {s}
        </button>
      ))}
      <button onClick={() => setRequest((n) => n + 1)}>restart</button>
      <GeneratedScreen
        spec={spec}
        streaming={step === "partial" || step === "stream"}
        {...(request ? { generationId: request } : {})}
        onAction={(action, values) =>
          setOutput(JSON.stringify([action, values]))
        }
      />
      <output>{output}</output>
    </>
  )
}
createRoot(document.getElementById("root")!).render(<Harness />)
