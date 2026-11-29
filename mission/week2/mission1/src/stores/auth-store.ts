import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  // 로그아웃 버튼으로 비웠는지(true), 401 등으로 비워졌는지(false) 구분해요.
  isLoggedOut: boolean;
  setAccessToken: (accessToken: string | null) => void;
  logout: () => void;
}

// 서버에는 localStorage가 없어요. 저장소를 만들지 못하면 persist가 .persist API를 붙이지 않아
// useAuthStore.persist가 undefined가 되므로, 서버에서는 아무것도 저장하지 않는 저장소를 대신 써요.
const serverStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      isLoggedOut: false,
      setAccessToken: (accessToken) => set({ accessToken, isLoggedOut: false }),
      logout: () => set({ accessToken: null, isLoggedOut: true }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? serverStorage : localStorage,
      ),
      partialize: (state) => ({ accessToken: state.accessToken }),
      // 서버에는 localStorage가 없어 토큰이 항상 null이에요.
      // 첫 렌더에서 바로 복원하면 서버 HTML과 달라지므로(hydration 오류),
      // 자동 복원을 끄고 하이드레이션이 끝난 뒤 Providers에서 rehydrate()를 호출해요.
      skipHydration: true,
    },
  ),
);

/** localStorage에서 토큰 복원을 마쳤는지 알려 줘요. 서버와 첫 렌더에서는 false예요. */
export function useAuthHydrated() {
  return useSyncExternalStore(
    useAuthStore.persist.onFinishHydration,
    useAuthStore.persist.hasHydrated,
    () => false,
  );
}
