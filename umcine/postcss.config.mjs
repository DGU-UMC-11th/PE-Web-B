// Vite 플러그인(@tailwindcss/vite) 대신 PostCSS 플러그인으로 Tailwind CSS v4를 적용해요.
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
