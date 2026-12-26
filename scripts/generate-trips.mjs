// Reads public/travel/<slug>/meta.json plus images and writes lib/trips.generated.json.
// Runs before dev/build so the server never touches the filesystem or sharp at request time
// (neither exists on Cloudflare Workers).
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const travelDir = path.join(root, 'public/travel');
const outFile = path.join(root, 'lib/trips.generated.json');

async function blurDataURL(filePath) {
  try {
    const buffer = await sharp(filePath)
      .rotate()
      .resize(16, 12, { fit: 'cover' })
      .blur()
      .toBuffer();
    return `data:image/jpeg;base64,${buffer.toString('base64')}`;
  } catch {
    return undefined;
  }
}

const entries = await readdir(travelDir, { withFileTypes: true });
const trips = [];

for (const entry of entries.filter(e => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
  const slug = entry.name;
  let meta;
  try {
    meta = JSON.parse(await readFile(path.join(travelDir, slug, 'meta.json'), 'utf-8'));
  } catch {
    continue; // Skip folders without valid meta.json
  }

  const images = await Promise.all((meta.images ?? []).map(async img => ({
    src: `/travel/${slug}/${img.file}`,
    alt: img.alt,
    caption: img.caption,
    blurDataURL: await blurDataURL(path.join(travelDir, slug, img.file)),
  })));

  trips.push({
    slug,
    title: meta.title,
    date: meta.date,
    location: meta.location,
    description: meta.description,
    lat: meta.lat,
    lng: meta.lng,
    order: meta.order,
    images,
  });
}

await writeFile(outFile, `${JSON.stringify(trips, null, 2)}\n`);
console.log(`[trips] wrote ${trips.length} trips to ${path.relative(root, outFile)}`);
