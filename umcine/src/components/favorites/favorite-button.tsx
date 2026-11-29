import { useNavigate } from "@tanstack/react-router";
import { useFavoriteStatusQuery, useToggleFavoriteMutation } from "../../hooks/use-favorites";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

// 4주차 로컬 북마크(zustand) 대신 서버 즐겨찾기 API로 상태를 가져와요.
export function FavoriteButton({ movieId, title, className }: { movieId: number; title: string; className?: string }) {
  const accessToken = useAuthStore((state) => state.accessToken);
  const navigate = useNavigate();
  const statusQuery = useFavoriteStatusQuery(movieId);
  const toggleMutation = useToggleFavoriteMutation(movieId);
  const isFavorite = statusQuery.data ?? false;

  const handleClick = () => {
    if (!accessToken) {
      alert("로그인 후 즐겨찾기할 수 있어요.");
      navigate({ to: "/login" });
      return;
    }
    toggleMutation.mutate(isFavorite);
  };

  return (
    <button
      type="button"
      aria-label={`${title} 즐겨찾기 ${isFavorite ? "해제" : "추가"}`}
      aria-pressed={isFavorite}
      disabled={toggleMutation.isPending || (Boolean(accessToken) && statusQuery.isPending)}
      onClick={handleClick}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-white disabled:opacity-60",
        isFavorite ? "bg-blue-800" : "bg-blue-600 hover:bg-blue-700",
        className,
      )}
    >
      <img className="size-4 invert" src={isFavorite ? "/icons/bookmark.svg" : "/icons/bookmark-outline.svg"} alt="" />
      {toggleMutation.isPending ? "처리 중" : isFavorite ? "즐겨찾기 해제" : "즐겨찾기 추가"}
    </button>
  );
}
