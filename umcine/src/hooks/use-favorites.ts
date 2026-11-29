import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addFavorite, getFavorites, getFavoriteStatus, removeFavorite } from "../api/favorites/favorites";
import { useAuthStore } from "../stores/auth-store";

export const favoriteKeys = {
  all: ["favorites"] as const,
  list: () => [...favoriteKeys.all, "list"] as const,
  status: (movieId: number) => [...favoriteKeys.all, "status", movieId] as const,
};

export function useFavoritesQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery({
    queryKey: favoriteKeys.list(),
    queryFn: getFavorites,
    enabled: Boolean(accessToken),
    retry: false,
  });
}

export function useFavoriteStatusQuery(movieId: number) {
  const accessToken = useAuthStore((state) => state.accessToken);
  return useQuery({
    queryKey: favoriteKeys.status(movieId),
    queryFn: () => getFavoriteStatus(movieId),
    enabled: Boolean(accessToken),
    retry: false,
  });
}

export function useToggleFavoriteMutation(movieId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (isFavorite: boolean) => {
      // 지금 즐겨찾기 상태면 DELETE, 아니면 POST
      if (isFavorite) await removeFavorite(movieId);
      else await addFavorite(movieId);
    },
    onSuccess: (_, wasFavorite) => {
      // 상세 버튼은 결과를 알고 있으니 바로 바꾸고(setQueryData),
      queryClient.setQueryData(favoriteKeys.status(movieId), !wasFavorite);
      // 마이페이지 목록은 순서·favoriteId가 서버에서 정해지니 다시 받아요(invalidate).
      queryClient.invalidateQueries({ queryKey: favoriteKeys.list() });
    },
    onError: () => {
      alert("즐겨찾기 변경에 실패했어요. 다시 시도해 주세요.");
    },
  });
}
