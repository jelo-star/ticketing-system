import { getTicketByIdAction } from "../../../actions/ticket-actions";
import { getUsersAction, verifySessionAndRole } from "../../../actions/user-actions";
import TicketDetailContent from "./TicketDetailContent";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";

export const revalidate = 0;

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TicketDetailPage({ params }: Props) {
  const resolvedParams = await params;
  
  const supabase = await createClient();
  const user = await verifySessionAndRole(supabase).catch(() => null);
  
  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center">
        <p>Please <Link href="/login" className="text-indigo-400">log in</Link> to view tickets.</p>
      </div>
    );
  }

  const [ticketRes, usersRes] = await Promise.all([
    getTicketByIdAction(resolvedParams.id),
    getUsersAction("agent"), // Only fetch agents for reassignment
  ]);

  if (!ticketRes.success || !ticketRes.data) {
    notFound();
  }

  const ticket = ticketRes.data;
  const agents = usersRes.success ? usersRes.data : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">Ticket Details</h1>
          <Link href="/tickets" className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors">
            ← All Tickets
          </Link>
        </div>

        <TicketDetailContent ticket={ticket} agents={agents} currentUser={user} />
      </div>
    </div>
  );
}
