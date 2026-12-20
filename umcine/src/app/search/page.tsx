import type { Metadata } from "next";
import SearchPage from "../../views/movies/search-page.tsx";

export const metadata: Metadata = { title: "영화 검색" };

interface SearchRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

// TanStack Router의 validateSearch를 대신해요.
// 서버에서 쿼리스트링을 읽고 검사한 뒤, 문자열일 때만 query로 넘겨요. (?query=a&query=b처럼 배열이면 무시해요)
export default async function Page({ searchParams }: SearchRouteProps) {
  const { query } = await searchParams;

  return <SearchPage query={typeof query === "string" ? query : ""} />;
}
