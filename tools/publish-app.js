/**
 * Publish an app build: copy the APK into public/ and record its version in
 * public/app-versions.json, which /api/apps serves. Cinewave (web), the Android app and
 * the TV app all read that to offer the update — so a build is only "live" once this ran.
 *
 *   node tools/publish-app.js <android|tv> <path-to.apk> <path-to-app/build.gradle> ["release notes"]
 *
 * Called by build.ps1 in D:\apps\cinewave-android and D:\apps\cinewave-tv.
 */
const fs = require('fs');
const path = require('path');

const [kind, apk, gradle, notes = ''] = process.argv.slice(2);
const FILES = { android: 'Cinewave.apk', tv: 'CinewaveTV.apk' };
if (!FILES[kind] || !apk || !gradle) {
  console.error('usage: node tools/publish-app.js <android|tv> <apk> <build.gradle> ["notes"]');
  process.exit(2);
}

const g = fs.readFileSync(gradle, 'utf8');
const versionCode = Number((g.match(/versionCode\s+(\d+)/) || [])[1]);
const versionName = (g.match(/versionName\s+['"]([^'"]+)['"]/) || [])[1];
if (!versionCode || !versionName) {
  console.error(`could not read versionCode / versionName from ${gradle}`);
  process.exit(1);
}

const PUBLIC = path.join(__dirname, '..', 'public');
const manifestPath = path.join(PUBLIC, 'app-versions.json');
let manifest = {};
try { manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); } catch { /* first publish */ }

const prev = manifest[kind];
if (prev && Number(prev.versionCode) > versionCode) {
  console.error(`refusing to publish ${kind} versionCode ${versionCode}: ${prev.versionCode} is already live`);
  process.exit(1);
}

fs.copyFileSync(apk, path.join(PUBLIC, FILES[kind]));
manifest[kind] = { versionCode, versionName, notes, publishedAt: new Date().toISOString() };
fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Published ${FILES[kind]} ${versionName} (${versionCode})`);
