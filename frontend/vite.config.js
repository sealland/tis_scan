import { defineConfig, loadEnv } from 'vite';
import vue from '@vitejs/plugin-vue';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const base = env.VITE_BASE_PATH || '/';
  const stripTrailing = base.replace(/\/$/, '');

  return {
    base,
    plugins: [vue(), basicSsl()],
    server: {
      host: true,
      port: 5058,
      strictPort: true,
      proxy: {
        [`${stripTrailing}/api`]: {
          target: 'http://localhost:5057',
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${stripTrailing}/api`), '/api'),
        },
        [`${stripTrailing}/uploads`]: {
          target: 'http://localhost:5057',
          changeOrigin: true,
          rewrite: (path) => path.replace(new RegExp(`^${stripTrailing}/uploads`), '/uploads'),
        },
      },
    },
  };
});
