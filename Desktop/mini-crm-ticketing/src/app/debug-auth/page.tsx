"use client";

import { useEffect, useState } from "react";
import { createBrowserClient } from "../../lib/supabase/client";

export default function DebugAuthPage() {
  const supabase = createBrowserClient();
  const [user, setUser] = useState<any>(null);
  const [agents, setAgents] = useState<any>(null);
  const [clients, setClients] = useState<any>(null);
  const [error, setError] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        setUser(user);

        if (userError) {
          setError((prev: any) => ({ ...prev, userError: userError.message }));
        }

        const { data: agentsData, error: agentsError } = await supabase.from("agents").select("*");
        setAgents(agentsData);
        if (agentsError) {
          setError((prev: any) => ({ ...prev, agentsError: agentsError.message }));
        }

        const { data: clientsData, error: clientsError } = await supabase.from("clients").select("*");
        setClients(clientsData);
        if (clientsError) {
          setError((prev: any) => ({ ...prev, clientsError: clientsError.message }));
        }
      } catch (err: any) {
        setError((prev: any) => ({ ...prev, catchError: err.message }));
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) return <div className="p-8">Loading debug info...</div>;

  return (
    <div className="p-8 text-black bg-white min-h-screen font-mono">
      <h1 className="text-2xl font-bold mb-4">Debug Auth & RLS</h1>
      
      <div className="mb-4">
        <h2 className="font-bold">1. Logged In User:</h2>
        <pre className="bg-gray-100 p-2 rounded">
          {user ? JSON.stringify({ id: user.id, email: user.email }, null, 2) : "No User Session"}
        </pre>
      </div>

      <div className="mb-4">
        <h2 className="font-bold">2. Agents Table:</h2>
        <pre className="bg-gray-100 p-2 rounded">
          {agents ? JSON.stringify(agents, null, 2) : "Null / No Data"}
        </pre>
      </div>

      <div className="mb-4">
        <h2 className="font-bold">3. Clients Table:</h2>
        <pre className="bg-gray-100 p-2 rounded">
          {clients ? JSON.stringify(clients, null, 2) : "Null / No Data"}
        </pre>
      </div>

      <div>
        <h2 className="font-bold text-red-650">4. Errors:</h2>
        <pre className="bg-red-50 p-2 rounded text-red-650">
          {error ? JSON.stringify(error, null, 2) : "None"}
        </pre>
      </div>
    </div>
  );
}
