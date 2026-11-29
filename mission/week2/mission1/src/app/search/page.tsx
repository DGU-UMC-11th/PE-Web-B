import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchPage } from "../../screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
  description: "제목으로 영화를 검색해요.",
};

// SearchPage는 useSearchParams로 검색어를 읽어요.
// 검색어는 요청이 와야 알 수 있으므로 Suspense 안에 두어 나머지 화면은 미리 만들어 둬요.
export default function Page() {
  return (
    <Suspense fallback={null}>
      <SearchPage />
    </Suspense>
  );
}
