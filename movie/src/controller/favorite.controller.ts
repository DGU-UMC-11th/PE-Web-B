import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, ParseIntPipe, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { CreateFavoriteDto } from "../dto/create-favorite.dto.js";
import { AuthGuard } from "../guard/auth.guard.js";
import { FavoriteService } from "../service/favorite.service.js";

type AuthRequest = Request & { memberId?: number };

@ApiTags("즐겨찾기")
@ApiBearerAuth("bearerAuth") // 이 컨트롤러의 모든 API가 토큰을 요구합니다
@ApiResponse({
    status: 401,
    description: "토큰이 없거나 유효하지 않음",
    schema: { example: { isSuccess: false, code: "AUTH401_2", message: "로그인이 필요한 요청입니다.", result: null } },
})
@Controller("favorites")
@UseGuards(AuthGuard)
export class FavoriteController {
    constructor(private readonly favoriteService: FavoriteService) {}

    @ApiOperation({ summary: "즐겨찾기 등록", description: "토큰의 주인인 회원이 TMDB 영화 ID 하나를 즐겨찾기에 추가합니다. (토큰 필요)" })
    // NestJS는 컨트롤러가 돌려주는 객체의 모양을 실행 중에 알 수 없어서, 응답 예시를 직접 적어줍니다.
    @ApiResponse({
        status: 201,
        description: "즐겨찾기 등록 성공",
        schema: {
            example: {
                isSuccess: true,
                code: "COMMON201",
                message: "즐겨찾기를 등록했습니다.",
                result: { favoriteId: 1, movieId: 550, createdAt: "2026-09-13T21:00:00.000Z" },
            },
        },
    })
    @ApiResponse({
        status: 409,
        description: "이미 즐겨찾기한 영화",
        schema: { example: { isSuccess: false, code: "FAVORITE409_1", message: "이미 이 영화를 즐겨찾기하셨습니다.", result: null } },
    })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Req() request: AuthRequest, @Body() dto: CreateFavoriteDto) {
        const result = await this.favoriteService.create(request.memberId as number, dto);
        return { isSuccess: true, code: "COMMON201", message: "즐겨찾기를 등록했습니다.", result };
    }

    @ApiOperation({ summary: "내 즐겨찾기 조회", description: "로그인한 회원의 즐겨찾기 목록을 최신순으로 조회합니다. (토큰 필요)" })
    @ApiResponse({ status: 200, description: "조회 성공" })
    @Get()
    async getMyFavorites(@Req() request: AuthRequest) {
        const result = await this.favoriteService.getMyFavorites(request.memberId as number);
        return { isSuccess: true, code: "COMMON200", message: "내 즐겨찾기 목록을 조회했습니다.", result };
    }

    @ApiOperation({ summary: "즐겨찾기 여부 조회", description: "해당 영화를 즐겨찾기했는지 isFavorite으로 알려줍니다. 안 했으면 404가 아니라 false입니다. (토큰 필요)" })
    @ApiResponse({
        status: 200,
        description: "조회 성공",
        schema: { example: { isSuccess: true, code: "COMMON200", message: "즐겨찾기 여부를 조회했습니다.", result: { isFavorite: false } } },
    })
    @Get(":movieId")
    async getStatus(@Req() request: AuthRequest, @Param("movieId", ParseIntPipe) movieId: number) {
        const result = await this.favoriteService.getStatus(request.memberId as number, movieId);
        return { isSuccess: true, code: "COMMON200", message: "즐겨찾기 여부를 조회했습니다.", result };
    }

    @ApiOperation({ summary: "즐겨찾기 해제", description: "해당 영화를 즐겨찾기에서 뺍니다. (토큰 필요)" })
    @ApiResponse({ status: 200, description: "해제 성공" })
    @ApiResponse({ status: 404, description: "즐겨찾기하지 않은 영화 (FAVORITE404_1)" })
    @Delete(":movieId")
    async delete(@Req() request: AuthRequest, @Param("movieId", ParseIntPipe) movieId: number) {
        await this.favoriteService.delete(request.memberId as number, movieId);
        return { isSuccess: true, code: "COMMON200", message: "즐겨찾기를 해제했습니다.", result: null };
    }
}
