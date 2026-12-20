// test/rating.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { Repository } from 'typeorm';
import { RatingController } from '../src/controller/rating.controller.js';
import { RatingEntity } from '../src/entity/rating.entity.js';
import { RatingService } from '../src/service/rating.service.js';
import { createTestApp } from './create-test-app.js';

describe('평점 API (통합 테스트)', () => {
  let app: INestApplication;
  let ratingRepository: Repository<RatingEntity>;
  let authorization: string;

  beforeAll(async () => {
    const ctx = await createTestApp([RatingController], [RatingService]);
    ({ app, authorization } = ctx);
    ratingRepository = ctx.repo(RatingEntity);
  });

  beforeEach(async () => {
    await ratingRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('토큰 없이 평점을 등록하면 401과 AUTH401_2를 응답하고 저장하지 않는다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .send({ movieId: 550, score: 5 })
      .expect(401);

    expect(response.body.isSuccess).toBe(false);
    expect(response.body.code).toBe('AUTH401_2');
    expect(await ratingRepository.count()).toBe(0);
  });

  it('토큰을 담아 평점을 등록하면 201과 저장된 평점을 응답한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/ratings')
      .set('Authorization', authorization)
      .send({ movieId: 550, score: 5, comment: '인생 영화입니다.' })
      .expect(201);

    expect(response.body.code).toBe('COMMON201');
    expect(response.body.result.movieId).toBe(550);
    expect(response.body.result.score).toBe(5);
  });
});
