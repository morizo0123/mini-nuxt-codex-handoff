import { statSync } from 'node:fs';
import { resolve } from 'node:path';

type Command = 'dev' | 'build' | 'preview';

type CliArgs =
  | { kind: 'help' }
  | { kind: 'command'; command: Command; cwd: string };

/**
 * CLI の引数を解析し、実行するコマンドと対象ディレクトリを決める。
 *
 * @param args `process.argv.slice(2)` で取り出したコマンド名とオプション。
 * @param currentDirectory 相対パスの解決に使う現在の作業ディレクトリ。`--cwd` を省略すると対象になる。
 * @returns 引数なし、`--help`、`-h` の場合はヘルプ。それ以外はコマンド名と対象の絶対パス。
 * @throws {Error} 引数が不正か、対象を既存のディレクトリとして確認できない場合。
 */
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
