/**
 * Removes the plain studio backdrop from a photo, off the main thread, so a portrait can stand in
 * front of text. Built for photos shot on a smooth grey or white backdrop, like shruti_founder.webp:
 *
 * 1. Model the backdrop: take each row's colour at the photo's left and right edges, then blur the
 *    pixels that match it into a smooth colour field (the backdrop is lit unevenly).
 * 2. Key: a pixel is subject when it is brighter, much darker, or warmer than the field there.
 * 3. Clean: drop specks, keep the large connected shapes, fill pinholes.
 * 4. Matte the edge band: each edge pixel's alpha is where it sits between the backdrop colour and
 *    the nearby subject colour, and its colour is unmixed from the backdrop, so hair keeps no grey rim.
 * 5. Shadow, for a photo that shows the floor: below `floor` the subject is told apart by warmth and
 *    brightness only, and what is darker than the floor becomes a soft, see-through shadow.
 *
 * Message in: { url, crop, floor } (as fractions of the photo). Message out: { bitmap } or { error }.
 */

export interface CutoutCrop {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Request {
  url: string;
  crop: CutoutCrop;
  /** Where the floor starts, as a fraction of the photo's height. Leave out if the crop has none. */
  floor?: number;
}

const lum = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

const clamp = (v: number, hi: number) => (v < 0 ? 0 : v > hi ? hi : v);

/** 0 to 1 with soft ends, as `t` goes from 0 to 1. */
const smooth = (t: number) => {
  const u = clamp(t, 1);
  return u * u * (3 - 2 * u);
};

/**
 * In-place separable box blur over `ch` interleaved channels, edges clamped. Sliding sums, and the
 * vertical pass keeps one running sum per row position so memory is read in order.
 */
function boxBlur(data: Float32Array, w: number, h: number, ch: number, r: number) {
  const row = w * ch;
  const inv = 1 / (2 * r + 1);
  const tmp = new Float32Array(data.length);
  const acc = new Float64Array(ch);
  for (let y = 0; y < h; y++) {
    const o = y * row;
    acc.fill(0);
    for (let k = -r; k <= r; k++) for (let c = 0; c < ch; c++) acc[c] += data[o + clamp(k, w - 1) * ch + c];
    for (let x = 0; x < w; x++) {
      const add = o + clamp(x + r + 1, w - 1) * ch;
      const sub = o + clamp(x - r, w - 1) * ch;
      for (let c = 0; c < ch; c++) {
        tmp[o + x * ch + c] = acc[c] * inv;
        acc[c] += data[add + c] - data[sub + c];
      }
    }
  }
  const sums = new Float64Array(row);
  for (let k = -r; k <= r; k++) {
    const o = clamp(k, h - 1) * row;
    for (let i = 0; i < row; i++) sums[i] += tmp[o + i];
  }
  for (let y = 0; y < h; y++) {
    const o = y * row;
    const add = clamp(y + r + 1, h - 1) * row;
    const sub = clamp(y - r, h - 1) * row;
    for (let i = 0; i < row; i++) {
      data[o + i] = sums[i] * inv;
      sums[i] += tmp[add + i] - tmp[sub + i];
    }
  }
}

/** Three box passes approximate a Gaussian blur. */
function gaussian(data: Float32Array, w: number, h: number, ch: number, r: number) {
  for (let i = 0; i < 3; i++) boxBlur(data, w, h, ch, r);
}

/**
 * Erode (`max` false) or dilate (`max` true) a 0/1 mask over a square window of 2r+1, by counting
 * the set pixels in a sliding window: all set to erode, any set to dilate.
 */
function morph(mask: Uint8Array, w: number, h: number, r: number, max: boolean): Uint8Array {
  const span = 2 * r + 1;
  const tmp = new Uint8Array(mask.length);
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let n = 0;
    for (let k = -r; k <= r; k++) n += mask[o + clamp(k, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = (max ? n > 0 : n === span) ? 1 : 0;
      n += mask[o + clamp(x + r + 1, w - 1)] - mask[o + clamp(x - r, w - 1)];
    }
  }
  const counts = new Int32Array(w);
  for (let k = -r; k <= r; k++) {
    const o = clamp(k, h - 1) * w;
    for (let x = 0; x < w; x++) counts[x] += tmp[o + x];
  }
  for (let y = 0; y < h; y++) {
    const o = y * w;
    const add = clamp(y + r + 1, h - 1) * w;
    const sub = clamp(y - r, h - 1) * w;
    for (let x = 0; x < w; x++) {
      const n = counts[x];
      out[o + x] = (max ? n > 0 : n === span) ? 1 : 0;
      counts[x] += tmp[add + x] - tmp[sub + x];
    }
  }
  return out;
}

/**
 * Keeps foreground shapes larger than `minShape` pixels and fills enclosed backdrop holes smaller
 * than `maxHole` pixels (4-connected).
 */
function tidy(mask: Uint8Array, w: number, h: number, minShape: number, maxHole: number): Uint8Array {
  const out = new Uint8Array(mask.length);
  const seen = new Uint8Array(mask.length);
  const stack = new Int32Array(mask.length);
  const region: number[] = [];
  for (let start = 0; start < mask.length; start++) {
    if (seen[start]) continue;
    const val = mask[start];
    let top = 0;
    let touches = false;
    region.length = 0;
    stack[top++] = start;
    seen[start] = 1;
    while (top) {
      const i = stack[--top];
      region.push(i);
      const x = i % w;
      const y = (i - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touches = true;
      if (x > 0 && !seen[i - 1] && mask[i - 1] === val) (seen[i - 1] = 1), (stack[top++] = i - 1);
      if (x < w - 1 && !seen[i + 1] && mask[i + 1] === val) (seen[i + 1] = 1), (stack[top++] = i + 1);
      if (y > 0 && !seen[i - w] && mask[i - w] === val) (seen[i - w] = 1), (stack[top++] = i - w);
      if (y < h - 1 && !seen[i + w] && mask[i + w] === val) (seen[i + w] = 1), (stack[top++] = i + w);
    }
    const fill = val ? region.length > minShape : !touches && region.length < maxHole;
    if (fill) for (const i of region) out[i] = 1;
  }
  return out;
}

async function cutout({ url, crop, floor = 1 }: Request): Promise<ImageBitmap> {
  const res = await fetch(url, { mode: 'cors' });
  if (!res.ok) throw new Error(`${res.status} fetching ${url}`);
  const bitmap = await createImageBitmap(await res.blob());
  const W = bitmap.width;
  const H = bitmap.height;

  // ---- 1. backdrop field, worked out on a quarter-size copy
  const sw = Math.max(16, Math.round(W / 4));
  const sh = Math.max(16, Math.round(H / 4));
  const small = new OffscreenCanvas(sw, sh).getContext('2d', { willReadFrequently: true })!;
  small.imageSmoothingQuality = 'high';
  small.drawImage(bitmap, 0, 0, sw, sh);
  const sp = small.getImageData(0, 0, sw, sh).data;

  const EDGE = 6;
  const rowBg = new Float32Array(sh * 3);
  const cols: number[] = [];
  for (let y = 0; y < sh; y++) {
    cols.length = 0;
    for (let x = 0; x < sw; x++) if (x < EDGE || x >= sw - EDGE) cols.push((y * sw + x) * 4);
    cols.sort((a, b) => lum(sp[a], sp[a + 1], sp[a + 2]) - lum(sp[b], sp[b + 1], sp[b + 2]));
    const m = cols[cols.length >> 1];
    rowBg.set([sp[m], sp[m + 1], sp[m + 2]], y * 3);
  }

  let bgMask: Uint8Array = new Uint8Array(sw * sh);
  for (let y = 0; y < sh; y++) {
    const [br, bg, bb] = [rowBg[y * 3], rowBg[y * 3 + 1], rowBg[y * 3 + 2]];
    const lb = lum(br, bg, bb);
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      const r = sp[i];
      const b = sp[i + 2];
      if (Math.abs(lum(r, sp[i + 1], b) - lb) < 22 && Math.abs(r - b - (br - bb)) < 9) bgMask[y * sw + x] = 1;
    }
  }
  // grow the subject a little, so its edge pixels don't leak into the backdrop colour
  bgMask = morph(bgMask, sw, sh, 2, false);

  const acc = new Float32Array(sw * sh * 4);
  for (let p = 0; p < sw * sh; p++) {
    const m = bgMask[p];
    acc[p * 4] = m;
    acc[p * 4 + 1] = sp[p * 4] * m;
    acc[p * 4 + 2] = sp[p * 4 + 1] * m;
    acc[p * 4 + 3] = sp[p * 4 + 2] * m;
  }
  gaussian(acc, sw, sh, 4, 18);
  const field = new Float32Array(sw * sh * 3);
  for (let p = 0; p < sw * sh; p++) {
    const m = acc[p * 4];
    const y = Math.floor(p / sw);
    for (let c = 0; c < 3; c++)
      field[p * 3 + c] = m > 0.012 ? Math.min(255, acc[p * 4 + 1 + c] / m) : rowBg[y * 3 + c];
  }

  // ---- the crop we actually return
  const cx = Math.round(crop.x * W);
  const cy = Math.round(crop.y * H);
  const cw = Math.min(W - cx, Math.round(crop.w * W));
  const chh = Math.min(H - cy, Math.round(crop.h * H));
  const full = new OffscreenCanvas(cw, chh);
  const fctx = full.getContext('2d', { willReadFrequently: true })!;
  fctx.drawImage(bitmap, cx, cy, cw, chh, 0, 0, cw, chh);
  bitmap.close();
  const img = fctx.getImageData(0, 0, cw, chh);
  const px = img.data;
  const N = cw * chh;

  // backdrop colour at every crop pixel, bilinear from the quarter-size field
  const B = new Float32Array(N * 3);
  for (let y = 0; y < chh; y++) {
    const fy = Math.min(sh - 1, Math.max(0, ((y + cy + 0.5) * sh) / H - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(sh - 1, y0 + 1);
    const ty = fy - y0;
    for (let x = 0; x < cw; x++) {
      const fx = Math.min(sw - 1, Math.max(0, ((x + cx + 0.5) * sw) / W - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(sw - 1, x0 + 1);
      const tx = fx - x0;
      for (let c = 0; c < 3; c++) {
        const top = field[(y0 * sw + x0) * 3 + c] * (1 - tx) + field[(y0 * sw + x1) * 3 + c] * tx;
        const bot = field[(y1 * sw + x0) * 3 + c] * (1 - tx) + field[(y1 * sw + x1) * 3 + c] * tx;
        B[(y * cw + x) * 3 + c] = top * (1 - ty) + bot * ty;
      }
    }
  }

  // the unshaded floor's brightness in each crop row, from the photo's edges, evened out
  const floorY = Math.round(floor * H) - cy;
  const floorLum = new Float32Array(chh);
  for (let y = Math.max(0, floorY); y < chh; y++) {
    const row = Math.round(((y + cy) * sh) / H);
    let sum = 0;
    for (let k = -6; k <= 6; k++) {
      const o = clamp(row + k, sh - 1) * 3;
      sum += lum(rowBg[o], rowBg[o + 1], rowBg[o + 2]);
    }
    floorLum[y] = sum / 13;
  }

  // ---- 2. key: soft alpha from the distance to the backdrop
  const T0 = 9;
  const T1 = 26;
  const soft = new Float32Array(N);
  /** The photo's own brightness, kept for the shadow: the edge matting below rewrites `px`. */
  const source = new Float32Array(N);
  let hard: Uint8Array = new Uint8Array(N);
  for (let p = 0; p < N; p++) {
    const r = px[p * 4];
    const g = px[p * 4 + 1];
    const b = px[p * 4 + 2];
    const br = B[p * 3];
    const bb = B[p * 3 + 2];
    const l = lum(r, g, b);
    const lb = lum(br, B[p * 3 + 1], bb);
    const dw = r - b - (br - bb);
    const y = Math.floor(p / cw);
    let d: number;
    if (y >= floorY) {
      // darker is shadow here, and shadows are slightly warm
      d = Math.max(l - Math.max(lb, floorLum[y]), (dw - 7) * 2.2);
    } else {
      // darker counts a little less (soft shadows), warmth counts more (cream on grey)
      d = Math.max(l > lb ? l - lb : (lb - l) * 0.85, Math.abs(dw) * 2.2);
    }
    const a = smooth((d - T0) / (T1 - T0));
    source[p] = l;
    soft[p] = a;
    hard[p] = a > 0.5 ? 1 : 0;
  }

  // ---- 3. clean: open, close, keep big shapes, fill pinholes
  hard = morph(morph(hard, cw, chh, 1, false), cw, chh, 1, true);
  hard = morph(morph(hard, cw, chh, 1, true), cw, chh, 1, false);
  const keep = tidy(hard, cw, chh, 2500, 150);

  // ---- 4. matte the edge band
  const sure = morph(keep, cw, chh, 3, false);
  const near = morph(keep, cw, chh, 3, true);
  const fg = new Float32Array(N * 4);
  for (let p = 0; p < N; p++) {
    const m = sure[p];
    fg[p * 4] = m;
    fg[p * 4 + 1] = px[p * 4] * m;
    fg[p * 4 + 2] = px[p * 4 + 1] * m;
    fg[p * 4 + 3] = px[p * 4 + 2] * m;
  }
  gaussian(fg, cw, chh, 4, 5);

  const alpha = new Float32Array(N);
  for (let p = 0; p < N; p++) {
    if (sure[p]) {
      alpha[p] = 1;
      continue;
    }
    if (!near[p]) {
      px[p * 4] = px[p * 4 + 1] = px[p * 4 + 2] = 0;
      continue;
    }
    const c = [px[p * 4], px[p * 4 + 1], px[p * 4 + 2]];
    const b = [B[p * 3], B[p * 3 + 1], B[p * 3 + 2]];
    const wgt = fg[p * 4];
    let f = c;
    let a = soft[p];
    if (wgt >= 0.008) {
      f = [fg[p * 4 + 1] / wgt, fg[p * 4 + 2] / wgt, fg[p * 4 + 3] / wgt];
      const v = [f[0] - b[0], f[1] - b[1], f[2] - b[2]];
      const den = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
      if (den >= 120) a = ((c[0] - b[0]) * v[0] + (c[1] - b[1]) * v[1] + (c[2] - b[2]) * v[2]) / den;
    }
    a = Math.pow(Math.min(1, Math.max(0, a)), 1.15);
    if (a < 0.04) {
      px[p * 4] = px[p * 4 + 1] = px[p * 4 + 2] = 0;
      continue;
    }
    for (let k = 0; k < 3; k++) {
      let col = (c[k] - (1 - a) * b[k]) / a;
      if (a < 0.4) col = f[k] * (1 - a / 0.4) + col * (a / 0.4);
      px[p * 4 + k] = col;
    }
    alpha[p] = a;
  }

  // a touch of smoothing on the alpha only (Gaussian, sigma about 0.45)
  const K0 = 0.855;
  const K1 = 0.0725;
  const tmp = new Float32Array(N);
  for (let y = 0; y < chh; y++)
    for (let x = 0; x < cw; x++) {
      const p = y * cw + x;
      tmp[p] = alpha[p] * K0 + (alpha[x > 0 ? p - 1 : p] + alpha[x < cw - 1 ? p + 1 : p]) * K1;
    }
  for (let y = 0; y < chh; y++)
    for (let x = 0; x < cw; x++) {
      const p = y * cw + x;
      px[p * 4 + 3] = (tmp[p] * K0 + (tmp[y > 0 ? p - cw : p] + tmp[y < chh - 1 ? p + cw : p]) * K1) * 255;
    }

  // ---- 5. shadow: how much darker than the bare floor, read clear of the subject and blurred in
  // under its edges, then laid behind it in black. Fades out towards the wall and the crop's edges.
  if (floorY < chh) {
    const top = Math.max(0, floorY);
    const rows = chh - top;
    const shade = new Float32Array(cw * rows * 2);
    for (let i = 0; i < cw * rows; i++) {
      const p = top * cw + i;
      if (near[p]) continue;
      const ref = floorLum[top + Math.floor(i / cw)];
      shade[i * 2] = 1;
      shade[i * 2 + 1] = Math.max(0, 1 - source[p] / ref - 0.03);
    }
    gaussian(shade, cw, rows, 2, 4);
    for (let i = 0; i < cw * rows; i++) {
      const weight = shade[i * 2];
      if (weight < 0.001) continue;
      const x = i % cw;
      const y = Math.floor(i / cw);
      const side = smooth(Math.min(x, cw - 1 - x) / (cw * 0.16));
      const ends = smooth(y / (H * 0.06)) * smooth((rows - 1 - y) / (H * 0.05));
      const s = (shade[i * 2 + 1] / weight) * side * ends;
      const o = (top * cw + i) * 4;
      const a = px[o + 3] / 255;
      const out = a + s * (1 - a);
      if (out <= 0) continue;
      for (let k = 0; k < 3; k++) px[o + k] = (px[o + k] * a) / out;
      px[o + 3] = out * 255;
    }
  }

  fctx.putImageData(img, 0, 0);
  // handed over as a bitmap, not encoded: the page draws it straight onto a canvas
  return full.transferToImageBitmap();
}

self.onmessage = (event: MessageEvent<Request>) => {
  cutout(event.data).then(
    (bitmap) => self.postMessage({ bitmap }, { transfer: [bitmap] }),
    (error: unknown) => self.postMessage({ error: String(error) }),
  );
};
