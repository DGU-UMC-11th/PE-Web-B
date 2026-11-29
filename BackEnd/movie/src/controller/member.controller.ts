import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express'; // 데코레이터 시그니처에 쓰는 타입은 import type 이어야 합니다
import { CreateMemberDto } from '../dto/create-member.dto.js';
import { MemberService } from '../service/member.service.js';
import { AuthGuard } from '../guard/auth.guard.js';
import { MemberUpdateRequestDto } from '../dto/member-update-request.dto.js';
import {
  MEMBER_NOT_FOUND_RESPONSE,
  UNAUTHORIZED_RESPONSE,
  VALIDATION_FAILED_RESPONSE,
  errorResponse,
} from '../swagger/responses.js';

@ApiTags('회원')
@Controller('members')
export class MemberController {
  constructor(private readonly memberService: MemberService) {}

  @Get('nickname/:nickname')
  checkNickname(@Param('nickname') nickname: string) {
    return this.memberService.checkNickname(nickname);
  }

  @Get('email/:email')
  checkEmail(@Param('email') email: string) {
    return this.memberService.checkEmail(email);
  }

  @ApiOperation({
    summary: '회원가입',
    description:
      '이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다.',
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async signUp(@Body() dto: CreateMemberDto) {
    const result = await this.memberService.signUp(dto);
    return {
      isSuccess: true,
      code: 'COMMON201',
      message: '회원가입에 성공했습니다.',
      result,
    };
  }

  @ApiOperation({
    summary: '내 정보 조회',
    description: '토큰의 주인인 회원의 이메일, 닉네임, 가입 시각을 조회합니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '내 정보 조회 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 조회했습니다.',
        result: {
          email: 'challenger@umc.com',
          nickname: '영화조아',
          createdAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse(UNAUTHORIZED_RESPONSE)
  @ApiResponse(MEMBER_NOT_FOUND_RESPONSE)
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

  @ApiOperation({
    summary: '내 정보 수정',
    description:
      '토큰의 주인인 회원의 닉네임을 수정하고 수정된 내 정보를 돌려줍니다. 본인이 쓰고 있는 닉네임으로 다시 수정하는 것은 중복으로 보지 않습니다.',
  })
  @ApiBearerAuth('bearerAuth')
  @ApiResponse({
    status: 200,
    description: '내 정보 수정 성공',
    schema: {
      example: {
        isSuccess: true,
        code: 'COMMON200',
        message: '회원 정보를 수정했습니다.',
        result: {
          email: 'challenger@umc.com',
          nickname: '영화광',
          createdAt: '2026-09-13T21:00:00.000Z',
        },
      },
    },
  })
  @ApiResponse(
    errorResponse(
      400,
      '요청 값이 검증 규칙을 통과하지 못함',
      'COMMON400',
      '닉네임은 2자 이상 12자 이하여야 합니다.',
    ),
  )
  @ApiResponse(UNAUTHORIZED_RESPONSE)
  @ApiResponse(MEMBER_NOT_FOUND_RESPONSE)
  @ApiResponse(
    errorResponse(
      409,
      '다른 회원이 이미 쓰는 닉네임',
      'MEMBER409_1',
      '이미 사용 중인 닉네임입니다.',
    ),
  )
  @Patch('me')
  @UseGuards(AuthGuard)
  async updateMyInfo(
    @Req() request: Request & { memberId?: number },
    @Body() dto: MemberUpdateRequestDto,
  ) {
    const memberId = request.memberId as number;

    const result = await this.memberService.updateMyInfo(memberId, dto);
    return {
      isSuccess: true,
      code: 'COMMON200',
      message: '회원 정보를 수정했습니다.',
      result,
    };
  }
}
