import { AuthGate } from "../../components/auth-gate";

// TanStack의 _auth 레이아웃 → route group. 로그인해야 들어갈 수 있는 페이지
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <AuthGate>{children}</AuthGate>;
}
