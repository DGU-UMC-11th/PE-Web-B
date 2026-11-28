package com.umc.movie.controller;

import com.umc.movie.entity.Member;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.http.HttpHeaders.AUTHORIZATION;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class FavoriteApiTest {
    private static final String FAVORITE_BODY = """
            {"movieId": 550}
            """;

    @Autowired private MockMvc mockMvc;
    @Autowired private MemberRepository memberRepository;
    @Autowired private JwtUtil jwtUtil;
    private String authorization;

    @BeforeEach
    void setUp() {
        Member member = memberRepository.save(Member.builder()
                .email("favorite@example.com")
                .password("test-password")
                .nickname("즐겨찾기테스트")
                .build());
        authorization = "Bearer " + jwtUtil.createAccessToken(member.getMemberId(), member.getEmail());
    }

    @Test
    @DisplayName("토큰 없이 즐겨찾기를 등록하면 401과 AUTH401_2를 반환한다")
    void rejectsRequestWithoutToken() throws Exception {
        mockMvc.perform(post("/favorites").contentType(MediaType.APPLICATION_JSON).content(FAVORITE_BODY))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTH401_2"));
    }

    @Test
    @DisplayName("토큰을 넣어 즐겨찾기를 등록하면 201과 COMMON201을 반환한다")
    void createsFavoriteWithToken() throws Exception {
        mockMvc.perform(favoriteRequest())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.movieId").value(550));
    }

    @Test
    @DisplayName("같은 영화를 다시 즐겨찾기하면 409와 FAVORITE409_1을 반환한다")
    void rejectsDuplicateFavorite() throws Exception {
        mockMvc.perform(favoriteRequest()).andExpect(status().isCreated());
        mockMvc.perform(favoriteRequest())
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FAVORITE409_1"));
    }

    @Test
    @DisplayName("Swagger 문서에 공개 API와 JWT 인증 API가 구분되어 표시된다")
    void documentsPublicAndProtectedOperations() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
                .andExpect(jsonPath("$.paths['/auth/login'].post.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/members'].post.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/members/{memberId}/ratings'].get.security").doesNotExist())
                .andExpect(jsonPath("$.paths['/favorites'].post.security[0].bearerAuth").isArray())
                .andExpect(jsonPath("$.paths['/ratings'].post.security[0].bearerAuth").isArray())
                .andExpect(jsonPath("$.paths['/ratings'].post.responses['409'].description").value(
                        containsString("RATING409_1")));
    }

    private MockHttpServletRequestBuilder favoriteRequest() {
        return post("/favorites")
                .header(AUTHORIZATION, authorization)
                .contentType(MediaType.APPLICATION_JSON)
                .content(FAVORITE_BODY);
    }
}
