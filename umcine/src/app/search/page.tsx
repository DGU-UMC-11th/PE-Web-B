import { SearchPage } from "../../views/movies/search-page";
import { parsePage } from "../../utils/movies/page";

export default async function Page({ searchParams }: PageProps<"/search">) {
  const { query, page } = await searchParams;
  return <SearchPage query={typeof query === "string" ? query : undefined} page={parsePage(page) ?? 1} />;
}
