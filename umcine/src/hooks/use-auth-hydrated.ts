import { useSyncExternalStore } from "react";
import { useAuthStore } from "../stores/auth-store";

// 토큰 복원(localStorage → store)이 끝났는지 알려줘요.
// 복원 전에는 토큰이 없는 것처럼 보이므로, 접근 제한 판단은 이 값이 true가 된 뒤에 해요.
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onChange) => useAuthStore.persist.onFinishHydration(onChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
