package com.umc.movie.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    // Authorize 버튼에 토큰 한 번 넣으면 자물쇠 달린 API에 Bearer 헤더가 자동으로 붙음
    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info().title("UMCine API").description("UMC 11th 영화 평점 서비스 API").version("v1"))
                .components(new Components().addSecuritySchemes("bearerAuth",
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")));
    }
}
