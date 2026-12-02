#!/usr/bin/env node
/* terbitkan-versi.js — W2 Terbitkan (33b). Memberi nomor rilis dan mengganti penanda versi secara otomatis (tidak lagi manual):
     - versi.json            : "versi" diganti nomor baru; tingkat/catatan/versiMinimal/killSwitch dipertahankan (atau diisi dari argumen)
     - ?v=... pada berkas .js/.css/.json yang dirujuk HTML dan admin.js diganti nomor baru
     - service-worker.js     : CACHE_NAME diganti 'sppg-static-<nomor>' (cache lama dibuang perangkat saat versi baru aktif)
   Pemakaian: node scripts/terbitkan-versi.js <nomor-urut> [--tingkat kecil|sedang|wajib] [--catatan "teks"] [--folder .]
   Nomor rilis: YYYY.MM.DD-<nomor-urut> (tanggal WIB).   */
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), urut = a[0] && !a[0].startsWith('--') ? a[0] : '1';
const opt = n => { const i = a.indexOf('--' + n); return i >= 0 ? a[i + 1] : null; };
const ROOT = path.resolve(opt('folder') || '.');
const wib = new Date(Date.now() + 7 * 3600 * 1000), z = n => String(n).padStart(2, '0');
const tgl = wib.getUTCFullYear() + '.' + z(wib.getUTCMonth() + 1) + '.' + z(wib.getUTCDate());
const versi = tgl + '-' + urut, stempel = tgl.replace(/\./g, '') + '-' + urut;
const ABAIKAN = new Set(['.git', 'node_modules', '.github', 'apk', 'backend', 'dokumentasi', 'scripts']);
let berkas = 0, ganti = 0;
(function jalan(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) { if (!ABAIKAN.has(e.name)) jalan(p); return; }
  if (!/\.(html|js)$/.test(e.name) || /\.min\./.test(e.name)) return;
  const s = fs.readFileSync(p, 'utf8'); let n = 0;
  const baru = s.replace(/(\.(?:js|css|json))\?v=[0-9A-Za-z._-]+/g, function (m, ek) { n++; return ek + '?v=' + stempel; });
  if (n) { fs.writeFileSync(p, baru); berkas++; ganti += n; } }); })(ROOT);
const sw = path.join(ROOT, 'service-worker.js');
if (fs.existsSync(sw)) { const s = fs.readFileSync(sw, 'utf8'); const b = s.replace(/const CACHE_NAME = '[^']*';/, "const CACHE_NAME = 'sppg-static-" + stempel + "';"); if (b !== s) fs.writeFileSync(sw, b); }
const vj = path.join(ROOT, 'versi.json'); let j = {}; try { j = JSON.parse(fs.readFileSync(vj, 'utf8')); } catch (e) { j = {}; }
j.versi = versi; j.dirilis = wib.getUTCFullYear() + '-' + z(wib.getUTCMonth() + 1) + '-' + z(wib.getUTCDate());
if (opt('tingkat')) j.tingkat = opt('tingkat'); if (opt('catatan')) j.catatan = opt('catatan');
if (!['kecil', 'sedang', 'wajib'].includes(String(j.tingkat))) j.tingkat = 'sedang';
fs.writeFileSync(vj, JSON.stringify(j, null, 2) + '\n');
console.log('Versi ' + versi + ' | ' + ganti + ' penanda ?v= diganti di ' + berkas + ' berkas');
