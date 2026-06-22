import Link from "next/link";
import { getUsersAction, verifySessionAndRole } from "../../actions/user-actions";
import { createClient } from "../../lib/supabase/server";

export const revalidate = 0;

export default async function UsersPage() {
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase, "agent").catch(() => null);

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p>Unauthorized. Only Agents and Admins can view the users directory.</p>
        <Link href="/" className="ml-4 text-indigo-400">Back to Home</Link>
      </div>
    );
  }

  const res = await getUsersAction();
  const users = res.success ? res.data : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">Users Directory</h1>
            <p className="text-sm text-zinc-400 mt-1">All registered clients and agents.</p>
          </div>
        </div>

        <div className="border border-zinc-800 bg-zinc-900/20 rounded-2xl overflow-hidden shadow-xl">
          {users.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              No users registered yet.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/50">
              {users.map((u: any) => (
                <div key={u.id} className="p-4 flex justify-between items-center hover:bg-zinc-900/10 transition-colors">
                  <div>
                    <p className="font-semibold text-zinc-200">{u.name}</p>
                    <p className="text-xs text-zinc-450 mt-1">{u.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                      u.role === "admin" ? "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20" :
                      u.role === "agent" ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" :
                      "bg-zinc-500/10 text-zinc-400 border-zinc-500/20"
                    }`}>
                      {u.role.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Link href="/" className="inline-block text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
          ← Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
