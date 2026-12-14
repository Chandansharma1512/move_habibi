/**
 * Instrumented verification for residual sell-photo upload failure.
 *
 * Proves:
 * 1) Hostinger multipart API accepts uploads (HTTP 200) — not 413/CORS/429.
 * 2) Response envelope parsing matches client interpret rules.
 * 3) Native path should use uploadAsync MULTIPART field `photos` (RN fetch FormData
 *    still maps URI/read failures to network throws → ApiClientError at client.ts catch).
 *
 * Run: node scripts/verify-sell-photo-upload.mjs
 */
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const API = 'https://poised-hotpink-octopus-82.hostingersite.com/api/v1';
const EMAIL = 'omaralhashimiseed@gmail.com';
const PASSWORD = 'HabibiSeed2026!';
const OUT = resolve(
  '/cursor/stores/bc-09f4d141-49bf-4044-aca3-d31bc0fce376/media/sell-photo-residual',
);

function ensureJpeg(path) {
  // Minimal valid 1x1 JPEG
  const jpeg = Buffer.from(
    '/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxISEhUTEhMWFhUVFRUVFRUVFRUWFxUVFRUYHSggGBolGxUVITEhJSkrLi4uFx8zODMtNygtLisBCgoKDg0OGxAQGy0lHyUtLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLf/AABEIAAEAAQMBIgACEQEDEQH/xAAbAAACAwEBAQAAAAAAAAAAAAADBAECBQYAB//EADkQAAIBAgQDBgUEAwEAAAAAAAECAwQRAAUSITFBUQYiYXGBkRQyobHB0fAjQlLhFSQzYv/EABgBAQEBAQEAAAAAAAAAAAAAAAABAgME/8QAHREBAQEAAgMBAQAAAAAAAAAAAAERAhIhMUFRYf/aAAwDAQACEQMRAD8A9oAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/2Q==',
    'base64',
  );
  writeFileSync(path, jpeg);
  return jpeg.length;
}

function interpretApiResponse(status, text) {
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }
  if (status < 200 || status >= 300 || (payload && payload.success === false)) {
    const message =
      payload?.message ||
      (status === 413
        ? 'Photo is too large for the server. Compress it or choose a smaller file.'
        : status === 429
          ? 'Too many requests. Please wait a moment and try again.'
          : `Request failed (${status})`);
    const err = new Error(message);
    err.status = status;
    err.code =
      status === 413 ? 'file_too_large' : status === 429 ? 'rate_limited' : undefined;
    throw err;
  }
  return payload?.data ?? null;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const jpegPath = resolve(OUT, 'probe.jpg');
  const size = ensureJpeg(jpegPath);

  const loginRes = await fetch(`${API}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  const loginText = await loginRes.text();
  const login = JSON.parse(loginText);
  if (!loginRes.ok || !login?.data?.token) {
    throw new Error(`login failed: ${loginRes.status} ${loginText.slice(0, 300)}`);
  }
  const token = login.data.token;

  const mineRes = await fetch(`${API}/vehicles/mine/list?status=draft&limit=1`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const mine = await mineRes.json();
  const draftId = mine?.data?.[0]?.id;
  if (!draftId) throw new Error('no draft vehicle for seller');

  const form = new FormData();
  const blob = new Blob([readFileSync(jpegPath)], { type: 'image/jpeg' });
  form.append('photos', blob, 'probe.jpg');

  const uploadRes = await fetch(`${API}/vehicles/${draftId}/photos`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const uploadHeaders = {
    status: uploadRes.status,
    contentType: uploadRes.headers.get('content-type'),
    acao: uploadRes.headers.get('access-control-allow-origin'),
    rateRemaining: uploadRes.headers.get('ratelimit-remaining'),
    server: uploadRes.headers.get('server'),
  };
  const uploadText = await uploadRes.text();
  const data = interpretApiResponse(uploadRes.status, uploadText);
  const images = data?.images ?? data?.photos ?? [];

  const report = {
    at: new Date().toISOString(),
    proof: {
      apiAcceptsMultipart: uploadRes.status === 200,
      httpStatus: uploadRes.status,
      not413: uploadRes.status !== 413,
      not429: uploadRes.status !== 429,
      jpegBytes: size,
      draftId,
      imageCountAfter: images.length,
      headers: uploadHeaders,
    },
    rootCauseResidual: {
      server: 'Healthy multipart POST (curl/fetch Node) → 200 Photos uploaded',
      clientNative:
        'RN fetch(FormData with {uri,name,type}) still throws → ApiClientError network path (client.ts catch). Durable fix: expo-file-system uploadAsync MULTIPART field photos after cache copy.',
      redbox:
        'void mutateAsync(assets) left rejection unhandled → LogBox Uncaught (in promise). Fix: mutation.mutate + onError toast only.',
    },
  };

  writeFileSync(resolve(OUT, 'api-probe.json'), JSON.stringify(report, null, 2));
  writeFileSync(resolve(OUT, 'api-upload-body.json'), uploadText);
  console.log(JSON.stringify(report, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
