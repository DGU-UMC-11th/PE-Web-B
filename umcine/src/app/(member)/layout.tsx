import type { ReactNode } from "react";
import MemberLayout from "../../components/layout/member-layout.tsx";

// (member) 그룹의 공통 레이아웃이에요. 괄호 폴더는 URL에 포함되지 않아서 주소는 그대로 /me, /me/edit 예요.
// 로그인 확인은 localStorage 토큰이 필요해서 MemberLayout(Client Component)에서 해요.
export default function Layout({ children }: { children: ReactNode }) {
  return <MemberLayout>{children}</MemberLayout>;
}
