import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Snoo Display",
  description: "Display data from Reddit",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-zinc-200 dark:border-zinc-800">
            <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
              <h1 className="text-lg font-semibold tracking-tight">
                Snoo Display
              </h1>
            </div>
          </header>
          <main className="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
            {children}
          </main>
          <footer className="border-t border-zinc-200 dark:border-zinc-800">
            <div className="max-w-5xl mx-auto px-4 py-3 text-sm text-zinc-500">
              Snoo Display &mdash; Reddit data viewer
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
