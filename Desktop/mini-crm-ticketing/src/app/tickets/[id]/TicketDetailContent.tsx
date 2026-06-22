"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateTicketAction, createTicketAction } from "../../../actions/ticket-actions";
import Link from "next/link";

interface Props {
  ticket: any;
  agents: any[];
  currentUser: any;
}

export default function TicketDetailContent({ ticket, agents, currentUser }: Props) {
  const router = useRouter();
  
  const role = currentUser?.role;
  const isClient = role === "client";
  const isAdmin = role === "admin";
  const isLeadAgent = ticket.lead_agent_id === currentUser?.id;
  const isSubTicket = !!ticket.parent_ticket_id;

  // Map status for client
  const displayStatus = (isClient && ticket.status === "Pending Review") ? "On Progress" : ticket.status;

  const [status, setStatus] = useState(ticket.status);
  const [agentId, setAgentId] = useState(ticket.lead_agent_id || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // Sub-ticket form
  const [subTitle, setSubTitle] = useState("");
  const [subAgentId, setSubAgentId] = useState("");
  const [subLoading, setSubLoading] = useState(false);
  const [subMessage, setSubMessage] = useState("");

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await updateTicketAction(ticket.id, {
      status,
      lead_agent_id: agentId || null,
    });
    setLoading(false);

    if (res.success) {
      setMessage("Ticket updated successfully!");
      router.refresh();
    } else {
      setMessage("Error updating: " + res.error);
    }
  }

  async function handleCreateSubTicket(e: React.FormEvent) {
    e.preventDefault();
    setSubLoading(true);
    setSubMessage("");

    const res = await createTicketAction({
      title: subTitle,
      client_id: ticket.client_id,
      lead_agent_id: subAgentId || null,
      parent_ticket_id: ticket.id,
    });
    setSubLoading(false);

    if (res.success) {
      setSubMessage("Sub-ticket created successfully!");
      setSubTitle("");
      setSubAgentId("");
      router.refresh();
    } else {
      setSubMessage("Error creating: " + res.error);
    }
  }

  return (
    <div className="space-y-6">
      {/* Detail info card */}
      <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-850 shadow-xl space-y-4">
        <div>
          <h2 className="text-lg font-bold text-zinc-100">{ticket.title}</h2>
          {ticket.parent_ticket_id && ticket.parent_ticket && ticket.parent_ticket.title && (
            <p className="text-xs text-zinc-400 mt-1">
              Sub-ticket of: <span className="font-semibold text-indigo-400">{ticket.parent_ticket.title}</span>
            </p>
          )}
          <p className="text-xs text-zinc-500 mt-1">Ticket ID: {ticket.id}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-zinc-800/80 pt-4 text-sm">
          <div>
            <span className="block text-xs font-semibold text-zinc-500 uppercase">Status</span>
            <span className={`inline-flex px-2 py-0.5 mt-1 rounded text-xs border bg-zinc-800/50 text-zinc-300 border-zinc-700/50`}>
              {displayStatus}
            </span>
          </div>
          <div>
            <span className="block text-xs font-semibold text-zinc-500 uppercase">Lead Agent</span>
            <span className="font-semibold text-zinc-300 block mt-0.5">
              {ticket.lead_agent?.name || "Unassigned"}
            </span>
          </div>
        </div>

        {!isClient && ticket.client && (
           <div className="border-t border-zinc-800/80 pt-4 text-sm">
             <span className="block text-xs font-semibold text-zinc-500 uppercase">Client Profile</span>
             <span className="font-semibold text-zinc-300 block mt-0.5">{ticket.client.name}</span>
             <span className="text-xs text-zinc-450 block">{ticket.client.email}</span>
           </div>
        )}

        {ticket.parent_ticket_id && ticket.parent_ticket && ticket.parent_ticket.title && (
          <div className="border-t border-zinc-800/80 pt-4 text-sm">
            <span className="block text-xs font-semibold text-zinc-500 uppercase">Parent Ticket</span>
            <span className="text-zinc-300 block mt-0.5">{ticket.parent_ticket.title}</span>
          </div>
        )}
      </div>

      {/* Sub-tickets list (Visible to clients, agents, admins) */}
      {!isSubTicket && (
        <div className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-850 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wide">Sub-Tickets ({ticket.sub_tickets?.length || 0})</h3>
          
          {ticket.sub_tickets && ticket.sub_tickets.length > 0 ? (
            <div className="divide-y divide-zinc-800/40">
              {ticket.sub_tickets.map((sub: any) => (
                <div key={sub.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                  <div>
                    <span className="text-sm font-semibold text-zinc-200">{sub.title}</span>
                    <span className="block text-xs text-zinc-500 mt-0.5">Agent: {sub.lead_agent?.name || 'Unassigned'}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-0.5 rounded text-xs border bg-zinc-800/50 text-zinc-300 border-zinc-700/50`}>
                      {sub.status}
                    </span>
                    <Link href={`/tickets/${sub.id}`} className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">No sub-tickets assigned.</p>
          )}

          {/* Create Sub-ticket form (Lead Agent or Admin only) */}
          {(isAdmin || isLeadAgent) && (
            <form onSubmit={handleCreateSubTicket} className="mt-6 pt-4 border-t border-zinc-800 border-dashed space-y-3">
              <h4 className="text-xs font-bold text-zinc-400 uppercase">Add Sub-Ticket</h4>
              {subMessage && (
                <div className="text-xs p-2 rounded bg-zinc-800 text-zinc-300">{subMessage}</div>
              )}
              <input
                type="text"
                required
                value={subTitle}
                onChange={(e) => setSubTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
                placeholder="Sub-ticket title..."
              />
              <div className="flex gap-2">
                <select
                  value={subAgentId}
                  onChange={(e) => setSubAgentId(e.target.value)}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">Assign Agent...</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={subLoading}
                  className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-semibold transition-all disabled:opacity-55"
                >
                  {subLoading ? "Adding..." : "Add"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Edit status form (Only for Admin or the assigned Lead Agent) */}
      {(isAdmin || ticket.lead_agent_id === currentUser?.id) && (
        <form onSubmit={handleUpdate} className="bg-zinc-900/40 p-6 rounded-2xl border border-zinc-850 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wide">Manage Ticket</h3>
          
          {message && (
            <div className={`text-sm p-3 rounded-lg border ${
              message.includes("Error") 
                ? "bg-red-950/20 border-red-900/50 text-red-400" 
                : "bg-emerald-950/20 border-emerald-900/50 text-emerald-400"
            }`}>
              {message}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Update Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              {!isSubTicket && <option value="Pending Review">Pending Review</option>}
              <option value="Complete">Complete</option>
            </select>
          </div>

          {isAdmin && (
            <div>
              <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Reassign Lead Agent</label>
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="">Unassigned</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-55"
          >
            {loading ? "Updating..." : "Save Updates"}
          </button>
        </form>
      )}
    </div>
  );
}
