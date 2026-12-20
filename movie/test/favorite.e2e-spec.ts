// test/favorite.e2e-spec.ts
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { Repository } from 'typeorm';
import { FavoriteController } from '../src/controller/favorite.controller.js';
import { FavoriteEntity } from '../src/entity/favorite.entity.js';
import { MemberEntity } from '../src/entity/member.entity.js';
import { FavoriteService } from '../src/service/favorite.service.js';
import { createTestApp } from './create-test-app.js';

describe('즐겨찾기 API (통합 테스트)', () => {
  let app: INestApplication;
  let favoriteRepository: Repository<FavoriteEntity>;
  let member: MemberEntity;
  let authorization: string;

  beforeAll(async () => {
    // 즐겨찾기 API를 확인하는 데 평점 컨트롤러까지 올릴 필요는 없습니다.
    const ctx = await createTestApp([FavoriteController], [FavoriteService]);
    ({ app, member, authorization } = ctx);
    favoriteRepository = ctx.repo(FavoriteEntity);
  });

  beforeEach(async () => {
    // 앞 테스트가 남긴 즐겨찾기를 지워서, 테스트끼리 서로 영향을 주지 않게 합니다.
    await favoriteRepository.clear();
  });

  afterAll(async () => {
    await app.close();
  });

  it('토큰 없이 즐겨찾기를 등록하면 401과 AUTH401_2를 응답한다', async () => {
    const response = await request(app.getHttpServer()).post('/favorites').send({ movieId: 550 }).expect(401);

    expect(response.body.isSuccess).toBe(false);
    expect(response.body.code).toBe('AUTH401_2');
  });

  it('토큰을 담아 즐겨찾기를 등록하면 201과 저장된 영화 ID를 응답한다', async () => {
    const response = await request(app.getHttpServer())
      .post('/favorites')
      .set('Authorization', authorization)
      .send({ movieId: 550 })
      .expect(201);

    expect(response.body.code).toBe('COMMON201');
    expect(response.body.result.movieId).toBe(550);
  });

  it('이미 즐겨찾기한 영화를 다시 등록하면 409와 FAVORITE409_1을 응답한다', async () => {
    await favoriteRepository.save(favoriteRepository.create({ member, movieId: 550 }));

    const response = await request(app.getHttpServer())
      .post('/favorites')
      .set('Authorization', authorization)
      .send({ movieId: 550 })
      .expect(409);

    expect(response.body.code).toBe('FAVORITE409_1');
  });

  it('즐겨찾기하지 않은 영화의 여부를 조회하면 200과 isFavorite false를 응답한다', async () => {
    const response = await request(app.getHttpServer())
      .get('/favorites/550')
      .set('Authorization', authorization)
      .expect(200);

    expect(response.body.result.isFavorite).toBe(false);
  });
});
