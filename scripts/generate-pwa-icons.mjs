import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'public', 'logo-source.png');
const publicDir = join(root, 'public');

async function main() {
  const sizes = [
    { file: 'favicon-32.png', size: 32 },
    { file: 'favicon-48.png', size: 48 },
    { file: 'pwa-192.png', size: 192 },
    { file: 'pwa-512.png', size: 512 },
  ];

  for (const { file, size } of sizes) {
    await sharp(source).resize(size, size, { fit: 'cover' }).png().toFile(join(publicDir, file));
  }

  console.log('Wrote favicon and PWA PNGs from public/logo-source.png');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});