"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useHydrated } from "../../hooks/use-hydrated";
import { useAuthStore } from "../../stores/auth-store";

// 로그인돼 있으면 로그인 폼 대신 홈으로 보내요. (토큰 유효성은 내 정보 API가 확인)
export function GuestOnly({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const router = useRouter();

  useEffect(() => {
    if (hydrated && accessToken) {
      router.replace("/");
    }
  }, [hydrated, accessToken, router]);

  if (hydrated && accessToken) return null;
  return <>{children}</>;
}
