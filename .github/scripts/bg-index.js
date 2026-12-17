// Writes index.json for Lumen (run by .github/workflows/catalog.yml).
//
// In this repository:
//   <pack>/                  a single background: scene.json + the shader it names + images (png, jpg, webp)
//   <release>/about.md       a release ("выпуск"): title, category, date and the text Lumen shows
//   <release>/<pack>/ …      the backgrounds of that release
//
// about.md:
//   # Title of the release
//   Категория: Рождество        (or Category:)
//   Дата: 2026-12-24            (or Date:; Lumen shows the release from this day; without a date — at once)
//
//   Text of the update, any number of paragraphs.
//
// Every pack is checked; a broken one is left out and the reason is printed.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..');
const NAME = /^[\w.-]+$/, IMG = /\.(png|jpe?g|webp)$/i, MAX = 8 * 1024 * 1024;
const out = [], drops = [], bad = [], ids = {}, dirs = {};

function pack(rel, drop) {
  const p = path.join(root, rel), d = path.basename(rel);
  try {
    if (!NAME.test(d)) throw new Error('имя папки: только латиница, цифры, - _ .');
    if (dirs[d]) throw new Error(`папка с таким именем уже есть: ${dirs[d]}`);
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
    for (const q of sc.params || []) {
      if (!/^\w+$/.test(q.key || '')) throw new Error('настройка без key');
      if (q.type === 'select') { if (!Array.isArray(q.options) || !q.options.length || !q.options.every(o => Array.isArray(o) && isFinite(+o[0]))) throw new Error(`переключатель ${q.key}: options = [[число, "название"], …]`); }
      else if (!isFinite(+q.min) || !isFinite(+q.max)) throw new Error(`ползунок ${q.key} без min/max`);
    }
    ids[sc.id] = rel; dirs[d] = rel;
    const e = { type: 'pack', dir: d, id: sc.id, name: sc.ru || sc.name || sc.id, files };
    if (drop) { e.drop = drop; e.path = rel; }
    out.push(e);
  } catch (e) { bad.push(rel + ': ' + (e && e.message || e)); }
}

function about(file, id) {
  const lines = fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n');
  const d = { id, title: '', category: '', date: '', text: '' };
  const body = [];
  for (const l of lines) {
    let m;
    if (!d.title && (m = l.match(/^#\s+(.+)/))) d.title = m[1].trim();
    else if ((m = l.match(/^\s*(Категория|Category)\s*:\s*(.+)$/i))) d.category = m[2].trim();
    else if ((m = l.match(/^\s*(Дата|Date)\s*:\s*(\d{4}-\d{2}-\d{2})\s*$/i))) d.date = m[2];
    else body.push(l);
  }
  d.text = body.join('\n').trim();
  if (!d.title) d.title = id;
  return d;
}

for (const n of fs.readdirSync(root).sort()) {
  const p = path.join(root, n);
  if (n.startsWith('.') || !fs.statSync(p).isDirectory()) continue;
  if (fs.existsSync(path.join(p, 'scene.json'))) { pack(n, null); continue; }
  if (fs.existsSync(path.join(p, 'about.md'))) {
    if (!NAME.test(n)) { bad.push(n + ': имя папки выпуска: только латиница, цифры, - _ .'); continue; }
    const d = about(path.join(p, 'about.md'), n);
    const before = out.length;
    for (const s of fs.readdirSync(p).sort()) if (fs.existsSync(path.join(p, s, 'scene.json'))) pack(n + '/' + s, n);
    d.backgrounds = out.slice(before).map(b => b.id);
    drops.push(d);
    continue;
  }
}
fs.writeFileSync(path.join(root, 'index.json'), JSON.stringify({ version: 3, drops, backgrounds: out }, null, 2) + '\n');
console.log(`index.json: ${out.length} фон(ов), ${drops.length} выпуск(ов)`);
for (const d of drops) console.log(`  ${d.id}: «${d.title}», категория «${d.category}», дата ${d.date || 'сразу'}, фонов ${d.backgrounds.length}`);
if (bad.length) console.log('Не попали в каталог:\n  ' + bad.join('\n  '));
