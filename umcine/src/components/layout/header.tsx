"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../api/members/me";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { label: "영화", href: "/" },
  { label: "검색", href: "/search" },
] as const;

export function Header() {
  const pathname = usePathname();
  const accessToken = useAuthStore((state) => state.accessToken);
  const meQuery = useQuery({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled: Boolean(accessToken),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  return (
    <header className="flex items-center justify-between border-b border-[#e3e6eb] bg-white px-20 py-6">
      <div className="flex items-center gap-[42px]">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#17191e]">
            <img src="/icons/movie.svg" alt="" width={24} height={24} />
          </span>
          <span className="text-xl font-black tracking-[-0.7px] text-[#17191e]">
            UMCine
          </span>
        </Link>
        <nav aria-label="주요 메뉴">
          <ul className="flex items-center gap-[30px]">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "text-sm font-bold",
                      isActive ? "text-[#17191e] underline" : "text-[#606774]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          href="/search"
          aria-label="영화 검색"
          className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-[#e3e6eb] bg-white"
        >
          <img src="/icons/search.svg" alt="" width={24} height={24} />
        </Link>
        <button
          type="button"
          className="h-[42px] rounded-lg border border-white bg-blue-600 px-4 text-sm font-extrabold text-white"
        >
          {!accessToken ? (
            <Link href="/login">로그인</Link>
          ) : meQuery.isLoading ? (
            <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
          ) : (
            <Link href="/me">마이페이지</Link>
          )}
        </button>
      </div>
    </header>
  );
}
