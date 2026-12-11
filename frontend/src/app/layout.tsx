import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Notes App",
  description: "Dockerized AI Notes App powered by Next.js, FastAPI, PostgreSQL, and Ollama",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
