import { Link } from "@tanstack/react-router";
import { useDeleteRatingMutation, useMyRatingsQuery } from "../../hooks/use-ratings";

export function MyRatings() {
  const ratingsQuery = useMyRatingsQuery();
  const deleteMutation = useDeleteRatingMutation();
  const ratings = ratingsQuery.data ?? [];

  return (
    <section className="w-full max-w-[560px] rounded-2xl border border-[#e0e4eb] bg-white px-6 py-8 sm:px-10">
      <h2 className="m-0 text-lg font-bold">내가 남긴 평점</h2>
      {ratingsQuery.isPending ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">불러오는 중이에요.</p>
      ) : ratingsQuery.isError ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">평점을 불러오지 못했어요.</p>
      ) : ratings.length === 0 ? (
        <p className="mt-4 mb-0 text-sm text-gray-500">아직 남긴 평점이 없어요.</p>
      ) : (
        <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-[#eef0f3] p-0">
          {ratings.map((rating) => (
            <li key={rating.ratingId} className="flex items-start gap-3 py-3">
              <div className="min-w-0 flex-1">
                <Link
                  to="/movies/$movieId"
                  params={{ movieId: String(rating.movieId) }}
                  className="text-sm font-semibold text-[#191b1f] no-underline hover:underline"
                >
                  영화 #{rating.movieId}
                </Link>
                <p className="m-0 mt-1 text-sm text-amber-500">{"★".repeat(rating.score)}{"☆".repeat(5 - rating.score)}</p>
                {rating.comment && <p className="m-0 mt-1 text-[13px] text-gray-600">{rating.comment}</p>}
              </div>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(rating.ratingId)}
                className="h-8 shrink-0 rounded-md border border-[#e0e4eb] px-2.5 text-xs font-semibold text-gray-600 disabled:opacity-50"
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
