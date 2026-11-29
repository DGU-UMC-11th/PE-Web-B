"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthHydrated, useAuthStore } from "../../stores/auth-store";

/** 이미 로그인했다면 로그인 폼 대신 홈으로 보내요. */
export function GuestOnlyLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (isHydrated && accessToken) router.replace("/");
  }, [isHydrated, accessToken, router]);

  if (!isHydrated || accessToken) return null;

  return children;
}
