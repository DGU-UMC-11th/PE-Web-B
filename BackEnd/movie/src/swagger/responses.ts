import type { ApiResponseOptions } from '@nestjs/swagger';

// 실패 응답은 모두 { isSuccess, code, message, result } 형식이라, 예시를 만드는 일을 한곳으로 모았습니다.
export function errorResponse(
  status: number,
  description: string,
  code: string,
  message: string,
): ApiResponseOptions {
  return {
    status,
    description,
    schema: {
      example: { isSuccess: false, code, message, result: null },
    },
  };
}

// 토큰이 필요한 모든 API가 공통으로 낼 수 있는 실패입니다.
export const UNAUTHORIZED_RESPONSE = errorResponse(
  401,
  '토큰이 없거나(AUTH401_2) 유효하지 않거나(AUTH401_3) 만료됨(AUTH401_4)',
  'AUTH401_2',
  '로그인이 필요한 요청입니다.',
);

// 요청 바디가 검증 규칙을 통과하지 못했을 때입니다. message에는 어긋난 규칙의 안내가 담깁니다.
export const VALIDATION_FAILED_RESPONSE = errorResponse(
  400,
  '요청 값이 검증 규칙을 통과하지 못함',
  'COMMON400',
  '별점은 1점 이상이어야 합니다.',
);

export const MEMBER_NOT_FOUND_RESPONSE = errorResponse(
  404,
  '회원을 찾을 수 없음',
  'MEMBER404_1',
  '해당 회원을 찾을 수 없습니다.',
);
