import {useSyncExternalStore} from "react";
import {create} from "zustand";
import {createJSONStorage, persist} from "zustand/middleware";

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
            // 함수로 넘겨서 localStorage를 실제로 쓸 때(브라우저)만 접근해요.
            // 서버에는 localStorage가 없어서 바로 접근하면 ReferenceError가 나요.
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ accessToken: state.accessToken }),
            // 서버 HTML에는 토큰이 없으므로(null) 브라우저도 첫 렌더링은 null로 맞춰야
            // hydration 불일치가 나지 않아요. 저장된 토큰은 마운트 후 AuthHydrator에서 불러와요.
            skipHydration: true,
        }
    )
);

// localStorage에서 토큰을 다 불러왔는지 알려줘요.
// 불러오기 전에는 "로그인 안 됨"과 "아직 모름"을 구분할 수 없어서, 이 값으로 로딩 상태를 보여줘요.
export function useAuthHydrated() {
    return useSyncExternalStore(
        (onChange) => useAuthStore.persist.onFinishHydration(onChange),
        () => useAuthStore.persist.hasHydrated(),
        // 서버 렌더링과 hydration 중에는 항상 false예요.
        () => false,
    );
}
