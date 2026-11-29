"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuthHydrated, useAuthStore } from "../../stores/auth-store";

/**
 * 로그인 후에만 볼 수 있는 페이지들의 공통 레이아웃.
 * 토큰이 localStorage에 있어 서버에서는 확인할 수 없으므로, 브라우저에서 복원한 뒤 검사해요.
 */
export function ProtectedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const isHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const isLoggedOut = useAuthStore((state) => state.isLoggedOut);

  useEffect(() => {
    if (!isHydrated || accessToken) return;
    // 로그아웃했다면 홈으로, 처음부터 토큰이 없거나 401로 비워졌다면 로그인으로 보내요.
    router.replace(isLoggedOut ? "/" : "/login");
  }, [isHydrated, accessToken, isLoggedOut, router]);

  if (!isHydrated || !accessToken) return null;

  return children;
}
