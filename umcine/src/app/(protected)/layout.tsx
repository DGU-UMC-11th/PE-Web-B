import type { ReactNode } from "react";
import { RequireAuth } from "../../components/auth/require-auth";

// (protected)는 주소에 안 붙는 Route Group. 이 아래 페이지는 로그인해야만 볼 수 있어요.
export default function ProtectedLayout({ children }: { children: ReactNode }) {
  return <RequireAuth>{children}</RequireAuth>;
}
