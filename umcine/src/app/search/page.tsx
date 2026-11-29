import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "../../views/movies/search-page";

export const metadata: Metadata = { title: "영화 검색" };

// useSearchParams를 쓰는 화면은 Suspense로 감싸야 빌드 때 정적으로 만들 수 있어요.
export default function SearchRoute() {
  return (
    <Suspense>
      <SearchPage />
    </Suspense>
  );
}
