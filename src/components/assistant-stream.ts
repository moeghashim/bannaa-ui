import type { AssistantProps } from "./assistant"

// One JSON object per line. Network frames may split a line or a UTF-8 character.
export function streamAssistant(url: string): AssistantProps["respond"] {
  return async function* (history, signal) {
    const response = await fetch(url, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(history),
    })
    if (!response.ok || !response.body) throw Error("Assistant request failed")
    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader()
    let buffer = ""
    try {
      while (true) {
        const { done, value } = await reader.read()
        buffer += value ?? ""
        const lines = buffer.split("\n")
        buffer = done ? "" : lines.pop()!
        for (const line of lines) {
          if (line.length > 512000) throw Error("Oversized chunk")
          if (line.trim()) yield JSON.parse(line)
        }
        if (done) return
        if (buffer.length > 512000) throw Error("Oversized chunk")
      }
    } finally {
      await reader.cancel()
    }
  }
}
