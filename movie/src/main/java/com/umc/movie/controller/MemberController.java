package com.umc.movie.controller;

import com.umc.movie.config.SwaggerConfig;
import com.umc.movie.dto.*;
import com.umc.movie.resolver.LoginMember;
import com.umc.movie.service.MemberService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequiredArgsConstructor
@RequestMapping("/members")
@Tag(name = "회원", description = "회원가입과 내 정보 API")
public class MemberController {

    private final MemberService memberService;

    @GetMapping("/nickname/{nickname}")
    public NicknameCheckResponse checkNickname(@PathVariable String nickname) {
        if(nickname.length() < 2 || nickname.length() > 12) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "닉네임은 2~12자리여야 합니다.");
        }
        return memberService.checkNickname(nickname);
    }

    @GetMapping("/email/{email}")
    public EmailCheckResponse checkEmail(@PathVariable String email) {
        // 이메일 형식 유효성은 다음 기회에...
        return memberService.checkEmail(email);
    }

    @Operation(
            summary = "회원가입",
            description = "이메일, 비밀번호, 닉네임으로 회원을 등록합니다. 토큰이 없어도 호출할 수 있는 공개 API입니다."
    )
    @PostMapping
    public ResponseEntity<ApiResponse<MemberResponse>> signUp(
            @Valid @RequestBody SignUpRequest request
            ) {
        MemberResponse response = memberService.signUp(request);
        return ResponseEntity.status(201)
                .body(ApiResponse.created("회원가입에 성공했습니다.", response));
    }

    // 회원가입/중복 체크는 공개 API라서, 토큰이 필요한 /me 두 개에만 @SecurityRequirement를 붙입니다.
    @Operation(
            summary = "내 정보 조회",
            description = """
                    토큰의 주인인 회원의 이메일, 닉네임, 가입일을 조회합니다.
                    Access Token이 필요합니다.
                    """
    )
    @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "내 정보 조회 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": true,
                                "code": "COMMON200",
                                "message": "회원 정보를 조회했습니다.",
                                "result": {
                                    "email": "challenger@umc.com",
                                    "nickname": "영화조아",
                                    "createdAt": "2026-12-20T14:00:00"
                                }
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "AUTH401_2: 토큰 없음 / AUTH401_3: 유효하지 않은 토큰 / AUTH401_4: 만료된 토큰",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "AUTH401_2",
                                "message": "로그인이 필요한 요청입니다.",
                                "result": null
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "MEMBER404_1: 토큰의 회원이 존재하지 않음 (탈퇴 등)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "MEMBER404_1",
                                "message": "해당 회원을 찾을 수 없습니다.",
                                "result": null
                            }
                            """))
            )
    })
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MemberInfoResponse>> getMyInfo(
            // 인터셉터가 request.setAttribute("memberId", ...)로 담아둔 값을 꺼냅니다
            @LoginMember Long memberId
    ) {
        MemberInfoResponse response = memberService.getMyInfo(memberId);
        return ResponseEntity.ok(ApiResponse.ok("회원 정보를 조회했습니다.", response));
    }

    @Operation(
            summary = "내 정보 수정",
            description = """
                    토큰의 주인인 회원의 닉네임(2~12자)을 수정합니다.
                    Access Token이 필요합니다. 다른 회원이 쓰고 있는 닉네임으로는 바꿀 수 없습니다.
                    """
    )
    @SecurityRequirement(name = SwaggerConfig.BEARER_AUTH)
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "내 정보 수정 성공",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": true,
                                "code": "COMMON200",
                                "message": "회원 정보를 수정했습니다.",
                                "result": {
                                    "email": "challenger@umc.com",
                                    "nickname": "새닉네임",
                                    "createdAt": "2026-12-20T14:00:00"
                                }
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "COMMON4001: 요청 값 검증 실패 (닉네임 누락, 길이 2~12자 위반)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "COMMON4001",
                                "message": "닉네임은 2자 이상 12자 이하여야 합니다.",
                                "result": null
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "AUTH401_2: 토큰 없음 / AUTH401_3: 유효하지 않은 토큰 / AUTH401_4: 만료된 토큰",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "AUTH401_2",
                                "message": "로그인이 필요한 요청입니다.",
                                "result": null
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "MEMBER404: 토큰의 회원이 존재하지 않음 (탈퇴 등)",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "MEMBER404",
                                "message": "해당 회원을 찾을 수 없습니다.",
                                "result": null
                            }
                            """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "MEMBER409_1: 다른 회원이 사용 중인 닉네임",
                    content = @Content(mediaType = "application/json", examples = @ExampleObject(value = """
                            {
                                "isSuccess": false,
                                "code": "MEMBER409_1",
                                "message": "이미 사용 중인 닉네임입니다.",
                                "result": null
                            }
                            """))
            )
    })
    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<MemberInfoResponse>> updateMyInfo(
            @LoginMember Long memberId,
            @RequestBody @Valid MemberUpdateRequest request
    ) {
        MemberInfoResponse response = memberService.updateMyInfo(memberId, request);
        return ResponseEntity.ok(ApiResponse.ok("회원 정보를 수정했습니다.", response));
    }
}
