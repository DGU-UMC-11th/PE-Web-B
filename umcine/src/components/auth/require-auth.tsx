"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useHydrated } from "../../hooks/use-hydrated";
import { useAuthStore } from "../../stores/auth-store";

// 7·8주차 beforeLoad + redirect 대신: 토큰 없으면 /login으로 보내고, 확인 전에는 아무것도 안 그림
export function RequireAuth({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !accessToken) {
      router.replace("/login");
    }
  }, [hydrated, accessToken, router]);

  if (!hydrated || !accessToken) return null;
  return <>{children}</>;
}
