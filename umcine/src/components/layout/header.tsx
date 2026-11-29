"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useHydrated } from "../../hooks/use-hydrated";
import { useMeQuery } from "../../hooks/use-me-query";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const navLinkClass =
  "text-sm leading-5 text-gray-600 no-underline underline-offset-4 hover:text-[#191b1f]";
const activeNavLinkClass = "font-semibold text-[#191b1f] underline";

export function Header() {
  const pathname = usePathname();
  const isMoviesActive = pathname === "/" || pathname.startsWith("/movies");
  const isSearchActive = pathname.startsWith("/search");
  const isMyActive = pathname.startsWith("/me");
  const hydrated = useHydrated();
  const storedToken = useAuthStore((state) => state.accessToken);
  const accessToken = hydrated ? storedToken : null;
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const meQuery = useMeQuery();
  const queryClient = useQueryClient();
  const router = useRouter();

  const handleLogout = () => {
    setAccessToken(null);
    // 내 정보·즐겨찾기·평점은 로그인한 사람 기준 데이터라 같이 비워요.
    queryClient.removeQueries({ queryKey: ["members", "me"] });
    queryClient.removeQueries({ queryKey: ["favorites"] });
    queryClient.removeQueries({ queryKey: ["ratings"] });
    router.push("/");
  };

  return (
    <header className="flex h-auto min-h-[104px] shrink-0 items-center border-b border-gray-200 bg-white py-3 sm:h-[76px] sm:min-h-0 sm:py-0 md:h-[90px]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center gap-y-3.5 px-4 sm:flex-nowrap sm:px-6 md:px-8 xl:px-20">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg tracking-[-0.6px] text-[#191b1f] no-underline sm:text-xl"
          aria-label="UMCine 홈"
        >
          <span className="grid size-8 place-items-center rounded-lg border-2 border-current">
            <img className="size-6" src="/icons/movie.svg" alt="" />
          </span>
          <strong className="font-extrabold">UMCine</strong>
        </Link>

        <nav
          className="order-3 flex w-full items-center gap-5 sm:order-none sm:ml-7 sm:w-auto md:ml-11 md:gap-8"
          aria-label="주 메뉴"
        >
          <Link
            href="/"
            className={cn(navLinkClass, isMoviesActive && activeNavLinkClass)}
            aria-current={isMoviesActive ? "page" : undefined}
          >
            영화
          </Link>
          <Link
            href="/search"
            className={cn(navLinkClass, isSearchActive && activeNavLinkClass)}
            aria-current={isSearchActive ? "page" : undefined}
          >
            검색
          </Link>
          <Link
            href="/me"
            className={cn(navLinkClass, isMyActive && activeNavLinkClass)}
            aria-current={isMyActive ? "page" : undefined}
          >
            내 정보
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/search"
            className="grid size-9 place-items-center rounded-lg border border-[#e0e4eb] bg-white sm:size-[42px]"
            aria-label="영화 검색"
          >
            <img className="size-[22px] opacity-65" src="/icons/search.svg" alt="" />
          </Link>
          {!accessToken ? (
            <Link
              href="/login"
              className="grid h-9 place-items-center rounded-md bg-blue-600 px-3.5 text-sm font-semibold text-white no-underline sm:h-10 sm:px-[18px]"
            >
              로그인
            </Link>
          ) : meQuery.isLoading ? (
            // 첫 조회 중에는 버튼 크기만큼 자리만 잡아둬요.
            <span className="h-9 w-24 animate-pulse rounded-md bg-gray-200 sm:h-10" />
          ) : (
            <>
              <Link
                href="/me"
                className="grid h-9 place-items-center rounded-md border border-[#e0e4eb] bg-white px-3.5 text-sm font-semibold text-[#191b1f] no-underline sm:h-10"
              >
                {meQuery.data ? `${meQuery.data.nickname}님` : "마이페이지"}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="h-9 rounded-md px-2 text-sm text-gray-500 hover:text-[#191b1f] sm:h-10"
              >
                로그아웃
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
