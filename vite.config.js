import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function swCacheVersionPlugin() {
  return {
    name: 'duolio-sw-cache-version',
    closeBundle() {
      const pkgPath = resolve(process.cwd(), 'package.json');
      const swPath = resolve(process.cwd(), 'dist', 'sw.js');
      if (!existsSync(swPath)) return;

      const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
      const cacheVersion = `duolio-${pkg.version}-${Date.now()}`;
      const swContent = readFileSync(swPath, 'utf8');
      writeFileSync(
        swPath,
        swContent.replaceAll('__DUOLIO_CACHE_VERSION__', cacheVersion),
        'utf8'
      );
    },
  };
}

export default defineConfig({
  base: '/duolio/',
  plugins: [react(), tailwindcss(), swCacheVersionPlugin()],
});
