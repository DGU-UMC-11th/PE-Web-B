import MovieDetailPage from "../../../views/movies/movie-detail-page.tsx";

interface MovieDetailRouteProps {
  params: Promise<{ movieId: string }>;
}

// movies.$movieId.tsx → movies/[movieId]/page.tsx
// useParams 대신 서버에서 params를 받아 Client Component에 props로 넘겨요.
export default async function Page({ params }: MovieDetailRouteProps) {
  const { movieId } = await params;

  return <MovieDetailPage movieIdParam={movieId} />;
}
