import { defineConfig } from 'vitest/config';
import swc from 'unplugin-swc';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  // Resolves the path aliases declared in tsconfig.json, including the ones
  // added by `nest g library`.
  plugins: [
    tsconfigPaths(),
    // vitest 기본 변환기(esbuild)는 emitDecoratorMetadata를 지원하지 않아서,
    // NestJS의 생성자 타입 주입과 TypeORM의 컬럼 타입 추론을 위해 SWC로 변환합니다.
    swc.vite({ module: { type: 'es6' } }),
  ],
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts'],
  },
});
