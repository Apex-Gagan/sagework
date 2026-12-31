import { buildBVH, V } from './mesh.js';
export const log = (s) => fetch('/log', { method: 'POST', body: String(s) });
export const save = async (name, blob) => fetch('/save/' + name, { method: 'POST', body: blob });
export async function makeRenderer() {
  const ad = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); const big = { maxStorageBufferBindingSize: Math.min(ad.limits.maxStorageBufferBindingSize, 1 << 30), maxBufferSize: Math.min(ad.limits.maxBufferSize, 1 << 30) };
  const dev = await ad.requestDevice({ requiredLimits: big }); dev.addEventListener('uncapturederror', (e) => log('GPU: ' + e.error.message.slice(0, 900))); const code = await (await fetch('trace.wgsl')).text(); const mod = dev.createShaderModule({ code }); const info = await mod.getCompilationInfo(); for (const m of info.messages) if (m.type === 'error') await log(`WGSL ${m.lineNum}:${m.linePos} ${m.message}`);
  const pipe = await dev.createComputePipelineAsync({ layout: 'auto', compute: { module: mod, entryPoint: 'main' } }); const S = GPUBufferUsage.STORAGE, C = GPUBufferUsage.COPY_DST;
  const up = (d) => { const b = dev.createBuffer({ size: Math.max(16, d.byteLength), usage: S | C }); dev.queue.writeBuffer(b, 0, d); return b; };
  let fixed = null;
  // the people's pictures, one under another; a single empty one until they are given
  const wrap = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' }); const layers = (size, n) => dev.createTexture({ size: [size, size, n], format: 'rgba8unorm-srgb', usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT }); let pictures = layers(1, 2);
  return {
    dev,
    setPictures(list) { pictures = layers(1024, list.length); list.forEach((source, i) => source && dev.queue.copyExternalImageToTexture({ source }, { texture: pictures, origin: [0, 0, i] }, [1024, 1024])); },
    setStatic(mesh) { fixed = mesh ? buildBVH(mesh) : null; },
    // meshes -> {w,h,rgba float accum,ids}
    async render(mesh, { w, h, spp, view, elev = 0.05, yaw = 0, dist = 4200, sun = { dir: [-0.5, 0.78, 0.5], size: 0.055, col: [3.3, 3.08, 2.66] }, rim = { dir: [0.5, 0.62, -0.62], size: 0.05, col: [1.9, 1.78, 1.5] }, sky = 0.78, catcher = 0, shadow = 0.5, fade = [0, 0, 1e5, 2e5], fadeTop = 1e5, bounces = 7, gentle = 0 }) {
      const a = buildBVH(mesh); let parts = [a]; let root1 = 0; if (fixed) { const n0 = a.nodes.length / 8, t0 = a.count, o0 = a.objs.length / 4; root1 = n0; const nodes = fixed.nodes.slice(), I = new Uint32Array(nodes.buffer); for (let i = 0; i < nodes.length / 8; i++) I[i * 8 + 3] += I[i * 8 + 7] ? t0 : n0; const tris = fixed.tris.slice(), ti = new Uint32Array(tris.buffer); for (let i = 0; i < fixed.count; i++) ti[i * 12 + 3] += o0 << 12; parts.push({ nodes, tris, attr: fixed.attr, objs: fixed.objs }); }
      const join = (k) => { const n = parts.reduce((s, p) => s + p[k].length, 0), out = new Float32Array(n); const u = new Uint32Array(out.buffer); let o = 0; for (const p of parts) { u.set(new Uint32Array(p[k].buffer, p[k].byteOffset, p[k].length), o); o += p[k].length; } return out; };
      const bufs = ['nodes', 'tris', 'attr', 'objs'].map((k) => up(join(k))); const N = w * h; const acc = dev.createBuffer({ size: N * 16, usage: S | GPUBufferUsage.COPY_SRC }), ids = dev.createBuffer({ size: N * 16, usage: S | GPUBufferUsage.COPY_SRC }); const uni = dev.createBuffer({ size: 192, usage: GPUBufferUsage.UNIFORM | C });
      const target = view.at, eye = V.add(target, [Math.sin(yaw) * Math.cos(elev) * dist, Math.sin(elev) * dist, Math.cos(yaw) * Math.cos(elev) * dist]); const fwd = V.norm(V.sub(target, eye)), right = V.norm(V.cross(fwd, [0, 1, 0])), upv = V.cross(right, fwd); const hx = view.width / 2 / dist, hy = (hx * h) / w; const ud = new Float32Array(48); const put = (i, a) => ud.set(a, i * 4); const nd = (x) => V.norm(x);
      put(0, [...eye, 0]); put(1, [...V.mul(right, hx), 0]); put(2, [...V.mul(upv, hy), 0]); put(3, [...fwd, 0]); put(5, [...nd(sun.dir), Math.cos(sun.size)]); put(6, [...sun.col, 0]); put(7, [...nd(rim.dir), Math.cos(rim.size)]); put(8, [...rim.col, 0]); put(9, [root1, fixed ? 2 : 1, bounces, catcher ? 1 : 0]); put(10, fade); put(11, [sky, catcher, shadow, fadeTop]);
      const bind = dev.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [uni, ...bufs, acc, ids].map((buffer, binding) => ({ binding, resource: { buffer } })).concat({ binding: 7, resource: pictures.createView({ dimension: '2d-array' }) }, { binding: 8, resource: wrap }) });
      for (let s = 0; s < spp; s++) { put(4, [w, h, s + 1, spp]); dev.queue.writeBuffer(uni, 0, ud); const e = dev.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipe); p.setBindGroup(0, bind); p.dispatchWorkgroups(Math.ceil(w / 8), Math.ceil(h / 8)); p.end(); dev.queue.submit([e.finish()]); if (s % 4 === 3 || s === spp - 1) { await dev.queue.onSubmittedWorkDone(); if (gentle) await new Promise((r) => setTimeout(r, gentle)); } }
      const read = async (b) => { const r = dev.createBuffer({ size: N * 16, usage: GPUBufferUsage.MAP_READ | C }); const e = dev.createCommandEncoder(); e.copyBufferToBuffer(b, 0, r, 0, N * 16); dev.queue.submit([e.finish()]); await r.mapAsync(GPUMapMode.READ); const f = new Float32Array(r.getMappedRange()).slice(); r.unmap(); r.destroy(); return f; };
      const out = { w, h, spp, acc: await read(acc), ids: await read(ids) }; [...bufs, acc, ids, uni].forEach((b) => b.destroy()); return out;
    },
  };
}
const curve = (x, e) => { x *= e; const a = 2.51, b = 0.03, c = 2.43, d = 0.59, f = 0.14; x *= 0.72; return Math.min(1, (x * (a * x + b)) / (x * (c * x + d) + f)); };
const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
// linear accumulation -> 8-bit canvas; white: flatten on white, else keep transparency
export function develop(r, { exposure = 0.98, sat = 0.95, white = false, clean = 0 } = {}) {
  const c = new OffscreenCanvas(r.w, r.h), g = c.getContext('2d'), im = g.createImageData(r.w, r.h), d = im.data; for (let i = 0; i < r.w * r.h; i++) { const A0 = r.acc[i * 4 + 3] / r.spp, A = Math.max(0, A0 - clean * (1 - A0)); if (A <= 0.0005) { if (white) d.fill(255, i * 4, i * 4 + 4); continue; } let q = [0, 1, 2].map((k) => curve(r.acc[i * 4 + k] / r.spp / A0, exposure)); const l = q[0] * 0.2126 + q[1] * 0.7152 + q[2] * 0.0722; q = q.map((x) => srgb(Math.min(1, Math.max(0, l + (x - l) * sat)))); if (white) { for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round((q[k] * A + 1 - A) * 255); d[i * 4 + 3] = 255; } else { for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(q[k] * 255); d[i * 4 + 3] = Math.round(A * 255); } } g.putImageData(im, 0, 0); return c; }
export function onColour(c, col) { const o = new OffscreenCanvas(c.width, c.height), g = o.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); return o; }
