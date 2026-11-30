import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = resolve('scripts/postbuild-cf-pages.mjs');

function touch(path: string, content = ''): void {
  mkdirSync(join(path, '..'), { recursive: true });
  writeFileSync(path, content);
}

describe('postbuild-cf-pages', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'hf-postbuild-'));
    touch(join(dir, 'build/200.html'), '<!doctype html><title>shell</title>');
    touch(join(dir, 'build/index.html'), 'landing');
    touch(join(dir, 'build/pricing.html'), 'prerendered pricing');
    touch(join(dir, 'build/_redirects'), '/login  /sign-in  302\n');
    for (const route of [
      '',
      'pricing',
      'dashboard',
      'sign-in',
      'programs',
      'programs/[id]',
      'programs/[id]/report',
      'docs/[...rest]',
      '(app)/settings',
      'files/[[page]]'
    ]) {
      touch(join(dir, 'src/routes', route, '+page.svelte'));
    }
    execFileSync(process.execPath, [SCRIPT], { cwd: dir, stdio: 'pipe' });
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  const read = (path: string) => readFileSync(join(dir, path), 'utf8');

  it('keeps the shell as 404.html so unknown URLs still 404', () => {
    expect(read('build/404.html')).toBe(read('build/200.html'));
  });

  it('writes the shell for client-rendered static routes, route groups stripped', () => {
    for (const route of ['dashboard', 'sign-in', 'programs', 'settings']) {
      expect(read(`build/${route}.html`)).toBe(read('build/200.html'));
    }
    expect(existsSync(join(dir, 'build/(app)'))).toBe(false);
  });

  it('leaves prerendered pages alone', () => {
    expect(read('build/pricing.html')).toBe('prerendered pricing');
    expect(read('build/index.html')).toBe('landing');
  });

  it('rewrites dynamic routes to /200, most specific first, keeping existing rules', () => {
    const lines = read('build/_redirects')
      .split('\n')
      .filter((line) => line && !line.startsWith('#'));
    expect(lines[0]).toBe('/login  /sign-in  302');
    expect(lines.slice(1)).toEqual([
      '/programs/:id/report  /200  200',
      '/docs/*  /200  200',
      '/programs/:id  /200  200'
    ]);
  });

  it('skips optional params it cannot express as one rule', () => {
    expect(read('build/_redirects')).not.toContain('files');
    expect(existsSync(join(dir, 'build/files.html'))).toBe(false);
  });
});
