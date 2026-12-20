import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule, ObserveInstrument } from './app.module.js';
import { HttpExceptionFilter } from './filter/http-exception.filter.js';

async function bootstrap() {
    const app = await NestFactory.create(AppModule, {
        instrument: ObserveInstrument,
    });

    // 문서의 표지 + 자물쇠(Authorize) 버튼에 쓸 인증 방식
    const config = new DocumentBuilder()
        .setTitle('영화 평점 서비스 API')
        .setDescription('UMC 11기 백엔드 워크북에서 만든 회원/평점/즐겨찾기 API 문서입니다.')
        .setVersion('v1')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'bearerAuth')
        .build();
    SwaggerModule.setup('swagger-ui', app, SwaggerModule.createDocument(app, config)); // /swagger-ui

    app.enableCors({
        origin: "http://localhost:3000",
        methods: ["GET", "POST", "PATCH", "DELETE"],
    })

    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new HttpExceptionFilter());

    await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
