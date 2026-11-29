import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// 서버 렌더링 + 첫 hydration 때는 false, localStorage 토큰 때문에 hydration 불일치 막으려고 씀
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
