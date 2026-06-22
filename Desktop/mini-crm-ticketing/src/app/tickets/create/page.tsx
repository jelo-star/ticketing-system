import { getUsersAction, verifySessionAndRole } from "../../../actions/user-actions";
import CreateTicketForm from "./CreateTicketForm";
import Link from "next/link";
import { createClient } from "../../../lib/supabase/server";

export const revalidate = 0;

export default async function CreateTicketPage() {
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase).catch(() => null);

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p>Please <Link href="/login" className="text-indigo-400">log in</Link> to create tickets.</p>
      </div>
    );
  }

  // Only fetch users if admin
  let clients: any[] = [];
  let agents: any[] = [];

  if (user.role === "admin") {
    const [clientsRes, agentsRes] = await Promise.all([
      getUsersAction("client"),
      getUsersAction("agent"),
    ]);
    clients = clientsRes.success ? clientsRes.data : [];
    agents = agentsRes.success ? agentsRes.data : [];
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <div className="max-w-md mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">Create Ticket</h1>
          <p className="text-sm text-zinc-400 mt-1">Add a new support case to the CRM.</p>
        </div>

        <CreateTicketForm clients={clients} agents={agents} currentUser={user} />

        <Link href="/tickets" className="inline-block text-sm text-zinc-400 hover:text-zinc-200 transition-colors">
          ← Back to Tickets
        </Link>
      </div>
    </div>
  );
}
