import Link from "next/link";
import SignOutButton from "../components/SignOutButton";
import { getTicketsAction } from "../actions/ticket-actions";
import { getUsersAction, verifySessionAndRole } from "../actions/user-actions";
import { createClient } from "../lib/supabase/server";

export const revalidate = 0;

export default async function DashboardPage() {
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase).catch(() => null);

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p>Please <Link href="/login" className="text-indigo-400">log in</Link> to view the dashboard.</p>
      </div>
    );
  }

  const [ticketsRes, usersRes] = await Promise.all([
    getTicketsAction({ is_main_ticket: true }),
    getUsersAction(), // returns users if agent/admin. If client, might fail or return nothing, but we'll handle it.
  ]);

  const tickets = ticketsRes.success ? ticketsRes.data : [];
  const users = usersRes.success ? usersRes.data : [];

  const role = user.role;
  const isClient = role === "client";
  const isAdmin = role === "admin";
  
  // Clients only see "In Progress" instead of "Pending Review" 
  const displayTickets = tickets.map((t: any) => {
    if (isClient && t.status === "Pending Review") {
      return { ...t, status: "In Progress" };
    }
    return t;
  });

  // Calculate metrics
  const totalTickets = displayTickets.length;
  const assignedTicketsCount = displayTickets.filter((t: any) => t.status === "Assigned").length;
  const inProgressTickets = displayTickets.filter((t: any) => t.status === "In Progress" || t.status === "Pending Review").length;
  const completeTicketsCount = displayTickets.filter((t: any) => t.status === "Complete").length;

  const totalClients = users.filter((u: any) => u.role === "client").length;
  const totalAgents = users.filter((u: any) => u.role === "agent").length;

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-zinc-900 to-zinc-950 border border-zinc-800/80 rounded-2xl p-6 shadow-xl">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Welcome, {user.name || 'User'} ({role})</h2>
            <p className="text-sm text-zinc-400 mt-1">
              Here is the current status of your support tickets.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <Link href="/users/create" className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 transition-all">
                + Create User
              </Link>
            )}
            {(isAdmin || isClient) && (
              <Link href="/tickets/create" className="px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/10 transition-all">
                Create Ticket
              </Link>
            )}
          </div>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden group hover:border-zinc-700/80 transition-all duration-300">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Total Tickets</p>
            <p className="text-3xl font-extrabold mt-2 tracking-tight">{totalTickets}</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden group hover:border-zinc-700/80 transition-all duration-300">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Assigned</p>
            <p className="text-3xl font-extrabold mt-2 tracking-tight text-amber-400">{assignedTicketsCount}</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden group hover:border-zinc-700/80 transition-all duration-300">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">In Progress</p>
            <p className="text-3xl font-extrabold mt-2 tracking-tight text-blue-400">{inProgressTickets}</p>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden group hover:border-zinc-700/80 transition-all duration-300">
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Complete</p>
            <p className="text-3xl font-extrabold mt-2 tracking-tight text-emerald-400">{completeTicketsCount}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight">Recent Support Tickets</h3>
              <Link href="/tickets" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                View All →
              </Link>
            </div>

            {displayTickets.length === 0 ? (
              <div className="bg-zinc-900/20 border border-zinc-800 border-dashed rounded-2xl p-12 text-center flex flex-col items-center justify-center">
                <div className="h-12 w-12 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 border border-zinc-800 mb-4">🎫</div>
                <h4 className="text-base font-bold text-zinc-200">No tickets found</h4>
                <p className="text-xs text-zinc-500 max-w-sm mt-1">There are no support tickets available to display.</p>
              </div>
            ) : (
              <div className="border border-zinc-800/80 rounded-2xl bg-zinc-900/20 overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-850 bg-zinc-900/40 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                      <th className="py-4 px-6">Ticket Title</th>
                      <th className="py-4 px-4">Status</th>
                      {!isClient && <th className="py-4 px-4">Client</th>}
                      <th className="py-4 px-4">Agent</th>
                      <th className="py-4 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/50 text-sm">
                    {displayTickets.slice(0, 5).map((ticket: any) => (
                      <tr key={ticket.id} className="hover:bg-zinc-900/30 transition-colors">
                        <td className="py-4 px-6 font-medium text-zinc-200">{ticket.title}</td>
                        <td className="py-4 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border bg-zinc-800/50 text-zinc-300 border-zinc-700/50">
                            {ticket.status}
                          </span>
                        </td>
                        {!isClient && (
                          <td className="py-4 px-4 text-zinc-400">
                            {ticket.client?.name || "—"}
                          </td>
                        )}
                        <td className="py-4 px-4 text-zinc-400">
                          {ticket.lead_agent?.name || "Unassigned"}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Link href={`/tickets/${ticket.id}`} className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline">
                            Details
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {!isClient && (
              <div className="bg-gradient-to-b from-indigo-950/20 to-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6">
                <h3 className="text-sm font-bold tracking-wide uppercase text-indigo-400">Users Overview</h3>
                <div className="mt-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3 text-sm">
                    <span className="font-medium text-zinc-300">Total Clients</span>
                    <span className="font-semibold text-zinc-100 bg-zinc-800 px-2 py-0.5 rounded text-xs">{totalClients}</span>
                  </div>
                  <div className="flex items-center justify-between pb-3 text-sm">
                    <span className="font-medium text-zinc-300">Total Agents</span>
                    <span className="font-semibold text-zinc-100 bg-zinc-800 px-2 py-0.5 rounded text-xs">{totalAgents}</span>
                  </div>
                </div>
                <div className="mt-6">
                  <Link href="/users" className="block w-full text-center px-4 py-2.5 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 transition-all">
                    Manage Users Directory
                  </Link>
                </div>
              </div>
            )}
            <div className="bg-zinc-900/20 border border-zinc-850/80 rounded-2xl p-5 text-xs text-zinc-400 space-y-3">
              <h4 className="font-bold text-zinc-300">💡 Quick Guide</h4>
              <p>Clients can create tickets. Admins can assign Agents to lead the ticket.</p>
              <p>Lead Agents can create sub-tickets and assign other Agents to them. Only when all sub-tickets are complete can the Lead Agent close the main ticket.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
