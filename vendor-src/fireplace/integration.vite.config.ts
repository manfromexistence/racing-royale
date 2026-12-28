import { defineConfig, mergeConfig } from 'vite';
import baseConfig from './vite.config';

export default mergeConfig(baseConfig, defineConfig({
  base: '/',
  build: {
    lib: {
      entry: 'integration.ts',
      formats: ['es'],
      fileName: 'fireplace',
    },
    outDir: '../../public/vendor/fireplace',
    emptyOutDir: false,
    target: 'es2022',
  },
}));
