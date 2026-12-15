import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages 서브경로 배포와 로컬 프리뷰 모두에서 안전하게 동작하도록 상대 경로('./') 사용
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
});
