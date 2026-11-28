import { MovieListPage } from "@/screens/movies/movie-list-page";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const { page } = await searchParams;
  const pageNumber = typeof page === "string" ? Number(page) : NaN;
  const currentPage = Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= 500
    ? pageNumber
    : 1;

  return <MovieListPage currentPage={currentPage} />;
}
