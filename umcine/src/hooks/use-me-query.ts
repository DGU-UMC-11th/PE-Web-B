import { useQuery } from "@tanstack/react-query";
import { getMe } from "../api/members/me";
import { useAuthStore } from "../stores/auth-store";

export function useMeQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    // 토큰이 있을 때만 요청
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    // 401로 토큰을 지운 뒤 같은 요청을 다시 보내지 않게
    retry: false,
  });
}
