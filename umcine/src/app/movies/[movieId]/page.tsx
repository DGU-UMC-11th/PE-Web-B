import type { Metadata } from "next";
import { MovieDetailPage } from "../../../views/movies/movie-detail-page";

interface MovieDetailRouteProps {
  params: Promise<{ movieId: string }>;
}

export async function generateMetadata({ params }: MovieDetailRouteProps): Promise<Metadata> {
  const { movieId } = await params;
  return { title: `영화 #${movieId}` };
}

export default async function MovieDetailRoute({ params }: MovieDetailRouteProps) {
  const { movieId } = await params;
  return <MovieDetailPage movieId={movieId} />;
}
