// src/service/rating.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../exception/api.exception.js';
import { MemberEntity } from '../entity/member.entity.js';
import { RatingEntity } from '../entity/rating.entity.js';
import { RatingService } from './rating.service.js';

describe('RatingService', () => {
  let ratingService: RatingService;

  const ratingRepository = { exists: vi.fn(), findOne: vi.fn(), create: vi.fn(), save: vi.fn() };
  const memberRepository = { findOneBy: vi.fn() };

  const me = { memberId: 1, nickname: '영화조아' } as MemberEntity;
  const other = { memberId: 2, nickname: '남의계정' } as MemberEntity;

  beforeEach(async () => {
    vi.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(RatingEntity), useValue: ratingRepository },
        { provide: getRepositoryToken(MemberEntity), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get(RatingService);
  });

  it('이미 평점을 남긴 영화에 다시 등록하면 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 나는 이미 550번 영화에 평점을 남겼다
    memberRepository.findOneBy.mockResolvedValue(me);
    ratingRepository.exists.mockResolvedValue(true);

    // when & then
    await expect(ratingService.create(1, { movieId: 550, score: 5 })).rejects.toMatchObject({
      constructor: ApiException,
      code: 'RATING409_1',
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('남이 작성한 평점을 수정하면 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 10번 평점의 주인은 2번 회원이다
    ratingRepository.findOne.mockResolvedValue({ ratingId: 10, member: other, movieId: 550, score: 3, comment: null });

    // when & then: 1번 회원(나)이 수정하려 하면 막힌다
    await expect(ratingService.update(1, 10, { score: 1 })).rejects.toMatchObject({
      constructor: ApiException,
      code: 'RATING403_1',
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
