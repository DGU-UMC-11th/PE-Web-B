"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState, type ReactNode } from "react";
import { useAuthStore } from "../stores/auth-store";

const ONE_MINUTE = 60 * 1000;

/** 브라우저 상태가 필요한 Provider를 모아 둔 Client Component */
export function Providers({ children }: { children: ReactNode }) {
  // 모듈 최상단에서 만들면 서버에서 여러 요청이 같은 캐시를 공유하므로,
  // 컴포넌트마다 한 번만 만들도록 useState 초기화 함수에서 생성해요.
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: ONE_MINUTE } } }),
  );

  // 하이드레이션이 끝난 뒤 localStorage의 토큰을 복원해요. (useEffect는 브라우저에서만 실행돼요.)
  useEffect(() => {
    void useAuthStore.persist.rehydrate();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
