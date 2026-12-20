import type { Metadata } from "next";
import LoginPage from "../../views/auth/login-page.tsx";

export const metadata: Metadata = { title: "로그인" };

// 이미 로그인했는지는 localStorage의 토큰으로만 알 수 있어서 서버에서는 판단할 수 없어요.
// 그래서 기존 beforeLoad의 redirect는 LoginPage(Client Component) 안에서 처리해요.
export default function Page() {
  return <LoginPage />;
}
