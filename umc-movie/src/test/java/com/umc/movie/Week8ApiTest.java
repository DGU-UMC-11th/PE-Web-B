package com.umc.movie;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.umc.movie.repository.FavoriteRepository;
import com.umc.movie.repository.MemberRepository;
import com.umc.movie.repository.RatingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class Week8ApiTest {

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

    private String signUpAndLogin(String email, String nickname) throws Exception {
        mvc.perform(post("/members").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"Umc!1234\",\"nickname\":\"%s\"}".formatted(email, nickname)))
                .andExpect(status().isCreated());
        String body = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"password\":\"Umc!1234\"}".formatted(email)))
                .andReturn().getResponse().getContentAsString();
        return "Bearer " + objectMapper.readTree(body).at("/result/accessToken").asText();
    }

    @Test
    void favorite_crud_flow() throws Exception {
        String token = signUpAndLogin("a@umc.com", "영화광");

        // 토큰 없이 → 401
        mvc.perform(post("/favorites").contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("AUTH401_2"));

        // 빈 목록 → 200 []
        mvc.perform(get("/favorites").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result.length()").value(0));

        // 등록 전 여부 → false
        mvc.perform(get("/favorites/550").header("Authorization", token))
                .andExpect(jsonPath("$.result.isFavorite").value(false));

        // 등록 → 201
        mvc.perform(post("/favorites").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.code").value("COMMON201"))
                .andExpect(jsonPath("$.result.movieId").value(550));

        // 중복 → 409
        mvc.perform(post("/favorites").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FAVORITE409_1"));

        // movieId 0 → 400
        mvc.perform(post("/favorites").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":0}"))
                .andExpect(status().isBadRequest());

        // 최신순 목록
        mvc.perform(post("/favorites").header("Authorization", token)
                .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":238}"));
        mvc.perform(get("/favorites").header("Authorization", token))
                .andExpect(jsonPath("$.result[0].movieId").value(238))
                .andExpect(jsonPath("$.result[1].movieId").value(550));

        // 등록 후 여부 → true
        mvc.perform(get("/favorites/550").header("Authorization", token))
                .andExpect(jsonPath("$.result.isFavorite").value(true));

        // 해제 → 200, result null
        mvc.perform(delete("/favorites/550").header("Authorization", token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("COMMON200"));

        // 없는 즐겨찾기 해제 → 404
        mvc.perform(delete("/favorites/550").header("Authorization", token))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("FAVORITE404_1"));
    }

    @Test
    void otherMembersFavoritesAreNotVisible() throws Exception {
        String a = signUpAndLogin("a@umc.com", "영화광");
        String b = signUpAndLogin("b@umc.com", "팝콘러버");
        mvc.perform(post("/favorites").header("Authorization", a)
                .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"));

        mvc.perform(get("/favorites").header("Authorization", b))
                .andExpect(jsonPath("$.result.length()").value(0));
        mvc.perform(delete("/favorites/550").header("Authorization", b))
                .andExpect(status().isNotFound());
    }

    @Test
    void movieRecord_savesRatingAndFavoriteTogether_andRollsBackOnConflict() throws Exception {
        String token = signUpAndLogin("a@umc.com", "영화광");
        String body = "{\"movieId\":238,\"score\":5,\"comment\":\"다시 보고 싶은 영화입니다.\",\"addToFavorites\":true}";

        mvc.perform(post("/movie-records").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.result.rating.score").value(5))
                .andExpect(jsonPath("$.result.favorite.movieId").value(238));

        // 같은 요청 다시 → RATING409_1, 새 행 안 생김
        mvc.perform(post("/movie-records").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("RATING409_1"));
        assertThat(ratingRepository.count()).isEqualTo(1);
        assertThat(favoriteRepository.count()).isEqualTo(1);

        // 즐겨찾기만 이미 있는 영화 → FAVORITE409_1, 평점도 저장 안 됨(같이 취소)
        mvc.perform(post("/favorites").header("Authorization", token)
                .contentType(MediaType.APPLICATION_JSON).content("{\"movieId\":550}"));
        mvc.perform(post("/movie-records").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":550,\"score\":4,\"comment\":\"굿\",\"addToFavorites\":true}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("FAVORITE409_1"));
        assertThat(ratingRepository.count()).isEqualTo(1);

        // addToFavorites=false → 평점만, favorite null
        mvc.perform(post("/movie-records").header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":680,\"score\":3,\"comment\":\"무난\",\"addToFavorites\":false}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.result.favorite").doesNotExist());
    }
}
