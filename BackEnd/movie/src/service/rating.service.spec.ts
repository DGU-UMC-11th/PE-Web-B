import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ApiException } from '../exception/api.exception.js';
import { Member } from '../entity/member.entity.js';
import { Rating } from '../entity/rating.entity.js';
import { RatingService } from './rating.service.js';

describe('RatingService', () => {
  let ratingService: RatingService;

  // 진짜 DB 대신 들어갈 가짜 Repository입니다.
  const ratingRepository = {
    findOne: vi.fn(),
    save: vi.fn(),
    create: vi.fn(),
    remove: vi.fn(),
  };
  const memberRepository = {
    findOneBy: vi.fn(),
  };

  const member = { memberId: 1, nickname: '영화조아' } as Member;

  beforeEach(async () => {
    vi.clearAllMocks(); // 앞 테스트에서 기억한 호출 기록을 지웁니다

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RatingService,
        { provide: getRepositoryToken(Rating), useValue: ratingRepository },
        { provide: getRepositoryToken(Member), useValue: memberRepository },
      ],
    }).compile();

    ratingService = module.get<RatingService>(RatingService);
  });

  it('같은 영화에 평점을 중복 등록하면 RATING409_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 같은 회원이 같은 영화에 이미 평점을 남겨 둔 상황
    memberRepository.findOneBy.mockResolvedValue(member);
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 1,
      movieId: 550,
      score: 5,
    });

    // when & then: 예외의 상태 코드와 code까지 확인하고, 저장은 시도조차 하지 않는다
    await expect(
      ratingService.create(1, { movieId: 550, score: 4 }),
    ).rejects.toMatchObject({ status: 409, code: 'RATING409_1' });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });

  it('남의 평점을 수정하려 하면 RATING403_1 예외를 던지고 저장하지 않는다', async () => {
    // given: 평점은 존재하지만 작성자가 2번 회원인 상황
    ratingRepository.findOne.mockResolvedValue({
      ratingId: 10,
      movieId: 550,
      score: 5,
      member: { memberId: 2 },
    });

    // when & then: 1번 회원이 수정을 시도하면 거절되고, 저장은 시도조차 하지 않는다
    const result = ratingService.update(1, 10, { score: 1 });

    await expect(result).rejects.toBeInstanceOf(ApiException);
    await expect(result).rejects.toMatchObject({
      status: 403,
      code: 'RATING403_1',
    });
    expect(ratingRepository.save).not.toHaveBeenCalled();
  });
});
