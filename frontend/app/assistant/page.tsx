"use client";
import { useState } from "react";

export default function AssistantPage() {
  const [messages, setMessages] = useState<{ role: string; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: userMsg }]);
    setLoading(true);

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/assistant/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userMsg }),
        }
      );
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", text: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Error contacting assistant." },
      ]);
    }
    setLoading(false);
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-3xl font-bold">AI Shopping Assistant</h1>
      <p className="mt-1 text-slate-600">Ask in Uzbek, Russian, or English.</p>

      <div className="mt-6 h-96 overflow-y-auto rounded-xl border bg-white p-4">
        {messages.length === 0 && (
          <p className="text-slate-400">
            Try: "Where is the cheapest sunflower oil?"
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`mb-3 ${m.role === "user" ? "text-right" : ""}`}>
            <div
              className={`inline-block rounded-lg px-4 py-2 ${
                m.role === "user"
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100"
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        {loading && <p className="text-slate-400">Thinking...</p>}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Ask a question..."
          className="flex-1 rounded-lg border px-4 py-2"
        />
        <button
          onClick={send}
          disabled={loading}
          className="rounded-lg bg-emerald-600 px-6 py-2 text-white disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </main>
  );
}