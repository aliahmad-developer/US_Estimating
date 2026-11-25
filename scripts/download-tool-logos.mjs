/**
 * Run once on a machine with outbound HTTPS access:
 *   node scripts/download-tool-logos.mjs
 *
 * Downloads vendor-hosted assets without tracing, redrawing, cropping, or recoloring.
 * Two vector files (AutoCAD, Microsoft Project) already ship in public/brand-logos;
 * this script never replaces them.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const folder = path.resolve('public/brand-logos');
await mkdir(folder, { recursive: true });

const brands = [
  {
    name: 'Bluebeam', file: 'bluebeam.webp',
    source: 'https://images.credly.com/images/90819aed-332b-4f4e-9b60-ecdb7508de8c/blob.png',
    expected: 'image/png',
    provenance: 'Bluebeam, Inc. official organization page on Credly',
  },
  {
    name: 'PlanSwift', file: 'planswift-current.webp',
    source: 'https://www.planswift.com/wp-content/uploads/2026/05/Planswift-bycc-color.webp',
    expected: 'image/webp',
    provenance: 'PlanSwift official website',
  },
  {
    name: 'Callidus', file: 'callidus.webp',
    source: 'https://www.callidusestimating.com/img/CallidusLogo.png',
    expected: 'image/png',
    provenance: 'Callidus official website',
    maxSize: 512,
  },
  {
    name: 'Gordian / RSMeans Data', file: 'gordian.webp',
    source: 'https://www.gordian.com/uploads/2018/11/gordian-knot-blue-transparent.png.webp',
    expected: 'image/webp',
    provenance: 'Gordian official website',
  },
];

function signatureLooksValid(data, ext) {
  if (ext === '.png') return data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  if (ext === '.webp') return data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP';
  if (ext === '.ico') return data.length > 6 && data.subarray(0, 4).equals(Buffer.from('00000100', 'hex'));
  return false;
}

let failures = 0;
for (const item of brands) {
  try {
    const response = await fetch(item.source, { signal: AbortSignal.timeout(20000), headers: { 'User-Agent': 'US-Estimating-brand-asset-sync/1.0' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const sourceData = Buffer.from(await response.arrayBuffer());
    const sourceExtension = item.expected === 'image/png' ? '.png' : '.webp';
    if (sourceData.length > 2_000_000 || !signatureLooksValid(sourceData, sourceExtension)) {
      throw new Error('Downloaded data is not the expected image format');
    }
    let image = sharp(sourceData);
    if (item.maxSize) {
      image = image.resize(item.maxSize, item.maxSize, { fit: 'inside', withoutEnlargement: true });
    }
    const data = item.expected === 'image/png' && !item.preserveSource
      ? await image.webp({ quality: 88, alphaQuality: 95, smartSubsample: true }).toBuffer()
      : sourceData;
    if (!signatureLooksValid(data, path.extname(item.file))) {
      throw new Error('Optimized data is not the expected output format');
    }
    await writeFile(path.join(folder, item.file), data);
    console.log(`Saved ${item.name} (${data.length.toLocaleString()} bytes) from ${item.provenance}`);
  } catch (error) {
    failures++;
    console.error(`Could not download ${item.name}: ${error.message}`);
    console.error(`Manual asset source: ${item.source}`);
  }
}
if (failures) {
  console.error(`${failures} assets need manual download/verification; the page will show names rather than fabricated icons for missing files.`);
  process.exitCode = 1;
}
