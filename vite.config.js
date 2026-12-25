import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';

function serveLocalAssetsPlugin() {
  const assetsRoot = path.resolve(__dirname, 'assets');
  const mimeTypes = {
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };

  return {
    name: 'serve-local-assets',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url === '/admin' || req.url === '/admin/') {
          req.url = '/admin.html';
        }
        next();
      });
      server.middlewares.use('/assets', (req, res, next) => {
        const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
        const ext = path.extname(cleanUrl).toLowerCase();
        if (!mimeTypes[ext]) return next();
        const filePath = path.join(assetsRoot, cleanUrl);
        if (filePath.startsWith(assetsRoot) && fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
          const contentType = mimeTypes[ext];
          const stat = fs.statSync(filePath);

          if (ext === '.mp4' || ext === '.webm') {
            const range = req.headers.range;
            if (range) {
              const parts = range.replace(/bytes=/, '').split('-');
              const start = parseInt(parts[0], 10);
              const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
              const chunkSize = end - start + 1;
              res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${stat.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunkSize,
                'Content-Type': contentType,
              });
              fs.createReadStream(filePath, { start, end }).pipe(res);
              return;
            }
            res.writeHead(200, {
              'Content-Length': stat.size,
              'Accept-Ranges': 'bytes',
              'Content-Type': contentType,
            });
            fs.createReadStream(filePath).pipe(res);
            return;
          }

          res.setHeader('Content-Type', contentType);
          res.setHeader('Cache-Control', 'no-cache');
          fs.createReadStream(filePath).pipe(res);
          return;
        }
        next();
      });
    },
    closeBundle() {
      const distAssets = path.resolve(__dirname, 'dist', 'assets');
      if (fs.existsSync(assetsRoot)) {
        fs.cpSync(assetsRoot, distAssets, {
          recursive: true,
          filter: (src) => !src.includes(`${path.sep}new-assets`),
        });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveLocalAssetsPlugin()],
  publicDir: 'public',
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        admin: path.resolve(__dirname, 'admin.html'),
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
    allowedHosts: true,
    watch: {
      ignored: ['**/*.mp4', '**/*.mov', '**/*.jpg', '**/*.jpeg', '**/*.png', '**/assets/**'],
    },
  },
});
