import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 합니다
import { RatingService } from '../service/rating.service.js';
import { CreateRatingDto } from '../dto/create-rating.dto.js';
import { UpdateRatingDto } from '../dto/update-rating.dto.js';
import { AuthGuard } from '../guard/auth.guard.js';
import {
  MEMBER_NOT_FOUND_RESPONSE,
  UNAUTHORIZED_RESPONSE,
  VALIDATION_FAILED_RESPONSE,
  errorResponse,
} from '../swagger/responses.js';

const RATING_NOT_FOUND_RESPONSE = errorResponse(
  404,
  '평점을 찾을 수 없음',
  'RATING404_1',
  '해당 평점을 찾을 수 없습니다.',
);

const RATING_FORBIDDEN_RESPONSE = errorResponse(
  403,
  '다른 회원이 작성한 평점',
  'RATING403_1',
  '본인이 작성한 평점만 수정하거나 삭제할 수 있습니다.',
);

const RATING_EXAMPLE = {
  ratingId: 1,
  movieId: 550,
  score: 5,
  comment: '오랜 시간이 지나도 좋네요.',
  createdAt: '2026-09-13T21:00:00.000Z',
  updatedAt: '2026-09-13T21:00:00.000Z',
};

@ApiTags('평점')
@Controller()
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  // 5주차에 만든 유저별 평점 조회입니다. 공개 API라 AuthGuard를 붙이지 않습니다.
  @ApiOperation({
    summary: '유저별 평점 목록 조회',
    description:
      '특정 회원이 남긴 평점을 최신순으로 조회합니다. 누구나 볼 수 있는 공개 API라 토큰이 필요 없습니다. 다른 API와 달리 공통 응답 형식으로 감싸지 않고 평점 배열을 그대로 돌려줍니다.',
  })
  @ApiParam({ name: 'memberId', description: '조회할 회원의 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '평점 목록 조회 성공 (평점이 없으면 빈 배열)',
    schema: { example: [RATING_EXAMPLE] },
  })
  @ApiResponse(MEMBER_NOT_FOUND_RESPONSE)
  @Get('members/:memberId/ratings')
  getMemberRatings(@Param('memberId', ParseIntPipe) memberId: number) {
    return this.ratingService.getRatingsByMember(memberId);
  }

  // 경로에서 members/:memberId가 사라지고 memberId는 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 등록',
    description:
      '토큰의 주인인 회원이 영화 하나에 별점(1~5)과 후기를 남깁니다. 한 영화에는 한 번만 남길 수 있습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 201,
    description: '평점 등록 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON201',
        message: '평점을 등록했습니다.',
        result: RATING_EXAMPLE,
      },
    },
  })
  @ApiResponse(VALIDATION_FAILED_RESPONSE)
  @ApiResponse(UNAUTHORIZED_RESPONSE)
  @ApiResponse(
    errorResponse(
      409,
      '이미 이 영화에 평점을 남김',
      'RATING409_1',
      '이미 이 영화에 평점을 남기셨습니다.',
    ),
  )
  @Post('ratings')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Req() request: Request & { memberId?: number },
    @Body() dto: CreateRatingDto,
  ) {
    const memberId = request.memberId as number;

    const result = await this.ratingService.create(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '평점을 등록했습니다.',
      result,
    };
  }

  // 경로에서도 :memberId가 사라지고 Guard가 담아둔 값을 씁니다
  @ApiOperation({
    summary: '평점 수정',
    description:
      '내가 남긴 평점의 별점과 후기를 수정합니다. 다른 회원의 평점은 수정할 수 없습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({ name: 'ratingId', description: '수정할 평점의 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '평점 수정 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 수정했습니다.',
        result: { ...RATING_EXAMPLE, score: 4 },
      },
    },
  })
  @ApiResponse(VALIDATION_FAILED_RESPONSE)
  @ApiResponse(UNAUTHORIZED_RESPONSE)
  @ApiResponse(RATING_FORBIDDEN_RESPONSE)
  @ApiResponse(RATING_NOT_FOUND_RESPONSE)
  @Patch('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async update(
    @Req() request: Request & { memberId?: number },
    @Param('ratingId', ParseIntPipe) ratingId: number,
    @Body() dto: UpdateRatingDto,
  ) {
    const memberId = request.memberId as number;

    const result = await this.ratingService.update(memberId, ratingId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 수정했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '평점 삭제',
    description:
      '내가 남긴 평점을 삭제합니다. 다른 회원의 평점은 삭제할 수 없습니다. 삭제에 성공해도 공통 응답 형식을 지키기 위해 204가 아닌 200과 result: null을 돌려줍니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiParam({ name: 'ratingId', description: '삭제할 평점의 ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: '평점 삭제 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '평점을 삭제했습니다.',
        result: null,
      },
    },
  })
  @ApiResponse(UNAUTHORIZED_RESPONSE)
  @ApiResponse(RATING_FORBIDDEN_RESPONSE)
  @ApiResponse(RATING_NOT_FOUND_RESPONSE)
  @Delete('ratings/:ratingId')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  async delete(
    @Req() request: Request & { memberId?: number },
    @Param('ratingId', ParseIntPipe) ratingId: number,
  ) {
    const memberId = request.memberId as number;

    await this.ratingService.delete(memberId, ratingId);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '평점을 삭제했습니다.',
      result: null,
    };
  }
}
