
import { NextRequest } from "next/server";

type ChatMsg = { role: "user"|"assistant", content: string };

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

async function callOpenAI(prompt: string): Promise<string> {
  // Minimal, safe text generation with OpenAI-compatible API.
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7
    })
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${t}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "";
}

// Simple mock fallback if no API key
async function mockLLM(prompt: string): Promise<string> {
  // Provide deterministic, obviously-not-LLM results so the UI still works
  if (prompt.includes("[ACTION:shorten]")) {
    return "Shortened: " + (prompt.slice(0, 140)) + "...";
  }
  if (prompt.includes("[ACTION:lengthen]")) {
    return (prompt + "\n\nAdditional details: This expands upon the idea with clearer structure and examples.");
  }
  if (prompt.includes("[ACTION:grammar]")) {
    return "Grammatically improved: " + prompt.replace(/\s+/g, " ").trim();
  }
  if (prompt.includes("[ACTION:improve]")) {
    return "Improved style: " + prompt.replace(/\bvery\b/gi, "quite");
  }
  if (prompt.includes("[ACTION:table]")) {
    return "Header | Value\n---|---\nExample | Converted from selection";
  }
  return "Mock reply: " + prompt.slice(0, 200);
}

function editPrompt(action: string, text: string): string {
  return `You are an expert editor. Perform the requested action and answer with ONLY the edited text, no preface.
[ACTION:${action}]
TEXT:
${text}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const mode = body.mode as "chat"|"edit";

  try {
    if (mode === "chat") {
      const messages = body.messages as ChatMsg[];
      const last = messages[messages.length-1]?.content ?? "";
      const prompt = `You are a helpful writing and coding assistant. Respond concisely.
User: ${last}`;
      const reply = OPENAI_API_KEY ? await callOpenAI(prompt) : await mockLLM(prompt);
      return new Response(JSON.stringify({ reply }), { status: 200 });
    }

    if (mode === "edit") {
      const action = String(body.action || "improve");
      const text = String(body.text || "");
      const prompt = editPrompt(action, text);
      const suggestionRaw = OPENAI_API_KEY ? await callOpenAI(prompt) : await mockLLM(prompt);
      // For table action, return markdown table
      const suggestion = action === "table" ? suggestionRaw : suggestionRaw;
      return new Response(JSON.stringify({ suggestion }), { status: 200 });
    }

    return new Response(JSON.stringify({ error: "Invalid mode" }), { status: 400 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || String(e) }), { status: 500 });
  }
}
