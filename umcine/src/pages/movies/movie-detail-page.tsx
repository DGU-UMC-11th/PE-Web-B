import { FavoriteButton } from "../../components/favorites/favorite-button";
import { Link, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import type { Rating } from "../../api/ratings/ratings";
import { useAuthStore } from "../../stores/auth-store";
import {
  useCreateRatingMutation,
  useDeleteRatingMutation,
  useMyRatingsQuery,
  useUpdateRatingMutation,
} from "../../hooks/use-ratings";
import { useQuery } from "@tanstack/react-query";
import { getMovieDetail } from "../../api/movies/get-movie-detail";
import { MoviePoster } from "../../components/movies/movie-poster";
import { StatusMessage } from "../../components/status-message";
import type { TmdbMovieDetail } from "../../api/movies/models";
import { cn } from "../../utils/cn";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import { getTmdbBackdropUrl, getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

// 148 → "2시간 28분"
function formatRuntime(runtime: number | null) {
  if (runtime === null) return "상영 시간 정보가 없어요.";

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  return hours > 0 ? `${hours}시간 ${minutes}분` : `${minutes}분`;
}

const containerClass = "mx-auto w-full max-w-[1440px] px-4 sm:px-6 md:px-8 xl:px-20";

export function MovieDetailPage() {
  const { movieId } = useParams({ from: "/movies/$movieId" });
  const parsedMovieId = Number(movieId);
  const isValidMovieId = Number.isInteger(parsedMovieId) && parsedMovieId > 0;

  // 영화 ID를 key에 넣어서 영화마다 캐시를 따로 저장해요. 상세는 30초만 fresh로 둬요.
  const movieDetailQuery = useQuery({
    queryKey: ["movies", "detail", parsedMovieId],
    queryFn: () => getMovieDetail(parsedMovieId),
    enabled: isValidMovieId,
    staleTime: 30 * 1000,
  });

  if (!isValidMovieId) {
    return <StatusMessage className={cn(containerClass, "flex-1 py-24")} message="올바르지 않은 영화 번호예요." />;
  }

  if (movieDetailQuery.isPending) {
    return <StatusMessage className={cn(containerClass, "flex-1 py-24")} message="영화 정보를 불러오는 중이에요." />;
  }

  if (movieDetailQuery.isError) {
    return (
      <StatusMessage
        className={cn(containerClass, "flex-1 py-24")}
        message={getMovieDetailErrorMessage(movieDetailQuery.error)}
      />
    );
  }

  // 다른 영화로 이동하면 key가 바뀌어 평점·후기 상태가 새로 시작돼요.
  return <MovieDetail key={movieDetailQuery.data.id} movie={movieDetailQuery.data} />;
}

function MovieDetail({ movie }: { movie: TmdbMovieDetail }) {
  const backdropUrl = getTmdbBackdropUrl(movie.backdrop_path);
  const genres = movie.genres.map((genre) => genre.name).join(", ");
  const myRatingsQuery = useMyRatingsQuery();
  // GET /members/{memberId}/ratings 결과에서 이 영화에 남긴 내 평점을 찾아요.
  const myRating = myRatingsQuery.data?.find((item) => item.movieId === movie.id);

  return (
    <main className="flex-1">
      <section className="relative h-[300px] overflow-hidden bg-[#191b1f] md:h-[360px]">
        {backdropUrl ? (
          <img
            className="absolute inset-0 size-full object-cover"
            src={backdropUrl}
            alt=""
            aria-hidden="true"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-gray-500 text-sm text-gray-200">
            이미지 없음
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className={cn(containerClass, "relative flex h-full flex-col py-6 text-white md:py-8")}>
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-white no-underline hover:underline"
          >
            <img className="size-4 invert" src="/icons/chevron-left.svg" alt="" />
            영화 목록
          </Link>

          <div className="mt-auto">
            <h1 className="m-0 text-3xl leading-tight font-bold tracking-[-1.2px] md:text-[40px]">
              {movie.title}
            </h1>
            <p className="mt-1 mb-0 text-sm text-white/80">{movie.original_title}</p>
            <p className="mt-2 mb-0 text-xs font-semibold text-white/90 md:text-sm">
              {[movie.release_date, genres, formatRuntime(movie.runtime)].filter(Boolean).join("  ·  ")}
            </p>
          </div>
        </div>
      </section>

      <div className={cn(containerClass, "flex flex-col gap-10 pt-6 pb-16 lg:flex-row lg:gap-8 md:pb-24")}>
        <div className="flex flex-1 flex-col gap-6 sm:flex-row">
          <MoviePoster
            className="block aspect-[200/288] w-40 shrink-0 rounded-[10px] shadow-lg sm:w-[200px]"
            src={getTmdbPosterUrl(movie.poster_path)}
            alt={`${movie.title} 포스터`}
          />
          <div className="min-w-0">
            {movie.tagline && <h2 className="m-0 text-lg font-bold tracking-[-0.5px]">{movie.tagline}</h2>}
            <p className="mt-3 mb-0 text-[13px] leading-6 text-gray-600">{movie.overview || "줄거리 정보가 없어요."}</p>
            <FavoriteButton movieId={movie.id} title={movie.title} className="mt-4" />
          </div>
        </div>

        {/* 내 평점을 불러오면 key가 바뀌어서 폼이 저장된 값으로 다시 시작돼요. */}
        <RatingPanel key={myRating?.ratingId ?? "new"} movieId={movie.id} myRating={myRating} />
      </div>
    </main>
  );
}

function RatingPanel({ movieId, myRating }: { movieId: number; myRating?: Rating }) {
  const [rating, setRating] = useState(myRating?.score ?? 0);
  const [review, setReview] = useState(myRating?.comment ?? "");
  const accessToken = useAuthStore((state) => state.accessToken);
  const navigate = useNavigate();
  const createMutation = useCreateRatingMutation();
  const updateMutation = useUpdateRatingMutation();
  const deleteMutation = useDeleteRatingMutation();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const handleSave = () => {
    if (!accessToken) {
      alert("로그인 후 평점을 남길 수 있어요.");
      navigate({ to: "/login" });
      return;
    }
    const body = { score: rating, comment: review.trim() };
    // 이미 남긴 평점이 있으면 PATCH, 없으면 POST
    if (myRating) updateMutation.mutate({ ratingId: myRating.ratingId, body });
    else createMutation.mutate({ movieId, ...body });
  };

  return (
    <aside className="w-full border-gray-200 lg:w-[328px] lg:shrink-0 lg:border-l lg:pl-8">
          <h2 className="m-0 text-lg font-bold">내 평점</h2>
          <p className="mt-1 mb-3 text-xs text-gray-400">별점은 필수, 후기는 선택이에요.</p>

          <div className="flex gap-1.5" role="radiogroup" aria-label="별점">
            {[1, 2, 3, 4, 5].map((score) => (
              <button
                key={score}
                type="button"
                role="radio"
                aria-checked={rating === score}
                aria-label={`${score}점`}
                className={cn(
                  "grid size-8 place-items-center rounded-md border bg-white",
                  score <= rating ? "border-amber-400" : "border-gray-200",
                )}
                onClick={() => setRating(score)}
              >
                <img
                  className="size-5"
                  src={score <= rating ? "/icons/star.svg" : "/icons/star-outline.svg"}
                  alt=""
                />
              </button>
            ))}
          </div>

          <textarea
            className="mt-3 block h-[100px] w-full resize-none rounded-lg border border-gray-200 bg-white p-3 text-[13px] outline-none placeholder:text-gray-400 focus:border-gray-400"
            placeholder="영화를 보고 느낀 점을 남겨보세요."
            value={review}
            onChange={(event) => setReview(event.target.value)}
          />

          <button
            type="button"
            disabled={rating === 0 || isSaving}
            onClick={handleSave}
            className="mt-3 h-10 w-full rounded-md bg-[#191b1f] text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSaving ? "저장 중" : myRating ? "평점 수정" : "평점 저장"}
          </button>
          {myRating && (
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(myRating.ratingId)}
              className="mt-2 h-10 w-full rounded-md border border-gray-200 bg-white text-sm font-semibold text-gray-600 disabled:opacity-50"
            >
              평점 삭제
            </button>
          )}
    </aside>
  );
}
