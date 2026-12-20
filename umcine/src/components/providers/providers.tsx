"use client";

import { useEffect, useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useAuthStore } from "../../stores/auth-store.ts";

const ONE_MINUTE = 60 * 1000;

// QueryClient와 Devtools는 Context, useState를 쓰므로 Client Component에서만 만들 수 있어요.
// layout.tsx(Server Component)는 이 컴포넌트로 children을 감싸기만 해요.
export default function Providers({ children }: { children: ReactNode }) {
  // 모듈 최상단에서 만들면 서버에서는 모든 요청이 같은 캐시를 공유하게 돼요.
  // useState로 만들어서 요청(서버)·탭(브라우저)마다 하나씩만 생기게 해요.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: ONE_MINUTE } },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthHydrator />
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

// 브라우저에 마운트된 뒤에만 localStorage에서 토큰을 불러와요. (useEffect는 서버에서 실행되지 않아요)
function AuthHydrator() {
  useEffect(() => {
    void useAuthStore.persist.rehydrate();
  }, []);

  return null;
}
