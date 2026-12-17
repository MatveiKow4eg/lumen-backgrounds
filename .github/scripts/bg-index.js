// Writes index.json from the background packs (folders) in this repository (run by .github/workflows/catalog.yml).
// A pack is a folder: scene.json + the shader file it names + its images (png, jpg, webp). Only packs go into the index:
// they are data, so every Lumen build (also the Mac App Store one) may download them. .js scenes stay in the installer.
// Each pack is checked; a broken one is left out and the reason is printed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', '..');
const NAME = /^[\w.-]+$/, IMG = /\.(png|jpe?g|webp)$/i, MAX = 8 * 1024 * 1024;
const out = [], bad = [], ids = {};
for (const d of fs.readdirSync(dir).sort()) {
  const p = path.join(dir, d);
  if (d.startsWith('.') || !fs.statSync(p).isDirectory()) continue;
  try {
    if (!NAME.test(d)) throw new Error('имя папки: только латиница, цифры, - _ .');
    const sc = JSON.parse(fs.readFileSync(path.join(p, 'scene.json'), 'utf8'));
    if (!sc.id || !/^[\w-]+$/.test(sc.id)) throw new Error('scene.json: нет id (латиница, цифры, -)');
    if (ids[sc.id]) throw new Error(`id "${sc.id}" уже есть в папке ${ids[sc.id]}`);
    if (!sc.shader || !NAME.test(sc.shader) || !fs.existsSync(path.join(p, sc.shader))) throw new Error('scene.json: нет файла шейдера (поле shader)');
    const need = new Set(['scene.json', sc.shader]);
    for (const t of Object.values(sc.textures || {})) need.add(typeof t === 'string' ? t : t && t.file);
    if (sc.preview) need.add(sc.preview);
    const files = [];
    for (const f of need) {
      if (!f || !NAME.test(f)) throw new Error('плохое имя файла: ' + f);
      if (f !== 'scene.json' && f !== sc.shader && !IMG.test(f)) throw new Error('картинки только png, jpg, webp: ' + f);
      const buf = fs.readFileSync(path.join(p, f));
      if (buf.length > MAX) throw new Error('файл больше 8 МБ: ' + f);
      files.push({ name: f, size: buf.length, sha256: crypto.createHash('sha256').update(buf).digest('hex') });
    }
    for (const q of sc.params || []) if (!/^\w+$/.test(q.key || '') || !isFinite(+q.min) || !isFinite(+q.max)) throw new Error('ползунок без key/min/max');
    ids[sc.id] = d;
    out.push({ type: 'pack', dir: d, id: sc.id, name: sc.ru || sc.name || sc.id, files });
  } catch (e) { bad.push(d + ': ' + (e && e.message || e)); }
}
fs.writeFileSync(path.join(dir, 'index.json'), JSON.stringify({ version: 2, backgrounds: out }, null, 2) + '\n');
console.log(`index.json: ${out.length} pack(s)`);
if (bad.length) { console.log('Не попали в каталог:\n  ' + bad.join('\n  ')); process.exitCode = 0; }
