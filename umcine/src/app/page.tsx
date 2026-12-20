import MovieListPage from "../views/movies/movie-list-page";
import { parsePage } from "../utils/movies/page";

export default async function Page({ searchParams }: PageProps<"/">) {
  const { page } = await searchParams;
  return <MovieListPage page={parsePage(page) ?? 1} />;
}
