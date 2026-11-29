// src/controller/member.controller.ts
import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Req, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { CreateMemberDto } from "../dto/create-member.dto.js";
import { MemberService } from "../service/member.service.js";
import { AuthGuard } from "../guard/auth.guard.js";
import type { Request } from "express";
import { MemberUpdateRequestDto } from "../dto/member-update-request.dto.js";

@ApiTags("회원")
@Controller("members")
export class MemberController {
    constructor(private readonly memberService: MemberService) {}

    @ApiOperation({ summary: "닉네임 중복 확인", description: "사용 가능한 닉네임이면 available: true를 돌려줍니다. (토큰 불필요)" })
    @Get("nickname/:nickname")
    checkNickname(@Param("nickname") nickname: string) {
        return this.memberService.checkNickname(nickname);
    }

    @ApiOperation({ summary: "이메일 중복 확인", description: "사용 가능한 이메일이면 available: true를 돌려줍니다. (토큰 불필요)" })
    @Get("email/:email")
    checkEmail(@Param("email") email: string) {
        return this.memberService.checkEmail(email);
    }

    @ApiOperation({ summary: "회원가입", description: "이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다." })
    @ApiResponse({ status: 201, description: "회원가입 성공" })
    @ApiResponse({ status: 400, description: "입력 형식 오류 (COMMON400)" })
    @ApiResponse({ status: 409, description: "이메일 또는 닉네임 중복" })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    async signUp(@Body() dto: CreateMemberDto) {
        const result = await this.memberService.signUp(dto);
        return {
            isSuccess: true,
            code: "COMMON201",
            message: "회원가입에 성공했습니다.",
            result,
        };
    }

    @ApiOperation({ summary: "내 정보 조회", description: "토큰의 주인인 회원의 이메일, 닉네임, 가입일을 조회합니다. (토큰 필요)" })
    @ApiBearerAuth("bearerAuth")
    @ApiResponse({ status: 200, description: "조회 성공" })
    @ApiResponse({ status: 401, description: "토큰이 없거나 유효하지 않음 (AUTH401_2)" })
    @Get('me')
    @UseGuards(AuthGuard) // 이 줄이 없으면 토큰 없이도 호출됩니다
    async getMyInfo(@Req() request: Request & { memberId?: number }) {
        // Guard가 request.memberId에 담아둔 값을 꺼냅니다
        const memberId = request.memberId as number;

        const result = await this.memberService.getMyInfo(memberId);
        return {
            isSuccess: true,
            code: 'COMMON200',
            message: '회원 정보를 조회했습니다.',
            result,
        };
    }

    @ApiOperation({ summary: "내 정보 수정", description: "토큰의 주인인 회원의 닉네임을 바꿉니다. (토큰 필요)" })
    @ApiBearerAuth("bearerAuth")
    @ApiResponse({ status: 200, description: "수정 성공" })
    @ApiResponse({ status: 401, description: "토큰이 없거나 유효하지 않음 (AUTH401_2)" })
    @ApiResponse({ status: 409, description: "다른 회원이 쓰는 닉네임 (MEMBER409_1)" })
    @Patch('me')
    @UseGuards(AuthGuard)
    async updateMyInfo(
        @Req() request: Request & { memberId?: number },
        @Body() dto: MemberUpdateRequestDto,
    ) {
        const memberId = request['memberId'] as number;

        const result = await this.memberService.updateMyInfo(memberId, dto);
        return {
            isSuccess: true,
            code: 'COMMON200',
            message: '회원 정보를 수정했습니다.',
            result,
        };
    }
}
