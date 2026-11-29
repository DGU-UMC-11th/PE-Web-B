import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailStatus, MovieDetailPage } from "../../../screens/movies/movie-detail-page";

export const metadata: Metadata = {
  title: "영화 상세",
  description: "영화 줄거리와 정보를 확인하고 즐겨찾기와 평점을 남겨요.",
};

// movieId는 요청한 주소에 따라 달라서 빌드할 때 알 수 없어요.
// useParams가 값을 기다리는 동안 보여 줄 화면을 Suspense로 지정해요.
export default function Page() {
  return (
    <Suspense fallback={<DetailStatus>영화 정보를 불러오는 중이에요.</DetailStatus>}>
      <MovieDetailPage />
    </Suspense>
  );
}
