import { SearchPage } from "@/views/movies/search-page";

interface SearchRouteProps {
  searchParams: Promise<{ query?: string | string[] }>;
}

export default async function SearchRoute({ searchParams }: SearchRouteProps) {
  const { query } = await searchParams;

  // 문자열이 아닌 값(?query=a&query=b)은 검색어 없음으로 취급해요.
  return <SearchPage query={typeof query === "string" ? query : undefined} />;
}
