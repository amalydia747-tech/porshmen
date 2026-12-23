/**
 * Porshmens Studio Background Remover
 * Mode 1: AI Neural Cutout (@imgly/background-removal) — handles phone photos on tables/shelves/hands
 * Mode 2: Instant Studio Edge Flood-Fill — <100ms offline cutout for white/solid studio & Pinterest backgrounds
 * Both modes auto-trim empty transparent borders so bottles sit tall & centered on the Scent Bar & Gift Box.
 */

async function loadImageBitmapFromSource(source) {
  let blob = source;
  if (typeof source === 'string') {
    const res = await fetch(source, { mode: 'cors' });
    if (!res.ok) throw new Error(`Could not fetch image (${res.status})`);
    blob = await res.blob();
  }
  return { blob, bitmap: await createImageBitmap(blob) };
}

/**
 * Auto-crops empty transparent margins, caps max dimension to 1100px, and encodes transparent WebP (with PNG fallback)
 */
async function trimAndExportTransparent(canvas, baseName = 'studio-cutout') {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  const { data } = ctx.getImageData(0, 0, width, height);

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * 4 + 3];
      if (alpha > 14) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  let outCanvas = canvas;
  if (found && maxX > minX && maxY > minY) {
    const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.04);
    const sx = Math.max(0, minX - pad);
    const sy = Math.max(0, minY - pad);
    const sw = Math.min(width - sx, maxX - minX + 1 + pad * 2);
    const sh = Math.min(height - sy, maxY - minY + 1 + pad * 2);

    const maxDim = 1100;
    const scale = Math.min(1, maxDim / Math.max(sw, sh));
    const dw = Math.max(1, Math.round(sw * scale));
    const dh = Math.max(1, Math.round(sh * scale));

    outCanvas = document.createElement('canvas');
    outCanvas.width = dw;
    outCanvas.height = dh;
    const octx = outCanvas.getContext('2d');
    octx.drawImage(canvas, sx, sy, sw, sh, 0, 0, dw, dh);
  }

  const webpBlob = await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/webp', 0.92));
  if (webpBlob && webpBlob.type === 'image/webp') {
    return new File([webpBlob], `${baseName}.webp`, { type: 'image/webp' });
  }
  const pngBlob = await new Promise((resolve) => outCanvas.toBlob(resolve, 'image/png'));
  return new File([pngBlob], `${baseName}.png`, { type: 'image/png' });
}

/**
 * Mode 1: Real Browser AI Background Removal (dynamic import — 0 KB on storefront!)
 */
export async function removeBackgroundAI(source, onProgress) {
  onProgress?.('Preparing image...');
  const { blob } = await loadImageBitmapFromSource(source);

  onProgress?.('Loading Cutout Engine...');
  let removeBackground;
  try {
    ({ removeBackground } = await import('@imgly/background-removal'));
  } catch (err) {
    const msg = String(err?.message || err || '');
    if (/dynamically imported module|mime|module script|importing a module/i.test(msg)) {
      const stale = new Error('A newer version of Porshmens Studio is live — refreshing to load it...');
      stale.isStaleChunk = true;
      throw stale;
    }
    throw err;
  }

  const resultBlob = await removeBackground(blob, {
    device: 'cpu',
    proxyToWorker: false,
    model: 'isnet_fp16',
    output: { format: 'image/png', quality: 0.92 },
    progress: (key, current, total) => {
      if (!total) return;
      const pct = Math.min(99, Math.round((current / total) * 100));
      if (String(key).includes('fetch')) {
        onProgress?.(`Loading cutout model (${pct}%)...`);
      } else {
        onProgress?.(`Cutting out studio subject (${pct}%)...`);
      }
    },
  });

  onProgress?.('Trimming & optimizing transparent WebP...');
  const bitmap = await createImageBitmap(resultBlob);
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext('2d').drawImage(bitmap, 0, 0);

  return trimAndExportTransparent(canvas, `ai-cutout-${Date.now().toString(36)}`);
}

/**
 * Mode 2: Instant Border Flood-Fill Cutout (<100ms, works great for white/solid studio & Pinterest backgrounds)
 * Only removes pixels connected to the outer edges so white labels inside a bottle stay crisp!
 */
export async function removeSolidBackgroundFast(source, tolerance = 42, onProgress) {
  onProgress?.('Removing studio backdrop...');
  const { bitmap } = await loadImageBitmapFromSource(source);

  const maxWork = 1200;
  const scale = Math.min(1, maxWork / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(bitmap, 0, 0, w, h);

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Sample 4 corners to detect the backdrop color
  const sampleCoords = [
    [1, 1],
    [w - 2, 1],
    [1, h - 2],
    [w - 2, h - 2],
  ];
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  sampleCoords.forEach(([sx, sy]) => {
    const idx = (Math.max(0, sy) * w + Math.max(0, sx)) * 4;
    bgR += d[idx];
    bgG += d[idx + 1];
    bgB += d[idx + 2];
  });
  bgR /= 4;
  bgG /= 4;
  bgB /= 4;

  const tolSq = tolerance * tolerance * 3;
  const softTolSq = (tolerance + 22) * (tolerance + 22) * 3;
  const visited = new Uint8Array(w * h);
  const bgMask = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const colorDistSq = (pxIdx) => {
    const o = pxIdx * 4;
    const dr = d[o] - bgR;
    const dg = d[o + 1] - bgG;
    const db = d[o + 2] - bgB;
    return dr * dr + dg * dg + db * db;
  };

  const enqueueBorder = (x, y) => {
    const p = y * w + x;
    if (visited[p]) return;
    if (colorDistSq(p) <= tolSq) {
      visited[p] = 1;
      bgMask[p] = 1;
      queue[tail++] = p;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueueBorder(x, 0);
    enqueueBorder(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueueBorder(0, y);
    enqueueBorder(w - 1, y);
  }

  // BFS Flood-Fill from borders only
  while (head < tail) {
    const p = queue[head++];
    const x = p % w;
    const y = (p - x) / w;
    const neighbors = [
      x > 0 ? p - 1 : -1,
      x < w - 1 ? p + 1 : -1,
      y > 0 ? p - w : -1,
      y < h - 1 ? p + w : -1,
    ];
    for (let i = 0; i < 4; i++) {
      const np = neighbors[i];
      if (np >= 0 && !visited[np]) {
        visited[np] = 1;
        if (colorDistSq(np) <= tolSq) {
          bgMask[np] = 1;
          queue[tail++] = np;
        }
      }
    }
  }

  // Apply crisp alpha + 1px anti-aliased soft edge feathering
  for (let p = 0; p < w * h; p++) {
    if (bgMask[p]) {
      d[p * 4 + 3] = 0;
    } else {
      const x = p % w;
      const y = (p - x) / w;
      const touchesBg =
        (x > 0 && bgMask[p - 1]) ||
        (x < w - 1 && bgMask[p + 1]) ||
        (y > 0 && bgMask[p - w]) ||
        (y < h - 1 && bgMask[p + w]);
      if (touchesBg) {
        const dist = colorDistSq(p);
        if (dist < softTolSq) {
          const factor = Math.max(0.15, (dist - tolSq) / Math.max(1, softTolSq - tolSq));
          d[p * 4 + 3] = Math.round(d[p * 4 + 3] * factor);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  onProgress?.('Trimming & saving transparent WebP...');
  return trimAndExportTransparent(canvas, `studio-cutout-${Date.now().toString(36)}`);
}
