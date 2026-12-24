import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_JSON_FILES = ['unidad_01_en.json', 'unidad_01_pt.json'];

/**
 * Sirve los archivos JSON de unidades directamente desde la raíz en desarrollo
 * (sin caché para reflejar cambios al instante) y los copia a dist/ en build.
 */
function serveRootUnitJsons() {
  return {
    name: 'serve-root-unit-jsons',
    configureServer(server) {
      for (const fileName of ROOT_JSON_FILES) {
        const filePath = path.resolve(__dirname, fileName);
        server.middlewares.use(`/${fileName}`, (req, res, next) => {
          if (req.method !== 'GET' && req.method !== 'HEAD') {
            return next();
          }
          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-store');
            res.end(req.method === 'HEAD' ? undefined : content);
          } catch {
            res.statusCode = 404;
            res.end(JSON.stringify({ error: `${fileName} not found` }));
          }
        });
      }
    },
    writeBundle(options) {
      const outDir = options.dir
        ? path.resolve(options.dir)
        : path.resolve(__dirname, 'dist');
      fs.mkdirSync(outDir, { recursive: true });

      for (const fileName of ROOT_JSON_FILES) {
        const filePath = path.resolve(__dirname, fileName);
        if (fs.existsSync(filePath)) {
          fs.copyFileSync(filePath, path.join(outDir, fileName));
        }
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveRootUnitJsons()],
});
