"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTicketAction } from "../../../actions/ticket-actions";

interface Props {
  clients: any[];
  agents: any[];
  currentUser: any;
}

export default function CreateTicketForm({ clients, agents, currentUser }: Props) {
  const router = useRouter();
  const isAdmin = currentUser?.role === "admin";
  const isClient = currentUser?.role === "client";

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"Assigned" | "In Progress" | "Complete">("Assigned");
  const [clientId, setClientId] = useState(isAdmin ? (clients[0]?.id || "") : currentUser?.id);
  const [agentId, setAgentId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientId) {
      setError("A client must be specified.");
      return;
    }
    setLoading(true);
    setError("");

    const res = await createTicketAction({
      title,
      description,
      status,
      client_id: clientId,
      lead_agent_id: agentId || null,
      parent_ticket_id: null, // Sub-tickets are created from details page
    });
    setLoading(false);

    if (res.success) {
      router.push("/tickets");
      router.refresh();
    } else {
      setError(res.error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-zinc-900/40 p-6 rounded-2xl border border-zinc-850 shadow-xl">
      {error && <div className="text-sm text-red-400 bg-red-950/20 border border-red-900/50 p-3 rounded-lg">{error}</div>}

      <div>
        <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Ticket Title</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
          placeholder="Issues with login portal"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors min-h-[100px]"
          placeholder="Please describe the issue..."
        />
      </div>

      {isAdmin && (
        <>
          <div>
            <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Client</label>
            <select
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="" disabled>Select a client...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Assign Lead Agent</label>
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

          <div>
            <label className="block text-xs font-semibold text-zinc-450 uppercase mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Complete">Complete</option>
            </select>
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-600/10 transition-all disabled:opacity-55"
      >
        {loading ? "Creating..." : "Create Ticket"}
      </button>
    </form>
  );
}
