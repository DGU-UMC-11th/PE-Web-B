package com.umc.movie.config;

import com.umc.movie.interceptor.AuthInterceptor;
import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;
    private final String frontendOrigin;

    public WebConfig(AuthInterceptor authInterceptor,
                     @Value("${app.cors.frontend-origin:}") String frontendOrigin) {
        this.authInterceptor = authInterceptor;
        this.frontendOrigin = frontendOrigin;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        // 로컬 개발 주소는 항상 열어두고, 배포 주소는 환경변수(FRONTEND_ORIGIN)로 받는다
        List<String> origins = new ArrayList<>(List.of(
                "http://localhost:5173",
                "http://localhost:3000"
        ));
        if (frontendOrigin != null && !frontendOrigin.isBlank()) {
            origins.add(frontendOrigin.trim());
        }

        registry.addMapping("/**")
                .allowedOrigins(origins.toArray(String[]::new))
                .allowedMethods("GET", "POST", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // 전부 잠그고 로그인 없이 써야 하는 경로만 연다
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/**")
                .excludePathPatterns(
                        "/auth/**",             // 로그인
                        "/members",             // 회원가입
                        "/members/nickname/**", // 닉네임 중복 체크
                        "/members/email/**",    // 이메일 중복 체크
                        "/members/*/ratings",   // 유저별 평점 조회 (공개)
                        "/swagger-ui/**",       // 9주차: 문서 화면이랑
                        "/v3/api-docs/**",      // 문서 JSON은 토큰 없이 열려야 함
                        "/error"
                );
    }
}
