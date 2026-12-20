import MovieListPage from "../views/movies/movie-list-page.tsx";

// 라우트 파일(page.tsx)은 Server Component로 두고, 상호작용이 있는 화면은 Client Component로 그려요.
export default function HomePage() {
  return <MovieListPage />;
}
