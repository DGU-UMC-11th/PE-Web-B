// Next.js는 NEXT_PUBLIC_으로 시작하는 환경 변수만 브라우저 번들에 넣어줘요.
// 빌드할 때 `process.env.NEXT_PUBLIC_...`라는 글자 그대로를 값으로 바꾸기 때문에
// 구조 분해(const { ... } = process.env)나 동적 키 접근을 쓰면 안 돼요.
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;

if(!tmdbApiBaseUrl || !tmdbAccessToken) {
    throw new Error("TMDB 환경 변수가 필요해요.");
}

export const env = {
    tmdbApiBaseUrl,
    tmdbAccessToken,
    // 회원 서버(Spring) 주소. .env.local의 NEXT_PUBLIC_API_BASE_URL에 http://localhost:8080을 넣어요.
    apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL || "",
};
