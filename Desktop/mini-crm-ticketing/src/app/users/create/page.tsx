"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createUserAction } from "../../../actions/user-actions";

export default function CreateUserPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "agent" | "client">("client");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const res = await createUserAction({
        name,
        email,
        password,
        role,
      });

      if (!res.success) {
        setError(res.error || "Failed to create user.");
      } else {
        setMessage("User created successfully!");
        setName("");
        setEmail("");
        setPassword("");
        setRole("client");
        // Redirect to users list
        setTimeout(() => {
          router.push("/users");
          router.refresh();
        }, 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-zinc-900/70 backdrop-blur-md border-b border-zinc-800/80 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
              Ω
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                Nexus CRM
              </h1>
              <p className="text-xs text-zinc-500">Create User</p>
            </div>
          </div>
          <Link href="/users" className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 transition-all border border-zinc-800/80">
            Back to Directory
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-lg w-full mx-auto p-6 md:p-8 flex items-center justify-center">
        <div className="w-full bg-zinc-900/40 p-8 rounded-3xl border border-zinc-850 shadow-2xl backdrop-blur-md">
          <div className="space-y-2 mb-6">
            <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
              Create New User
            </h2>
            <p className="text-xs text-zinc-450">
              Add a new administrator, agent, or client to the CRM database.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="text-sm text-red-400 bg-red-950/20 border border-red-900/50 p-3 rounded-xl transition-all">
                {error}
              </div>
            )}

            {message && (
              <div className="text-sm text-emerald-400 bg-emerald-950/20 border border-emerald-900/50 p-3 rounded-xl transition-all">
                {message}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="John Doe"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="john.doe@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">System Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="client">Client (Default Customer)</option>
                <option value="agent">Agent (Support Rep)</option>
                <option value="admin">Admin (System Director)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-55 mt-2"
            >
              {loading ? "Creating User..." : "Create User Profile"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
