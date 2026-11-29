"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "../../api/members/me";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const navClass = "text-sm text-gray-600";
const activeClass = "font-bold text-ink underline underline-offset-4";

export default function Header() {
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
        <header className="border-b border-gray-200 bg-white">
            <div className="mx-auto flex h-16 max-w-[1170px] items-center gap-8">
                <Link href="/" className="flex items-center gap-2 text-lg font-extrabold">
                    <img src="/icons/movie.svg" alt="" className="size-8 rounded-lg border-2 border-ink p-0.5" />
                    UMCine
                </Link>
                <nav className="flex flex-1 items-center gap-6">
                    <Link href="/" className={cn(navClass, pathname === "/" && activeClass)}>영화</Link>
                    <Link href="/search" className={cn(navClass, pathname.startsWith("/search") && activeClass)}>검색</Link>
                    {/* placeholder: 라우트 없음 */}
                    <button type="button" className={navClass}>내 정보</button>
                </nav>
                <Link href="/search" aria-label="검색" className="rounded-lg border border-gray-200 p-2">
                    <img src="/icons/search.svg" alt="" className="size-5" />
                </Link>
                {!accessToken ? (
                    <Link href="/login" className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">로그인</Link>
                ) : meQuery.isLoading ? (
                    <span className="h-10 w-24 animate-pulse rounded-lg bg-gray-200" />
                ) : (
                    <Link href="/my" className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white">마이페이지</Link>
                )}
            </div>
        </header>
    );
}
