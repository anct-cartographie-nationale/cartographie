import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { fileReplacement } from './vite-plugin-file-replacement';

export default defineConfig(({ command }) => {
  const isDev = command === 'serve';

  return {
    plugins: [
      fileReplacement('.wc', path.resolve(import.meta.dirname, './src')),
      react(),
      ...(isDev
        ? []
        : [
            dts({
              include: ['src/web-components/**/*', 'src/@types/**/*'],
              exclude: ['**/*.spec.*', '**/*.test.*', '**/*.e2e.*', '**/*.stories.*', 'src/web-components/doublures.tsx'],
              entryRoot: 'src',
              outDirs: 'dist-wc'
            })
          ])
    ],
    ...(isDev ? { root: 'src/web-components/demo' } : {}),
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src')
      }
    },
    define: {
      'process.env.NODE_ENV': JSON.stringify(isDev ? 'development' : 'production'),
      'process.env': JSON.stringify({ NODE_ENV: isDev ? 'development' : 'production' })
    },
    worker: {
      format: 'es',
      rolldownOptions: {
        output: {
          format: 'es'
        }
      }
    },
    build: {
      target: 'esnext',
      lib: {
        entry: path.resolve(import.meta.dirname, 'src/web-components/index.ts'),
        name: 'CartographieWebComponents',
        formats: ['es', 'umd'],
        fileName: (format) => `cartographie.${format}.js`
      },
      outDir: path.resolve(import.meta.dirname, 'dist-wc'),
      rolldownOptions: {
        external: [],
        output: {
          globals: {}
        }
      },
      sourcemap: true
    }
  };
});
