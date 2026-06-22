import Link from "next/link";
import { getTicketsAction } from "../../actions/ticket-actions";
import { verifySessionAndRole } from "../../actions/user-actions";
import { createClient } from "../../lib/supabase/server";

export const revalidate = 0;

export default async function TicketsPage() {
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase).catch(() => null);

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p>Please <Link href="/login" className="text-indigo-400">log in</Link> to view tickets.</p>
      </div>
    );
  }

  const res = await getTicketsAction({ is_main_ticket: true });
  const tickets = res.success ? res.data : [];

  const isClient = user.role === "client";
  const isAdmin = user.role === "admin";

  // Map status for client
  const displayTickets = tickets.map((t: any) => {
    if (isClient && t.status === "Pending Review") {
      return { ...t, status: "On Progress" };
    }
    return t;
  });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">Tickets</h1>
            <p className="text-sm text-zinc-400 mt-1">All your support tickets.</p>
          </div>
          {(isAdmin || isClient) && (
            <Link
              href="/tickets/create"
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-all shadow-lg shadow-indigo-600/10"
            >
              Create Ticket
            </Link>
          )}
        </div>

        <div className="border border-zinc-800 bg-zinc-900/20 rounded-2xl overflow-hidden shadow-xl">
          {displayTickets.length === 0 ? (
            <div className="p-12 text-center text-zinc-500">
              No tickets registered yet.
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/50">
              {displayTickets.map((ticket: any) => (
                <div key={ticket.id} className="p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center hover:bg-zinc-900/10 transition-colors gap-3">
                  <div>
                    <p className="font-semibold text-zinc-200">
                      {ticket.title} 
                      {ticket.parent_ticket_id && <span className="ml-2 text-[10px] bg-zinc-800 text-zinc-400 px-1.5 py-0.5 rounded">SUB</span>}
                    </p>
                    <p className="text-xs text-zinc-450 mt-1">
                      {!isClient && <span>Client: {ticket.client?.name || "None"} • </span>}
                      Agent: {ticket.lead_agent?.name || "Unassigned"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border bg-zinc-800/50 text-zinc-300 border-zinc-700/50`}>
                      {ticket.status}
                    </span>
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline transition-colors whitespace-nowrap"
                    >
                      View Details
                    </Link>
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
