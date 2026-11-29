package com.umc.movie.controller;

import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateRatingRequest;
import com.umc.movie.dto.RatingResponse;
import com.umc.movie.dto.UpdateRatingRequest;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.RatingService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// 7주차: 클래스 레벨 @RequestMapping("/members") 제거 (남아 있으면 /members/ratings가 돼서 404)
@Tag(name = "평점")
@RestController
@RequiredArgsConstructor
public class RatingController {

    private final RatingService ratingService;

    // 공개 API라 토큰 안 받음 (인터셉터 예외 경로)
    @Operation(summary = "유저별 평점 조회", description = "memberId 회원이 남긴 평점을 최신순으로 조회합니다. 토큰 필요 없음. 실패: 404 MEMBER404_1")
    @GetMapping("/members/{memberId}/ratings")
    public List<RatingResponse> getMemberRatings(@PathVariable Long memberId) {
        return ratingService.getRatingsByMember(memberId);
    }

    @Operation(summary = "평점 등록", description = "로그인한 회원이 영화에 평점(1~5)과 후기를 남깁니다. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 400 COMMON4001, 401 AUTH401_2, 409 RATING409_1(같은 영화 중복)")
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping("/ratings")
    public ResponseEntity<ApiResponse<RatingResponse>> create(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @Valid @RequestBody CreateRatingRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("평점을 등록했습니다.", ratingService.create(memberId, request)));
    }

    @Operation(summary = "평점 수정", description = "내가 쓴 평점의 점수와 후기를 수정합니다. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 401 AUTH401_2, 403 RATING403_1(남의 평점), 404 RATING404_1")
    @SecurityRequirement(name = "bearerAuth")
    @PatchMapping("/ratings/{ratingId}")
    public ResponseEntity<ApiResponse<RatingResponse>> update(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @PathVariable Long ratingId,
            @Valid @RequestBody UpdateRatingRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.ok("평점을 수정했습니다.", ratingService.update(memberId, ratingId, request)));
    }

    // 204 대신 200 + result null (공통 응답 형식 유지)
    @Operation(summary = "평점 삭제", description = "내가 쓴 평점을 삭제합니다. 성공하면 result는 null. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 401 AUTH401_2, 403 RATING403_1, 404 RATING404_1")
    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/ratings/{ratingId}")
    public ResponseEntity<ApiResponse<Void>> delete(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @PathVariable Long ratingId
    ) {
        ratingService.delete(memberId, ratingId);
        return ResponseEntity.ok(ApiResponse.ok("평점을 삭제했습니다.", null));
    }
}
