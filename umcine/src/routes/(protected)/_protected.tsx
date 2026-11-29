import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useAuthStore } from "../../stores/auth-store";

// (protected) 폴더는 주소에 안 붙는 Route Group, _protected는 주소 없이 감싸기만 하는 Layout Route.
// 이 아래 페이지(마이페이지·내 정보 수정)는 로그인해야만 들어갈 수 있어요.
export const Route = createFileRoute("/(protected)/_protected")({
  beforeLoad: () => {
    if (!useAuthStore.getState().accessToken) {
      throw redirect({ to: "/login" });
    }
  },
  component: () => <Outlet />,
});
