import type { Metadata } from "next";
import { fontVariables } from "../lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Meeting Copilot - AI Meeting Assistant",
  description: "Undetectable AI-powered meeting assistant that helps you stay focused and productive during virtual meetings",
  keywords: "AI, meeting assistant, productivity, transcription, screen analysis",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="antialiased bg-gradient-to-br from-slate-900 to-slate-800 min-h-screen">
        {children}
      </body>
    </html>
  );
}
