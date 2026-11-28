"use client";

import { useRouter } from "next/navigation";
import { useContext, useEffect, type ReactNode } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { AuthReadyContext } from "./providers";

export function AuthLayout({
  children,
  guestOnly = false,
}: {
  children: ReactNode;
  guestOnly?: boolean;
}) {
  const token = useAuthStore((state) => state.accessToken);
  const ready = useContext(AuthReadyContext);
  const router = useRouter();
  const redirectTo = guestOnly ? (token ? "/" : null) : (token ? null : "/login");

  useEffect(() => {
    if (ready && redirectTo) router.replace(redirectTo);
  }, [ready, redirectTo, router]);

  return ready && !redirectTo ? children : <main className="flex-1" aria-busy="true" />;
}
