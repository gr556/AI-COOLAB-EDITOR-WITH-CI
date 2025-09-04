✨ AI Collaborative Editor

A Next.js + Tailwind + Tiptap powered collaborative editor where users can chat with an AI assistant and apply AI-powered edits directly inside the editor.
Deployed easily on Vercel with optional GitHub Actions CI/CD.

🚀 Features

📝 Rich Text Editor using Tiptap

💬 Chat Sidebar with AI assistant

✨ AI Editing Actions

Grammar Fix

Shorten / Lengthen

Improve Writing

Convert to Table

🔍 Agent Integration (bonus)

Lightweight web search using DuckDuckGo/Wikipedia

Insert summaries directly into the editor

🎛 Floating Toolbar on text selection with preview modal

🔄 Preview Changes → Accept ✅ or Reject ❌

📸 Demo Screenshot
![Demo Screenshot](./public/demo.png)

🛠️ Tech Stack

Frontend: Next.js 14, React, TailwindCSS

Editor: Tiptap

AI API: OpenAI (default, can extend to Claude/others)

Deployment: Vercel / Netlify

CI/CD: GitHub Actions (Vercel auto-deploy)

⚡ Quick Start
1. Install dependencies
npm install

2. Run locally
npm run dev


Open → http://localhost:3000

🔑 Environment Variables

Create .env.local in the project root (already included as a template):

# OpenAI (recommended)
OPENAI_API_KEY=sk-your-key-here
OPENAI_MODEL=gpt-4o-mini

# Optional extras
# ANTHROPIC_API_KEY=sk-anthropic-key-here
# SERPER_API_KEY=serper-key-here

🌍 Deploying to Vercel

Push project to GitHub.

Go to Vercel
.

Import repo → Add Environment Variables → Deploy 🚀

🔄 CI/CD (Optional)

This repo includes a GitHub Actions workflow for auto-deploy:

Push to main → GitHub builds + deploys to Vercel

Add these secrets in GitHub → Settings → Secrets → Actions:

VERCEL_TOKEN

VERCEL_ORG_ID

VERCEL_PROJECT_ID

📌 Roadmap

 Multi-user real-time collaboration (Yjs/WebSocket)

 Version history of editor content

 Support for PDF/Docx export

 More AI tools (summarize, translate, style transfer)

🤝 Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you’d like to change.

📜 License

MIT License © 2025