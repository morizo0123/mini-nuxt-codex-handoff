import { statSync } from 'node:fs';
import { join } from 'node:path';

import { createServer } from 'vite';

/** 対象フォルダの Vite 開発サーバーを起動し、Ctrl+C で閉じる。 */
export async function startDevServer(cwd: string): Promise<void> {
  const entry = join(cwd, 'index.html');
  if (!statSync(entry, { throwIfNoEntry: false })?.isFile()) {
    throw new Error(
      `Cannot start dev server: expected an index.html file at ${entry}`
    );
  }

  const server = await createServer({
    root: cwd,
    server: { host: '127.0.0.1' }
  });

  try {
    await server.listen();
  } catch (error) {
    await server.close();
    throw error;
  }

  process.once('SIGINT', () => {
    process.exitCode = 130;
    server.close().catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : String(error));
      process.exitCode = 1;
    });
  });

  server.printUrls();
}
