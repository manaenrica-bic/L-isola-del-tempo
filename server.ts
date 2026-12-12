import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Cache in memoria per riprodurre istantaneamente le frasi già sintetizzate
const MAX_CACHE_ENTRIES = 120;
const ttsCache = new Map<string, string>();

function setCache(key: string, value: string): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, value);
}

/**
 * Sintetizza voce neurale naturale (Italiano: it-IT-IsabellaNeural, Marocchino: ar-MA-MounaNeural)
 */
async function synthesizeEdgeTts(text: string, language: 'it-IT' | 'ar-MA'): Promise<Buffer> {
  const voiceName = language === 'ar-MA' ? 'ar-MA-MounaNeural' : 'it-IT-IsabellaNeural';
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);

  return new Promise<Buffer>((resolve, reject) => {
    const timeout = setTimeout(() => {
      try {
        tts.close();
      } catch {
        // Ignora
      }
      reject(new Error('Timeout Edge TTS'));
    }, 8000);

    try {
      const { audioStream } = tts.toStream(text);
      const chunks: Buffer[] = [];

      audioStream.on('data', (chunk: Buffer) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });

      audioStream.on('end', () => {
        clearTimeout(timeout);
        try {
          tts.close();
        } catch {
          // Ignora
        }
        const result = Buffer.concat(chunks);
        if (result.length === 0) {
          reject(new Error('Audio Edge TTS vuoto'));
        } else {
          resolve(result);
        }
      });

      audioStream.on('error', (err: Error) => {
        clearTimeout(timeout);
        try {
          tts.close();
        } catch {
          // Ignora
        }
        reject(err);
      });
    } catch (err) {
      clearTimeout(timeout);
      try {
        tts.close();
      } catch {
        // Ignora
      }
      reject(err);
    }
  });
}

function splitTextForFallback(text: string, maxLen = 170): string[] {
  if (text.length <= maxLen) return [text];
  const words = text.split(/\s+/);
  const parts: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxLen) {
      if (current) parts.push(current.trim());
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) parts.push(current.trim());
  return parts;
}

async function synthesizeGoogleTranslateTts(
  text: string,
  language: 'it-IT' | 'ar-MA'
): Promise<Buffer> {
  const tl = language === 'ar-MA' ? 'ar' : 'it';
  const segments = splitTextForFallback(text);
  const buffers: Buffer[] = [];

  for (const seg of segments) {
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
      seg
    )}&tl=${tl}&client=tw-ob`;
    const response = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    if (!response.ok) {
      throw new Error(`Fallback TTS HTTP ${response.status}`);
    }
    const arrBuf = await response.arrayBuffer();
    buffers.push(Buffer.from(arrBuf));
  }

  return Buffer.concat(buffers);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const language: 'it-IT' | 'ar-MA' = req.body?.language === 'ar-MA' ? 'ar-MA' : 'it-IT';

    if (!rawText || rawText.length > 500) {
      res.status(400).json({ available: false, error: 'Testo non valido.' });
      return;
    }

    const cacheKey = `${language}:${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ available: true, audioBase64: cached, mimeType: 'audio/mpeg' });
      return;
    }

    try {
      let mp3Buffer: Buffer;
      try {
        mp3Buffer = await synthesizeEdgeTts(rawText, language);
      } catch {
        mp3Buffer = await synthesizeGoogleTranslateTts(rawText, language);
      }

      const base64Audio = mp3Buffer.toString('base64');
      setCache(cacheKey, base64Audio);
      res.json({ available: true, audioBase64: base64Audio, mimeType: 'audio/mpeg' });
    } catch (err) {
      console.warn('Servizio TTS remoto non raggiungibile:', err);
      res.json({ available: false });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server avviato su http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Impossibile avviare il server:', err);
  process.exit(1);
});
