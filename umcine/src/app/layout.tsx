import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "../components/layout/footer.tsx";
import Header from "../components/layout/header.tsx";
import Providers from "../components/providers/providers.tsx";
import "./globals.css";

// TanStack Router의 __root.tsx와 Vite의 index.html 역할을 함께 맡는 루트 레이아웃이에요.
// Server Component라서 브라우저 API나 hook을 쓰지 않고, 상태가 필요한 부분은 Client Component에 맡겨요.
export const metadata: Metadata = {
  title: {
    default: "UMCine",
    template: "%s | UMCine",
  },
  description: "TMDB 영화 목록, 검색, 즐겨찾기, 평점을 제공하는 UMCine",
  icons: { icon: "/movie-icons/movie.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Providers>
          <Header />
          <main className="flex w-full flex-1 flex-col">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
