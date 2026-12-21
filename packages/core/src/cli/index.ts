import { parseCliArgs } from './args.ts';

const usage =
  'Usage: pnpm mini-nuxt <dev|build|preview> [--cwd <directory>]\n       pnpm mini-nuxt --help';

try {
  const args = parseCliArgs(process.argv.slice(2), process.cwd());

  if (args.kind === 'help') {
    console.log(usage);
  } else if (args.command === 'dev') {
    const { startDevServer } = await import('./dev.ts');
    await startDevServer(args.cwd);
  } else {
    console.error(
      `mini-nuxt ${args.command}: command execution is pending (cwd: ${args.cwd}).`
    );
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  console.error(usage);
  process.exitCode = 1;
}
