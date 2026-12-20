import { Body, Controller, HttpCode, HttpStatus, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import type { Request } from "express";
import { CreateMovieRecordDto } from "../dto/create-movie-record.dto.js";
import { AuthGuard } from "../guard/auth.guard.js";
import { MovieRecordService } from "../service/movie-record.service.js";

type AuthRequest = Request & { memberId?: number };

@ApiTags("영화 기록")
@ApiBearerAuth("bearerAuth")
@Controller("movie-records")
@UseGuards(AuthGuard)
export class MovieRecordController {
    constructor(private readonly movieRecordService: MovieRecordService) {}

    @ApiOperation({ summary: "영화 기록 저장", description: "평점과 (선택) 즐겨찾기를 하나의 트랜잭션으로 저장합니다. 하나라도 실패하면 둘 다 저장되지 않습니다. (토큰 필요)" })
    @ApiResponse({ status: 201, description: "저장 성공" })
    @ApiResponse({ status: 401, description: "토큰이 없거나 유효하지 않음 (AUTH401_2)" })
    @ApiResponse({ status: 409, description: "이미 평점을 남겼거나 (RATING409_1) 이미 즐겨찾기한 영화 (FAVORITE409_1)" })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(@Req() request: AuthRequest, @Body() dto: CreateMovieRecordDto) {
        const result = await this.movieRecordService.create(request.memberId as number, dto);
        return { isSuccess: true, code: "COMMON201", message: "영화 기록을 저장했습니다.", result };
    }
}
