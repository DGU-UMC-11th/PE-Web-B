import type { ReactNode } from "react";
import { ProtectedLayout } from "../../components/layout/protected-layout";

/**
 * (protected) 라우트 그룹의 공통 레이아웃.
 * 그룹 이름은 주소에 포함되지 않으므로 하위 페이지는 /me, /me/edit 그대로예요.
 */
export default function Layout({ children }: { children: ReactNode }) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
