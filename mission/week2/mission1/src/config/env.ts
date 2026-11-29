// Next.js는 NEXT_PUBLIC_으로 시작하는 값만 브라우저 번들에 넣어요.
// 빌드할 때 문자열로 바뀌므로 process.env.NEXT_PUBLIC_... 형태 그대로 적어야 해요.
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error("TMDB 환경 변수가 필요해요.");
}

export const env = {
  tmdbApiBaseUrl,
  tmdbAccessToken,
  // 회원 서버 주소 (.env.local의 NEXT_PUBLIC_API_BASE_URL)
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};
