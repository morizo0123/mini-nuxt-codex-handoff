import { statSync } from 'node:fs';
import { resolve } from 'node:path';

type Command = 'dev' | 'build' | 'preview';

type CliArgs =
  | { kind: 'help' }
  | { kind: 'command'; command: Command; cwd: string };

export function parseCliArgs(
  args: readonly string[],
  currentDirectory: string
): CliArgs {
  const [command, option, directory, ...extraArgs] = args;

  if (
    command === undefined ||
    (args.length === 1 && (command === '--help' || command === '-h'))
  ) {
    return { kind: 'help' };
  }

  if (command !== 'dev' && command !== 'build' && command !== 'preview') {
    throw new Error(`Unknown command: ${command}`);
  }

  if (option !== undefined && option !== '--cwd') {
    throw new Error(`Unknown argument: ${option}`);
  }

  if (option === '--cwd' && (!directory?.trim() || directory.startsWith('-'))) {
    throw new Error('--cwd requires a directory path.');
  }

  if (extraArgs.length > 0) {
    throw new Error(`Unexpected argument: ${extraArgs[0]}`);
  }

  const cwd = resolve(currentDirectory, directory ?? '.');
  if (!statSync(cwd, { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Not a directory: ${cwd}`);
  }

  return { kind: 'command', command, cwd };
}
