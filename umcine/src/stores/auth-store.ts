import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// 토큰만 클라이언트 상태로 들고 있고, 회원 정보(닉네임 등)는 서버 상태라 query 캐시에서 관리해요.
interface AuthStore {
  accessToken: string | null;
  setAccessToken: (accessToken: string | null) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      setAccessToken: (accessToken) => set({ accessToken }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);
