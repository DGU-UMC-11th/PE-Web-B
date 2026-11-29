import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { queryKeys } from "../api/query-keys";
import { useAuthStore } from "../stores/auth-store";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  return () => {
    // Next.js의 router.push는 이동이 끝날 때까지 기다릴 수 없어요.
    // 대신 logout()으로 "직접 로그아웃했다"는 표시를 남겨, ProtectedLayout이 /login 대신 홈으로 보내게 해요.
    logout();
    router.push("/");
    queryClient.removeQueries({ queryKey: queryKeys.me });
    queryClient.removeQueries({ queryKey: queryKeys.favorites.all });
    queryClient.removeQueries({ queryKey: queryKeys.ratings.all });
  };
}
