import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function turkishTtsProxy(): Plugin {
  const audioCache = new Map<string, Buffer>();

  return {
    name: 'turkish-tts-proxy',
    configureServer(server) {
      server.middlewares.use('/api/tts', async (req, res) => {
        try {
          const url = new URL(req.url || '', 'http://localhost');
          const text = (url.searchParams.get('text') || '').trim();
          const slow = url.searchParams.get('slow') === '1';
          const lang = url.searchParams.get('lang') === 'nl' ? 'nl' : 'tr';

          if (!text) {
            res.statusCode = 400;
            res.end('Missing text parameter');
            return;
          }

          const cacheKey = `${lang}:${slow ? 'slow:' : 'norm:'}${text}`;
          let audioBuffer = audioCache.get(cacheKey);

          if (!audioBuffer) {
            // Google Translate native TTS (tl=tr or tl=nl)
            const speedParam = slow ? '&ttsspeed=0.24' : '&ttsspeed=1';
            const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${lang}&client=tw-ob${speedParam}&q=${encodeURIComponent(
              text.slice(0, 190)
            )}`;

            const upstream = await fetch(ttsUrl, {
              headers: {
                'User-Agent':
                  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
                Referer: 'https://translate.google.com/',
              },
            });

            if (!upstream.ok) {
              res.statusCode = 502;
              res.end('Upstream TTS unavailable');
              return;
            }

            const arrayBuf = await upstream.arrayBuffer();
            audioBuffer = Buffer.from(arrayBuf);
            // Keep cache bounded
            if (audioCache.size > 400) {
              const firstKey = audioCache.keys().next().value;
              if (firstKey) audioCache.delete(firstKey);
            }
            audioCache.set(cacheKey, audioBuffer);
          }

          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'public, max-age=86400');
          res.end(audioBuffer);
        } catch {
          res.statusCode = 500;
          res.end('TTS error');
        }
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), turkishTtsProxy()],
  build: {
    rollupOptions: {
      output: {
        // Stable CSS filename so iOS PWA cached index.html NEVER hits a 404 on styles after a deploy!
        assetFileNames: (assetInfo) => {
          if (assetInfo.name && assetInfo.name.endsWith('.css')) {
            return 'assets/app.css';
          }
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
  server: {
    port: 5175,
    strictPort: false,
  },
});
