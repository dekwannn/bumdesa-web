"use client";
import { useSession, signOut } from "next-auth/react";

export default function UserMenu() {
  const { data: session } = useSession();
  if (!session) return null;
  return (
    <div className="flex items-center gap-3">
      <div className="text-right">
        <p className="text-sm font-medium text-gray-700">{session.user?.name}</p>
        <p className="text-xs text-gray-400">{session.user?.email}</p>
      </div>
      <button
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="px-3 py-1.5 border rounded-lg text-xs text-gray-600 hover:bg-gray-50 transition"
      >
        Keluar
      </button>
    </div>
  );
}