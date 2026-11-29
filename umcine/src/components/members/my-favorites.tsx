import { useQueries } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { useFavoritesQuery, useToggleFavoriteMutation } from "../../hooks/use-favorites";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";
import { MoviePoster } from "../movies/movie-poster";

// 서버는 movieId만 저장하니까 제목·포스터는 TMDB 상세를 영화별로 따로 받아와요.
// 상세 페이지와 같은 key라 이미 본 영화는 캐시를 그대로 써요.
export function MyFavorites() {
  const favoritesQuery = useFavoritesQuery();
  const favorites = favoritesQuery.data ?? [];
  const movieQueries = useQueries({
    queries: favorites.map((favorite) => ({
      queryKey: ["movies", "detail", favorite.movieId],
      queryFn: () => getMovieDetail(favorite.movieId),
      staleTime: 30 * 1000,
    })),
  });

  return (
    <section className="w-full max-w-[560px] rounded-2xl border border-[#e0e4eb] bg-white px-6 py-8 sm:px-10">
      <h2 className="m-0 text-lg font-bold">즐겨찾기한 영화 {favorites.length > 0 && <span className="text-blue-600">{favorites.length}</span>}</h2>
      {favoritesQuery.isPending ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">불러오는 중이에요.</p>
      ) : favoritesQuery.isError ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">즐겨찾기를 불러오지 못했어요.</p>
      ) : favorites.length === 0 ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">아직 즐겨찾기한 영화가 없어요.</p>
      ) : (
        <ul className="m-0 mt-4 flex list-none flex-col gap-3 p-0">
          {favorites.map((favorite, index) => (
            <FavoriteRow
              key={favorite.favoriteId}
              movieId={favorite.movieId}
              title={movieQueries[index]?.data?.title}
              posterPath={movieQueries[index]?.data?.poster_path ?? null}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function FavoriteRow({ movieId, title, posterPath }: { movieId: number; title?: string; posterPath: string | null }) {
  const toggleMutation = useToggleFavoriteMutation(movieId);
  return (
    <li className="flex items-center gap-3">
      <MoviePoster className="block aspect-[2/3] w-12 shrink-0 rounded-md" src={getTmdbPosterUrl(posterPath)} alt="" />
      <Link
        to="/movies/$movieId"
        params={{ movieId: String(movieId) }}
        className="min-w-0 flex-1 truncate text-sm font-semibold text-[#191b1f] no-underline hover:underline"
      >
        {title ?? `영화 #${movieId}`}
      </Link>
      <button
        type="button"
        disabled={toggleMutation.isPending}
        onClick={() => toggleMutation.mutate(true)}
        className="h-8 shrink-0 rounded-md border border-[#e0e4eb] px-2.5 text-xs font-semibold text-gray-600 disabled:opacity-50"
      >
        해제
      </button>
    </li>
  );
}
