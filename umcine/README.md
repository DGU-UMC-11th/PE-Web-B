# UMCine

TMDB API로 영화 목록·검색·상세를 보여주고, 회원 서버(Spring)와 연동해 로그인·즐겨찾기·평점을 제공하는 Next.js(App Router) 프로젝트예요.

## 실행

```bash
pnpm install
pnpm dev      # http://localhost:3000
pnpm build    # 프로덕션 빌드
pnpm start    # 빌드 결과 실행
```

## 환경 변수 (`.env.local`)

브라우저에서 쓰는 값이라 모두 `NEXT_PUBLIC_` 접두사가 필요해요. (Vite의 `VITE_` 접두사를 대신해요)

```
NEXT_PUBLIC_TMDB_API_BASE_URL=
NEXT_PUBLIC_TMDB_ACCESS_TOKEN=
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## 폴더 구조

- `src/app` — 라우트(Server Component). `page.tsx`, `layout.tsx`, `not-found.tsx`
- `src/views` — 각 페이지 화면(Client Component). Next.js가 `src/pages`를 Pages Router로 인식하므로 이름을 바꿨어요.
- `src/components` — 공통 컴포넌트. `providers/`에 React Query Provider가 있어요.
- `src/api`, `src/hooks`, `src/stores`, `src/utils` — API 요청, React Query hook, Zustand store, 유틸

## TanStack Router → Next.js 대응표

| TanStack Router | Next.js |
| --- | --- |
| `src/routes/__root.tsx` + `index.html` + `main.tsx` | `src/app/layout.tsx` |
| `routes/movies.$movieId.tsx` | `app/movies/[movieId]/page.tsx` |
| `routes/(member)/route.tsx` + `<Outlet />` | `app/(member)/layout.tsx` + `children` |
| `notFoundComponent` | `app/not-found.tsx` |
| `<Link to="/me">` | `<Link href="/me">` (`next/link`) |
| `useNavigate()` | `useRouter().push()` (`next/navigation`) |
| `useRouterState().location.pathname` | `usePathname()` |
| `useParams({ from })` | 페이지의 `params` prop |
| `validateSearch` + `useSearch` | 페이지의 `searchParams` prop |
| `beforeLoad` + `redirect` | 로그인 페이지에서 `useEffect` + `router.replace` (토큰이 localStorage에 있어서 서버에서 판단 불가) |
