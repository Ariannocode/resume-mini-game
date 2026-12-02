import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';

const MAX_GZIP_BYTES = 500 * 1024;
const PUBLIC_DIR = path.resolve('public');

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(full)));
    } else {
      files.push(full);
    }
  }
  return files;
}

async function main() {
  const files = await walk(PUBLIC_DIR);
  let totalRaw = 0;
  let totalGzip = 0;

  for (const file of files) {
    const buf = await fs.readFile(file);
    const gz = zlib.gzipSync(buf, { level: 9 });
    totalRaw += buf.length;
    totalGzip += gz.length;
    const rel = path.relative(PUBLIC_DIR, file).replace(/\\/g, '/');
    console.log(`  ${rel.padEnd(32)} raw=${String(buf.length).padStart(6)}B  gzip=${String(gz.length).padStart(6)}B`);
  }

  console.log(`\nTotal client assets: ${(totalRaw / 1024).toFixed(2)} KB raw | ${(totalGzip / 1024).toFixed(2)} KB gzipped`);
  console.log(`Budget limit: ${(MAX_GZIP_BYTES / 1024).toFixed(0)} KB gzipped`);

  if (totalGzip > MAX_GZIP_BYTES) {
    console.error('FAIL: Client bundle exceeds 500KB gzipped limit!');
    process.exit(1);
  }
  console.log('PASS: Client bundle is strictly within budget.');
}

main();
