// @vitest-environment node
import { spawn, spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

const workspace = fileURLToPath(new URL('../..', import.meta.url));
const entry = resolve(workspace, 'packages/core/src/cli/index.ts');

describe('mini-nuxt dev', () => {
  it('serves the playground and stops on SIGINT', async () => {
    const child = spawn(
      process.execPath,
      [entry, 'dev', '--cwd', 'playground'],
      {
        cwd: workspace,
        env: { ...process.env, CI: 'true', NO_COLOR: '1' },
        stdio: ['ignore', 'pipe', 'pipe']
      }
    );
    let stdout = '';
    let stderr = '';
    let spawnError: Error | undefined;
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
      stdout += chunk;
    });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
      stderr += chunk;
    });
    child.once('error', (error) => {
      spawnError = error;
    });

    try {
      await expect
        .poll(() => stdout, { timeout: 5_000 })
        .toMatch(/http:\/\/127\.0\.0\.1:\d+\//);
      const url = stdout.match(/http:\/\/127\.0\.0\.1:\d+\//)![0];
      const html = await fetch(url, { signal: AbortSignal.timeout(2_000) });
      expect(html.status).toBe(200);
      expect(await html.text()).toContain('/src/main.ts');

      const main = await fetch(new URL('src/main.ts', url), {
        signal: AbortSignal.timeout(2_000)
      });
      expect(main.status).toBe(200);
      expect(await main.text()).toContain('createMiniNuxtApp');

      expect(child.kill('SIGINT')).toBe(true);
      await expect.poll(() => child.exitCode, { timeout: 3_000 }).toBe(130);
      await expect(
        fetch(url, { signal: AbortSignal.timeout(1_000) })
      ).rejects.toHaveProperty('cause.code', 'ECONNREFUSED');
    } catch (error) {
      throw new Error(`Dev CLI failed: ${spawnError?.message ?? stderr}`, {
        cause: error
      });
    } finally {
      if (child.exitCode === null && child.signalCode === null)
        child.kill('SIGKILL');
    }
  }, 15_000);

  it('reports the missing HTML entry for a directory without an app', () => {
    const result = spawnSync(
      process.execPath,
      [entry, 'dev', '--cwd', 'docs'],
      {
        cwd: workspace,
        encoding: 'utf8',
        timeout: 5_000
      }
    );

    expect(result.status).toBe(1);
    expect(result.stderr).toContain('expected an index.html file');
    expect(result.stderr).toContain(resolve(workspace, 'docs/index.html'));
  });
});
