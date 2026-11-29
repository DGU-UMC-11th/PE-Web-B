"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../stores/auth-store";

interface AuthGateProps {
  guestOnly?: boolean; // true: 로그인 안 한 사람만 (로그인 페이지)
  children: ReactNode;
}

// 토큰이 localStorage에 있어서 서버에서는 판단 불가 → 브라우저에서 확인 후 redirect
export function AuthGate({ guestOnly = false, children }: AuthGateProps) {
  const router = useRouter();
  const hydrated = useSyncExternalStore(
    // 서버에선 storage가 없어 persist API 자체가 없음 → 브라우저에서만 호출되도록 함수로 감쌈
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
  const accessToken = useAuthStore((state) => state.accessToken);
  const allowed = guestOnly ? !accessToken : Boolean(accessToken);

  useEffect(() => {
    if (hydrated && !allowed) router.replace(guestOnly ? "/" : "/login");
  }, [hydrated, allowed, guestOnly, router]);

  return hydrated && allowed ? children : null;
}
