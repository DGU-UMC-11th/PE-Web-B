// src/controller/rating.controller.ts
import {
    Body, Controller, DefaultValuePipe, Delete, Get, HttpCode, HttpStatus,
    Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { CreateRatingDto } from "../dto/create-rating.dto.js";
import { UpdateRatingDto } from "../dto/update-rating.dto.js";
import { RatingService } from "../service/rating.service.js";
import { AuthGuard } from "../guard/auth.guard.js";

type AuthRequest = Request & { memberId?: number };

const UNAUTHORIZED = { status: 401, description: "토큰이 없거나 유효하지 않음 (AUTH401_2)" };
const FORBIDDEN = { status: 403, description: "본인이 작성한 평점이 아님 (RATING403_1)" };
const NOT_FOUND = { status: 404, description: "평점이 없음 (RATING404_1)" };

// @Controller("members") → @Controller(): 이제 /ratings 로도 나가야 하므로 접두사를 비웁니다
@ApiTags("평점")
@Controller()
export class RatingController {
    constructor(private readonly ratingService: RatingService) {}

    // 공개 API라 AuthGuard 없음
    @ApiOperation({ summary: "유저별 평점 조회", description: "특정 회원이 남긴 평점을 최신순으로 페이지 단위 조회합니다. 누구나 볼 수 있는 공개 API입니다. (토큰 불필요)" })
    @ApiQuery({ name: "page", required: false, example: 0, description: "0부터 시작하는 페이지 번호" })
    @ApiQuery({ name: "size", required: false, example: 10, description: "페이지 크기 (1~100)" })
    @ApiResponse({ status: 200, description: "조회 성공" })
    @ApiResponse({ status: 404, description: "회원이 없음 (MEMBER404_1)" })
    @Get("members/:memberId/ratings")
    getMemberRatings(
        @Param("memberId", ParseIntPipe) memberId: number,
        @Query("page", new DefaultValuePipe(0), ParseIntPipe) page: number,
        @Query("size", new DefaultValuePipe(10), ParseIntPipe) size: number,
    ) {
        return this.ratingService.getRatingsByMember(memberId, page, size);
    }

    // memberId는 URL이 아니라 Guard가 토큰에서 꺼내 담아둔 값을 씁니다
    @ApiOperation({ summary: "평점 등록", description: "토큰의 주인인 회원이 영화 하나에 평점을 남깁니다. 영화당 한 번만 가능합니다. (토큰 필요)" })
    @ApiBearerAuth("bearerAuth")
    @ApiResponse({ status: 201, description: "등록 성공" })
    @ApiResponse(UNAUTHORIZED)
    @ApiResponse({ status: 409, description: "이미 평점을 남긴 영화 (RATING409_1)" })
    @Post("ratings")
    @UseGuards(AuthGuard)
    @HttpCode(HttpStatus.CREATED)
    async create(@Req() request: AuthRequest, @Body() dto: CreateRatingDto) {
        const result = await this.ratingService.create(request.memberId as number, dto);
        return { isSuccess: true, code: "COMMON201", message: "평점을 등록했습니다.", result };
    }

    @ApiOperation({ summary: "평점 수정", description: "내가 남긴 평점의 별점과 후기를 바꿉니다. (토큰 필요)" })
    @ApiBearerAuth("bearerAuth")
    @ApiResponse({ status: 200, description: "수정 성공" })
    @ApiResponse(UNAUTHORIZED)
    @ApiResponse(FORBIDDEN)
    @ApiResponse(NOT_FOUND)
    @Patch("ratings/:ratingId")
    @UseGuards(AuthGuard)
    @HttpCode(HttpStatus.OK)
    async update(
        @Req() request: AuthRequest,
        @Param("ratingId", ParseIntPipe) ratingId: number,
        @Body() dto: UpdateRatingDto,
    ) {
        const result = await this.ratingService.update(request.memberId as number, ratingId, dto);
        return { isSuccess: true, code: "COMMON200", message: "평점을 수정했습니다.", result };
    }

    // 응답 바디가 있으므로 NO_CONTENT 대신 200
    @ApiOperation({ summary: "평점 삭제", description: "내가 남긴 평점을 지웁니다. (토큰 필요)" })
    @ApiBearerAuth("bearerAuth")
    @ApiResponse({ status: 200, description: "삭제 성공" })
    @ApiResponse(UNAUTHORIZED)
    @ApiResponse(FORBIDDEN)
    @ApiResponse(NOT_FOUND)
    @Delete("ratings/:ratingId")
    @UseGuards(AuthGuard)
    @HttpCode(HttpStatus.OK)
    async delete(@Req() request: AuthRequest, @Param("ratingId", ParseIntPipe) ratingId: number) {
        await this.ratingService.delete(request.memberId as number, ratingId);
        return { isSuccess: true, code: "COMMON200", message: "평점을 삭제했습니다.", result: null };
    }
}
