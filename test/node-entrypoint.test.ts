import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('Node.js package entry points', () => {
  it('loads SvgToolbelt from both import and require', () => {
    execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'pipe' });

    const dir = mkdtempSync(join(tmpdir(), 'svg-toolbelt-node-'));
    try {
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({ name: 'svg-toolbelt-node-repro', private: true })
      );
      execFileSync('npm', ['install', root, '--ignore-scripts', '--no-package-lock'], {
        cwd: dir,
        stdio: 'pipe',
      });
      writeFileSync(
        join(dir, 'repro.mjs'),
        "import { SvgToolbelt } from 'svg-toolbelt';\nconsole.log(typeof SvgToolbelt);\n"
      );
      writeFileSync(
        join(dir, 'repro.cjs'),
        "const { SvgToolbelt } = require('svg-toolbelt');\nconsole.log(typeof SvgToolbelt);\n"
      );

      const imported = execFileSync(process.execPath, ['repro.mjs'], {
        cwd: dir,
        encoding: 'utf8',
      }).trim();
      const required = execFileSync(process.execPath, ['repro.cjs'], {
        cwd: dir,
        encoding: 'utf8',
      }).trim();

      expect(imported).toBe('function');
      expect(required).toBe('function');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 120000);
});
