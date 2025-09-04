
"use client";

import { useEffect, useRef, useState } from "react";
import { Send, ClipboardPlus } from "lucide-react";

type Msg = { role: "user"|"assistant", content: string };

export default function ChatSidebar({ onInsert }: { onInsert: (s: string)=>void }) {
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", content: "Hi! Ask me to rewrite text, brainstorm ideas, or generate content. Use the Agent above for web summaries." }
  ]);
  const [input, setInput] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(()=>{
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  async function send() {
    if (!input.trim()) return;
    const next = [...messages, { role: "user", content: input.trim() } as Msg];
    setMessages(next);
    setInput("");
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "chat", messages: next })
    });
    const data = await res.json();
    setMessages([...next, { role: "assistant", content: data.reply || "(no reply)" }]);
  }

  return (
    <div className="h-full grid grid-rows-[1fr_auto]">
      <div ref={listRef} className="overflow-auto p-3 space-y-3">
        {messages.map((m,i)=>(
          <div key={i} className={`text-sm ${m.role==="user" ? "text-right" : ""}`}>
            <div className={`inline-block rounded-xl px-3 py-2 ${m.role==="user" ? "bg-gray-900 text-white" : "bg-gray-100"}`}>
              {m.content}
            </div>
            {m.role==="assistant" && (
              <div className="mt-1">
                <button
                  className="text-xs underline hover:no-underline"
                  onClick={()=> onInsert(m.content)}
                  title="Insert assistant reply into editor"
                >
                  <ClipboardPlus className="inline w-3 h-3 mr-1" /> Insert to editor
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="border-t p-2 flex gap-2">
        <input
          className="flex-1 border rounded-lg px-3 py-2 text-sm"
          placeholder="Type a message…"
          value={input}
          onChange={(e)=> setInput(e.target.value)}
          onKeyDown={(e)=> e.key === "Enter" && send()}
        />
        <button className="px-3 py-2 text-sm border rounded-lg" onClick={send} title="Send">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
