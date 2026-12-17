import fs from 'node:fs';
import path from 'node:path';

const apkDir = path.join(process.cwd(), 'public', 'apk');
const outFile = path.join(process.cwd(), 'src', 'generated', 'public-apks.json');

function formatBytesLabel(filename, bytes) {
  const ext = path.extname(filename).replace('.', '').toUpperCase() || 'FILE';
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB ${ext}`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB ${ext}`;
}

const entries = [];
if (fs.existsSync(apkDir)) {
  for (const name of fs.readdirSync(apkDir)) {
    if (!/\.(apk|pdf|epub)$/i.test(name)) continue;
    const full = path.join(apkDir, name);
    const stat = fs.statSync(full);
    // Ignore empty or broken placeholder files (< 1 KB)
    if (!stat.isFile() || stat.size < 1024) continue;
    entries.push({
      filename: name,
      url: `/apk/${encodeURIComponent(name)}`,
      sizeBytes: stat.size,
      sizeLabel: formatBytesLabel(name, stat.size),
    });
  }
}

entries.sort((a, b) => a.filename.localeCompare(b.filename));
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');
console.log(`Generated ${entries.length} public APK entries in src/generated/public-apks.json`);
