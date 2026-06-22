import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import SignOutButton from "../components/SignOutButton";
import { verifySessionAndRole } from "../actions/user-actions";
import { createClient } from "../lib/supabase/server";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mini CRM & Ticketing Portal",
  description: "A premium customer relationship management and ticketing dashboard built with Next.js and Supabase.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase).catch(() => null);
  const isClient = user?.role === "client";

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white">
        {user && (
          <header className="sticky top-0 z-50 bg-zinc-900/70 backdrop-blur-md border-b border-zinc-800/80 px-6 py-4">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
                  Ω
                </div>
                <div>
                  <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                    Nexus Ticketing
                  </h1>
                  <p className="text-xs text-zinc-500">Mini CRM Portal</p>
                </div>
              </div>

              <nav className="flex items-center gap-2">
                <Link href="/" className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 transition-all">
                  Dashboard
                </Link>
                <Link href="/tickets" className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 transition-all">
                  Tickets
                </Link>
                {!isClient && (
                  <Link href="/users" className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 transition-all">
                    Users Directory
                  </Link>
                )}
                <SignOutButton />
              </nav>
            </div>
          </header>
        )}
        {children}
      </body>
    </html>
  );
}
