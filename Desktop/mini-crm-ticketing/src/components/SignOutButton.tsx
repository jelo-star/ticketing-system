"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOutAction } from "../actions/user-actions";

export default function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSignOut() {
    setLoading(true);
    try {
      await signOutAction();
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={handleSignOut}
      disabled={loading}
      className="px-4 py-2 rounded-lg text-sm font-medium text-red-450 hover:text-red-400 hover:bg-red-950/30 border border-red-900/20 hover:border-red-900/50 transition-all disabled:opacity-50"
    >
      {loading ? "Signing Out..." : "Sign Out"}
    </button>
  );
}
