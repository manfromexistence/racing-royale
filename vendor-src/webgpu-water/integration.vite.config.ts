import { defineConfig } from 'vite';
import glsl from 'vite-plugin-glsl';

export default defineConfig({
  plugins: [glsl()],
  build: {
    lib: {
      entry: 'integration.ts',
      formats: ['es'],
      fileName: 'webgpu-water',
    },
    outDir: '../../public/vendor/webgpu-water',
    emptyOutDir: false,
    target: 'es2022',
  },
});
