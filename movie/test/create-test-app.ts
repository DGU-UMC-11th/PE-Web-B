// test/create-test-app.ts
// e2e 테스트가 같이 쓰는 앱 조립 코드입니다. 필요한 컨트롤러/서비스만 받아서 올립니다.
import { INestApplication, Type, ValidationPipe } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { FavoriteEntity } from '../src/entity/favorite.entity.js';
import { MemberEntity } from '../src/entity/member.entity.js';
import { RatingEntity } from '../src/entity/rating.entity.js';
import { HttpExceptionFilter } from '../src/filter/http-exception.filter.js';

const entities = [MemberEntity, RatingEntity, FavoriteEntity];

export async function createTestApp(controllers: Type[], providers: Type[]) {
  const moduleFixture = await Test.createTestingModule({
    imports: [
      // 개발용 MySQL 대신, 테스트가 돌 때만 메모리 위에 만들어지는 DB를 씁니다.
      // 테스트가 끝나면 흔적 없이 사라지므로 개발 DB의 데이터를 건드리지 않습니다.
      TypeOrmModule.forRoot({
        type: 'sqljs',
        autoSave: false,
        entities,
        synchronize: true, // 엔티티를 보고 테이블을 만들어줍니다
      }),
      TypeOrmModule.forFeature(entities),
      JwtModule.register({
        global: true,
        secret: 'test-secret-for-e2e-only',
        signOptions: { expiresIn: 3600 },
      }),
    ],
    controllers,
    providers,
  }).compile();

  const app: INestApplication = moduleFixture.createNestApplication();

  // main.ts에 붙인 전역 설정은 테스트 앱에 자동으로 따라오지 않습니다.
  // 여기서 다시 붙여야 검증 실패 400과 우리 형식의 오류 응답이 똑같이 나옵니다.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.init();

  const memberRepository = moduleFixture.get<Repository<MemberEntity>>(getRepositoryToken(MemberEntity));

  // 로그인한 회원이 있어야 하므로 회원을 한 명 저장하고 토큰을 직접 발급합니다.
  const member = await memberRepository.save(
    memberRepository.create({
      email: 'challenger@umc.com',
      password: '$2b$10$abcdefghijklmnopqrstuv', // 로그인 API를 거치지 않으므로 아무 값이나 괜찮습니다
      nickname: '영화조아',
    }),
  );
  const token = moduleFixture.get(JwtService).sign({ sub: String(member.memberId), email: member.email });

  return {
    app,
    member,
    authorization: `Bearer ${token}`,
    repo: <T extends object>(entity: Type<T>) => moduleFixture.get<Repository<T>>(getRepositoryToken(entity)),
  };
}
