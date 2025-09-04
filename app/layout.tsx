
export const metadata = {
  title: "AI Collaborative Editor",
  description: "Live editor with AI chat, inline edits, and a lightweight search agent."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
