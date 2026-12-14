/**
 * Exports the procedural plumber to public/models/plumber.glb.
 * Run with: npm run model:export
 */
import { writeFile } from 'node:fs/promises';
import { Canvas, ImageData } from '@napi-rs/canvas';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { buildPlumber } from '../src/plumber/buildPlumber.ts';

// GLTFExporter reads Blobs through FileReader, which Node lacks.
class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onload: (() => void) | null = null;
  onloadend: (() => void) | null = null;
  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((buf) => this.done(buf));
  }
  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((buf) => this.done(`data:${blob.type};base64,${Buffer.from(buf).toString('base64')}`));
  }
  private done(result: ArrayBuffer | string) {
    this.result = result;
    this.onload?.();
    this.onloadend?.();
  }
}
(globalThis as Record<string, unknown>).FileReader ??= NodeFileReader;

// It also encodes textures to PNG through an OffscreenCanvas; back that with @napi-rs/canvas.
class NodeOffscreenCanvas extends Canvas {
  async convertToBlob({ type = 'image/png' } = {}) {
    return new Blob([new Uint8Array(await this.encode('png'))], { type });
  }
}
(globalThis as Record<string, unknown>).OffscreenCanvas ??= NodeOffscreenCanvas;
(globalThis as Record<string, unknown>).ImageData ??= ImageData;

const model = buildPlumber();

// glTF normal maps use the opposite green-channel convention to three.js meshes without
// tangents. The exporter would flip it via drawImage, which can't take raw pixel data,
// so bake the flip into a copy of each (procedural) normal map here instead.
const flipped = new Map<THREE.Texture, THREE.Texture>();
model.traverse((o) => {
  const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
  if (!m?.normalMap || !(m.normalMap instanceof THREE.DataTexture) || m.normalScale.y <= 0) return;
  let t = flipped.get(m.normalMap);
  if (!t) {
    const src = m.normalMap.image as { data: Uint8Array; width: number; height: number };
    const data = src.data.slice();
    for (let i = 1; i < data.length; i += 4) data[i] = 255 - data[i];
    const copy = m.normalMap.clone();
    copy.image = { data, width: src.width, height: src.height };
    copy.needsUpdate = true;
    t = copy;
    flipped.set(m.normalMap, t);
  }
  m.normalMap = t;
  m.normalScale.y *= -1;
});
const glb = (await new GLTFExporter().parseAsync(model, { binary: true })) as ArrayBuffer;
const out = new URL('../public/models/plumber.glb', import.meta.url);
await writeFile(out, Buffer.from(glb));
console.log(`Wrote ${out.pathname} (${(glb.byteLength / 1024).toFixed(0)} KiB)`);
