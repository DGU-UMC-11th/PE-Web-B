import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface ViewSettingsStore {
  cardSize: "small" | "large";
  toggleCardSize: () => void;
}

export const useViewSettingsStore = create<ViewSettingsStore>()(
  persist(
    (set) => ({
      cardSize: "small",
      toggleCardSize: () =>
        set((state) => ({
          cardSize: state.cardSize === "small" ? "large" : "small",
        })),
    }),
    {
      name: "umcine-view-settings",
      storage: createJSONStorage(() => localStorage),
      // 서버 렌더 결과와 첫 클라이언트 렌더를 맞추기 위해 복원을 미루고, Providers에서 직접 복원해요.
      skipHydration: true,
    },
  ),
);
