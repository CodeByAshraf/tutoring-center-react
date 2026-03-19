import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // vitest config
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/services/**', 'src/utils/**', 'src/store/slices/**'],
      exclude: ['src/__tests__/**', 'src/data/**'],
      thresholds: {
        // أهداف التغطية — كل الـ critical paths يجب أن تكون مُختبَرة
        lines:      80,
        functions:  80,
        branches:   75,
        statements: 80,
      },
    },
  },
});
