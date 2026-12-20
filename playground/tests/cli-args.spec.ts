// @vitest-environment node
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { parseCliArgs } from '../../packages/core/src/cli/args.ts';

const workspace = fileURLToPath(new URL('../..', import.meta.url));
const playground = resolve(workspace, 'playground');

describe('parseCliArgs', () => {
  it.each([[], ['--help'], ['-h']].map((args) => ({ args })))(
    'returns help for $args',
    ({ args }) => {
      expect(parseCliArgs(args, workspace)).toEqual({ kind: 'help' });
    }
  );

  it.each(['dev', 'build', 'preview'])(
    'accepts %s and defaults to the current directory',
    (command) => {
      expect(parseCliArgs([command], playground)).toEqual({
        kind: 'command',
        command,
        cwd: playground
      });
    }
  );

  it.each(['playground', playground])('resolves --cwd %s', (directory) => {
    expect(parseCliArgs(['dev', '--cwd', directory], workspace)).toEqual({
      kind: 'command',
      command: 'dev',
      cwd: playground
    });
  });

  it.each([
    { args: ['generate'], message: 'Unknown command: generate' },
    { args: ['dev', '--port', '3000'], message: 'Unknown argument: --port' },
    { args: ['dev', '--cwd'], message: '--cwd requires a directory path.' },
    { args: ['dev', '--cwd', ''], message: '--cwd requires a directory path.' },
    {
      args: ['dev', '--cwd', '--help'],
      message: '--cwd requires a directory path.'
    },
    {
      args: ['dev', '--cwd', '.', '--cwd', '.'],
      message: 'Unexpected argument: --cwd'
    },
    { args: ['dev', '--cwd', 'package.json'], message: 'Not a directory:' },
    {
      args: ['dev', '--cwd', 'nonexistent-playground'],
      message: 'Not a directory:'
    }
  ])('rejects $args', ({ args, message }) => {
    expect(() => parseCliArgs(args, workspace)).toThrow(message);
  });
});
