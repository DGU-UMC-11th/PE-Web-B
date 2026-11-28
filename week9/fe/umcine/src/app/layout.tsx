import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { Providers } from "@/components/layout/providers";
import "../index.css";

export const metadata: Metadata = {
  title: "UMCine",
  description: "영화를 검색하고 관심 있는 영화를 저장해 보세요.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body className="flex min-h-svh flex-col">
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  );
}
