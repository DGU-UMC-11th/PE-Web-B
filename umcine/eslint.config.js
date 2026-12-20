import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['.next', 'next-env.d.ts']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      // Next.js 전용 export(metadata, generateMetadata 등)를 허용하는 설정이에요.
      reactRefresh.configs.next,
    ],
    languageOptions: {
      // Server Component는 Node.js에서, Client Component는 브라우저에서 실행돼요.
      globals: { ...globals.browser, ...globals.node },
    },
  },
])
