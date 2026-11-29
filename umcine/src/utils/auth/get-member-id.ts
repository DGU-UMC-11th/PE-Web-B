// 내 정보 API에는 memberId가 없어서 토큰 payload의 sub(=memberId)를 읽어요.
// 서명 검증은 서버가 하고, 여기선 "내 평점 목록" 조회 주소를 만들 때만 써요.
export function getMemberIdFromToken(token: string | null): number | null {
  if (!token) return null;
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const memberId = Number(JSON.parse(json).sub);
    return Number.isInteger(memberId) && memberId > 0 ? memberId : null;
  } catch {
    return null;
  }
}
