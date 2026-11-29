package com.umc.movie.controller;

import com.umc.movie.dto.ApiResponse;
import com.umc.movie.dto.CreateFavoriteRequest;
import com.umc.movie.dto.FavoriteResponse;
import com.umc.movie.dto.FavoriteStatusResponse;
import com.umc.movie.interceptor.AuthInterceptor;
import com.umc.movie.service.FavoriteService;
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

@Tag(name = "즐겨찾기")
@RestController
@RequestMapping("/favorites")
@RequiredArgsConstructor
public class FavoriteController {

    private final FavoriteService favoriteService;

    @Operation(summary = "즐겨찾기 등록", description = "영화를 내 즐겨찾기에 추가합니다. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 400 COMMON4001, 401 AUTH401_2, 409 FAVORITE409_1")
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping
    public ResponseEntity<ApiResponse<FavoriteResponse>> create(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @RequestBody @Valid CreateFavoriteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.created("즐겨찾기를 등록했습니다.", favoriteService.create(memberId, request)));
    }

    @Operation(summary = "내 즐겨찾기 조회", description = "내 즐겨찾기를 최근 등록순으로 조회합니다. 없으면 빈 배열. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 401 AUTH401_2")
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping
    public ApiResponse<List<FavoriteResponse>> getMyFavorites(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId) {
        return ApiResponse.ok("내 즐겨찾기 목록을 조회했습니다.", favoriteService.getMyFavorites(memberId));
    }

    @Operation(summary = "즐겨찾기 여부 조회", description = "이 영화를 즐겨찾기 했는지 isFavorite로 알려줍니다. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 401 AUTH401_2")
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/{movieId}")
    public ApiResponse<FavoriteStatusResponse> getStatus(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @PathVariable Long movieId) {
        return ApiResponse.ok("즐겨찾기 여부를 조회했습니다.", favoriteService.getStatus(memberId, movieId));
    }

    @Operation(summary = "즐겨찾기 해제", description = "즐겨찾기를 해제합니다. 성공하면 result는 null. 토큰 필요 (Authorization: Bearer {accessToken}). 실패: 401 AUTH401_2, 404 FAVORITE404_1")
    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/{movieId}")
    public ApiResponse<Void> delete(
            @Parameter(hidden = true) @RequestAttribute(AuthInterceptor.MEMBER_ID) Long memberId,
            @PathVariable Long movieId) {
        favoriteService.delete(memberId, movieId);
        return ApiResponse.ok("즐겨찾기를 해제했습니다.", null);
    }
}
