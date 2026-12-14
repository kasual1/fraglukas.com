/**
 * Exports the procedural plumber to public/models/plumber.glb.
 * Run with: npm run model:export
 */
import { writeFile } from 'node:fs/promises';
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

const model = buildPlumber();
const glb = (await new GLTFExporter().parseAsync(model, { binary: true })) as ArrayBuffer;
const out = new URL('../public/models/plumber.glb', import.meta.url);
await writeFile(out, Buffer.from(glb));
console.log(`Wrote ${out.pathname} (${(glb.byteLength / 1024).toFixed(0)} KiB)`);
