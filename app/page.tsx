
"use client";

import { useRef, useState } from "react";
import Editor from "@/components/Editor";
import ChatSidebar from "@/components/ChatSidebar";
import { AgentSearch } from "@/components/AgentSearch";
import { NotebookPen, Bot, Search } from "lucide-react";

export default function Home() {
  const editorRef = useRef<{ insertText: (s: string) => void } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-screen grid grid-cols-1 md:grid-cols-[1fr_360px]">
      <main className="relative flex flex-col">
        <header className="flex items-center justify-between p-3 border-b">
          <div className="flex items-center gap-2">
            <NotebookPen className="w-5 h-5" />
            <h1 className="font-semibold">AI Collaborative Editor</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen((s)=>!s)}
              className="px-3 py-1.5 text-sm border rounded-lg hover:bg-gray-50"
              title="Toggle chat sidebar"
            >
              {sidebarOpen ? "Hide Chat" : "Show Chat"}
            </button>
          </div>
        </header>

        <div className="flex-1 relative">
          <Editor ref={editorRef} />
        </div>

        <footer className="p-3 border-t text-xs text-gray-500">
          Tip: Select text to open the floating toolbar. Use the Agent to fetch web summaries.
        </footer>
      </main>

      <aside className={`border-l ${sidebarOpen ? "" : "hidden md:block"} overflow-hidden`}>
        <div className="h-full grid grid-rows-[auto_auto_1fr]">
          <div className="p-3 border-b flex items-center gap-2">
            <Bot className="w-4 h-4" />
            <span className="font-medium text-sm">AI Chat</span>
          </div>
          <div className="p-3 border-b bg-gray-50/60">
            <div className="flex items-center gap-2 text-sm">
              <Search className="w-4 h-4" />
              <span className="font-medium">Agent (Web Search → Insert)</span>
            </div>
            <AgentSearch onInsert={(text)=> editorRef.current?.insertText(text)} />
          </div>
          <ChatSidebar onInsert={(text)=> editorRef.current?.insertText(text)} />
        </div>
      </aside>
    </div>
  );
}
