#!/usr/bin/env node
/* periksa-repo.js — W1 Periksa (33b). Pemeriksaan statis repositori tampilan. TIDAK menjalankan uji perilaku (uji perilaku dijalankan di paket pengembangan).
   Gagal (exit 1) bila: JSON rusak, JavaScript salah sintaks, berkas yang dirujuk HTML/MODUL_LAZY tidak ada, atau ada rahasia yang terlihat.
   Pemakaian: node scripts/periksa-repo.js [folder-repo]   */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(process.argv[2] || '.');
const ABAIKAN = new Set(['.git', 'node_modules', '.github', 'apk', 'backend', 'dokumentasi', 'scripts']);
// Masalah lama yang sudah diketahui (dicatat sebagai PERINGATAN, bukan GAGAL, supaya rilis pertama tidak terhenti). Hapus baris ini setelah berkasnya diunggah.
const DIKETAHUI = ['kartu-id-relawan-template.html -> assets/batik-ornamen.png'];
const gagal = [], peringatan = []; let diperiksa = { html: 0, js: 0, json: 0 };
const semua = []; (function jalan(d) { fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) { if (!ABAIKAN.has(e.name)) jalan(p); } else semua.push(p); }); })(ROOT);
const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

// 1. JSON
semua.filter(f => /\.json$/.test(f)).forEach(f => { diperiksa.json++; try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { gagal.push('JSON rusak: ' + rel(f) + ' (' + e.message + ')'); } });
// 2. Sintaks JavaScript
semua.filter(f => /\.js$/.test(f)).forEach(f => { diperiksa.js++; const r = cp.spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' }); if (r.status !== 0) gagal.push('Sintaks JavaScript salah: ' + rel(f) + '\n    ' + String(r.stderr).split('\n').slice(0, 4).join('\n    ')); });
// 3. Berkas yang dirujuk HTML ada
const ada = u => { const bersih = u.split('#')[0].split('?')[0]; if (!bersih || /^(https?:|\/\/|data:|mailto:|tel:|javascript:|whatsapp:)/i.test(bersih)) return true; return fs.existsSync(path.join(ROOT, bersih)); };
semua.filter(f => /\.html$/.test(f)).forEach(f => {
  diperiksa.html++; const s = fs.readFileSync(f, 'utf8'), dir = path.dirname(f);
  const rujuk = []; let m; const re = /<(?:script|link|img|source)\b[^>]*?\b(?:src|href)\s*=\s*"([^"]+)"/gi;
  while ((m = re.exec(s))) rujuk.push(m[1]);
  rujuk.forEach(u => { if (/^(https?:|\/\/|data:)/i.test(u)) return; const bersih = u.split('#')[0].split('?')[0]; if (!bersih) return; const tujuan = bersih.charAt(0) === '/' ? path.join(ROOT, bersih) : path.join(dir, bersih); if (!fs.existsSync(tujuan)) { const k = rel(f) + ' -> ' + u; if (DIKETAHUI.indexOf(k) >= 0) { if (peringatan.indexOf('Berkas dirujuk tidak ada (sudah diketahui): ' + k) < 0) peringatan.push('Berkas dirujuk tidak ada (sudah diketahui): ' + k); } else gagal.push('Berkas dirujuk tidak ada: ' + k); } });
  if (!/<!doctype html/i.test(s.slice(0, 200))) peringatan.push('Tanpa <!doctype html>: ' + rel(f));
});
// 4. MODUL_LAZY di admin.js
const adminJs = path.join(ROOT, 'modules/admin/admin.js');
if (fs.existsSync(adminJs)) { const s = fs.readFileSync(adminJs, 'utf8'); const re = /'((?:modules|core)\/[A-Za-z0-9_\-\/\.]+\.js)(?:\?v=[^']*)?'/g; let m; while ((m = re.exec(s))) if (!ada(m[1])) gagal.push('Modul malas tidak ada: ' + m[1]); }
// 5. Rahasia yang terlihat (berkas publik)
const POLA = [[/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, 'kunci privat'], [/\bgh[pousr]_[A-Za-z0-9]{30,}\b/, 'token GitHub'], [/\bgithub_pat_[A-Za-z0-9_]{30,}\b/, 'token GitHub'], [/\bsk-[A-Za-z0-9]{32,}\b/, 'kunci API'], [/\bAKIA[0-9A-Z]{16}\b/, 'kunci AWS'], [/(?:keystore|kata_?sandi|password)\s*[:=]\s*['"][^'"\s]{8,}['"]/i, 'kata sandi tertanam']];
const BOLEH = /(firebase-messaging-sw\.js|core\/config\.js)$/;   // kunci web Firebase dan URL API memang publik
semua.filter(f => /\.(html|js|json|css|md|txt|xml)$/.test(f) && !/\.min\./.test(f)).forEach(f => {
  const s = fs.readFileSync(f, 'utf8'); POLA.forEach(([re, nama]) => { const m = re.exec(s); if (m && !BOLEH.test(rel(f))) gagal.push('Dugaan ' + nama + ' di ' + rel(f) + ': ' + m[0].slice(0, 12) + '…'); });
  const nik = s.match(/\b3[0-9]{15}\b/g); if (nik && /\.(json|md|txt|csv)$/.test(f)) peringatan.push('Ada angka 16 digit (mirip NIK) di ' + rel(f));
});
console.log('Diperiksa: ' + diperiksa.html + ' HTML, ' + diperiksa.js + ' JS, ' + diperiksa.json + ' JSON.');
peringatan.forEach(x => console.log('PERINGATAN: ' + x));
if (gagal.length) { gagal.forEach(x => console.log('GAGAL: ' + x)); console.log('\n' + gagal.length + ' masalah. Tidak boleh diterbitkan.'); process.exit(1); }
console.log('Semua pemeriksaan lulus.');
