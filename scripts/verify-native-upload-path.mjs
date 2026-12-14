/**
 * Unit-level simulation of the residual native failure vs fixed path.
 * Does not require a device — asserts control-flow contracts.
 */
import assert from 'node:assert/strict';

function ensureFileUri(uri) {
  const trimmed = uri.trim();
  if (
    trimmed.startsWith('file://') ||
    trimmed.startsWith('content://') ||
    trimmed.startsWith('ph://') ||
    trimmed.startsWith('assets-library://')
  ) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) return `file://${trimmed}`;
  return trimmed;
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
      status === 413 ? 'file_too_large' : status === 429 ? 'rate_limited' : 'http';
    throw err;
  }
  return payload?.data ?? null;
}

// --- URI normalization ---
assert.equal(ensureFileUri('/data/user/0/app/cache/a.jpg'), 'file:///data/user/0/app/cache/a.jpg');
assert.equal(ensureFileUri('file:///tmp/a.jpg'), 'file:///tmp/a.jpg');
assert.equal(ensureFileUri('content://media/external/images/1'), 'content://media/external/images/1');

// --- Legacy RN failure shape (what user redbox showed) ---
function legacyFetchFormDataThrows() {
  // Simulates RN OkHttp/NSURL FormData+fetch throw mapped in apiRequest catch
  throw Object.assign(new Error('Network request failed'), { name: 'TypeError' });
}
let sawNetworkWrap = false;
try {
  try {
    legacyFetchFormDataThrows();
  } catch (err) {
    // client.ts catch → ApiClientError network
    const wrapped = new Error(
      'Could not reach Move Habibi servers. If you are online, the marketplace may be temporarily unavailable or the request was blocked.',
    );
    wrapped.code = 'network';
    wrapped.cause = err;
    throw wrapped;
  }
} catch (err) {
  sawNetworkWrap = err.code === 'network';
}
assert.equal(sawNetworkWrap, true, 'legacy path must surface as network ApiClientError');

// --- Durable path: uploadAsync returns HTTP result (no fetch throw) ---
const uploadAsyncResult = {
  status: 200,
  body: JSON.stringify({
    success: true,
    message: 'Photos uploaded',
    data: { id: 'draft-1', images: [{ id: 'img-1', url: '/uploads/x.jpg' }] },
  }),
};
const vehicle = interpretApiResponse(uploadAsyncResult.status, uploadAsyncResult.body);
assert.equal(vehicle.id, 'draft-1');
assert.equal(vehicle.images.length, 1);

// HTTP error bodies from Hostinger must not be swallowed as "network"
assert.throws(
  () =>
    interpretApiResponse(
      413,
      JSON.stringify({ success: false, message: 'File too large (max 8MB per image)' }),
    ),
  (err) => err.status === 413 && /too large/i.test(err.message),
);

assert.throws(
  () => interpretApiResponse(429, JSON.stringify({ success: false, message: 'Too many requests' })),
  (err) => err.status === 429 && err.code === 'rate_limited',
);

// mutateAsync vs mutate contract
function simulateMutateAsyncUnhandled() {
  const p = Promise.reject(new Error('ApiClientError network'));
  // void p  → unhandled rejection (LogBox). We assert the anti-pattern is recognized.
  return p;
}
let unhandled = false;
process.once('unhandledRejection', () => {
  unhandled = true;
});
simulateMutateAsyncUnhandled();
await new Promise((r) => setTimeout(r, 20));
assert.equal(unhandled, true, 'void mutateAsync leaves unhandled rejection');

function simulateMutate(onError) {
  Promise.reject(new Error('ApiClientError network')).catch((err) => onError(err));
}
let handled = false;
simulateMutate(() => {
  handled = true;
});
await new Promise((r) => setTimeout(r, 20));
assert.equal(handled, true, 'mutate/onError must swallow rejection');

console.log(
  JSON.stringify(
    {
      ok: true,
      checks: [
        'ensureFileUri',
        'legacy FormData+fetch → network wrap',
        'uploadAsync HTTP 200 parse',
        '413/429 not mislabeled network',
        'mutateAsync unhandled vs mutate handled',
      ],
    },
    null,
    2,
  ),
);
