package com.umc.movie;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

// 통합 테스트: 인터셉터 -> 컨트롤러 -> 서비스 -> H2 DB까지 진짜로 다 거쳐서 확인
@SpringBootTest
@AutoConfigureMockMvc
class RatingApiTest {

    static final String RATING_BODY = "{\"movieId\":550,\"score\":5,\"comment\":\"인생 영화\"}";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired MemberRepository memberRepository;
    @Autowired RatingRepository ratingRepository;
    @Autowired FavoriteRepository favoriteRepository;

    @BeforeEach
    void clean() {
        favoriteRepository.deleteAll();
        ratingRepository.deleteAll();
        memberRepository.deleteAll();
    }

    private String signUpAndLogin() throws Exception {
        mvc.perform(post("/members").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"a@umc.com\",\"password\":\"Umc!1234\",\"nickname\":\"승구리\"}"));
        String body = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@umc.com\",\"password\":\"Umc!1234\"}"))
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(body).at("/result/accessToken").asText();
    }

    @Test
    @DisplayName("토큰 없이 POST /ratings를 부르면 401 AUTH401_2이고 평점은 안 생긴다")
    void createRating_withoutToken_returns401() throws Exception {
        mvc.perform(post("/ratings").contentType(MediaType.APPLICATION_JSON).content(RATING_BODY))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.isSuccess").value(false))
                .andExpect(jsonPath("$.code").value("AUTH401_2"));

        assertThat(ratingRepository.count()).isZero();
    }

    @Test
    @DisplayName("토큰을 담아 POST /ratings를 부르면 201이고 토큰 주인 이름으로 저장된다")
    void createRating_withToken_returns201() throws Exception {
        String token = signUpAndLogin();

        mvc.perform(post("/ratings").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON).content(RATING_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.isSuccess").value(true))
                .andExpect(jsonPath("$.result.movieId").value(550))
                .andExpect(jsonPath("$.result.score").value(5));

        // rating.getMember().getEmail()로 꺼내면 트랜잭션 밖이라 LazyInitializationException -> id로 확인
        Long memberId = memberRepository.findAll().get(0).getMemberId();
        assertThat(ratingRepository.count()).isEqualTo(1);
        assertThat(ratingRepository.existsByMember_MemberIdAndMovieId(memberId, 550L)).isTrue();
    }
}
