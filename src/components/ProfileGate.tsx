"use client";

import type { ReactNode } from "react";
import { useUser } from "@/context/UserContext";
import ProfileSelect from "./ProfileSelect";
import Navbar from "./Navbar";

export default function ProfileGate({ children }: { children: ReactNode }) {
  const { usuario, loading } = useUser();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
      </div>
    );
  }

  if (!usuario) {
    return <ProfileSelect />;
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
    </>
  );
}
