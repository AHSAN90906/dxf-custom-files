import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildZipBuffer, collectDirectoryZipEntries } from './distZip.ts';

test('buildZipBuffer produces valid PKZIP headers and skips ignored directories', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dxf-zip-test-'));
  try {
    fs.mkdirSync(path.join(tmpDir, 'assets', 'aistudio'), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'index.html'), '<h1>DXF Custom Files</h1>', 'utf8');
    fs.writeFileSync(path.join(tmpDir, '_redirects'), '/* /index.html 200\n', 'utf8');
    fs.writeFileSync(path.join(tmpDir, 'assets', 'aistudio', 'secret.png'), 'ignore-me', 'utf8');

    const entries = collectDirectoryZipEntries(tmpDir);
    const names = entries.map((e) => e.name).sort();
    assert.deepEqual(names, ['_redirects', 'index.html']);

    const zipBuf = buildZipBuffer(entries);
    assert.equal(zipBuf.readUInt32LE(0), 0x04034b50);
    assert.ok(zipBuf.includes(Buffer.from('index.html', 'utf8')));
    assert.ok(!zipBuf.includes(Buffer.from('secret.png', 'utf8')));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
