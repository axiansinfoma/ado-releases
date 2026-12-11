#!/usr/bin/env node
/**
 * build.mjs - bundle the CLI into one executable file.
 *
 * Synopsis:
 *   node scripts/build.mjs
 *
 * Description:
 *   Bundles src/cli.ts with @ado-releases/core into dist/cli.js (ESM, Node 20+, no runtime
 *   dependencies) with a "#!/usr/bin/env node" line, and compiles in the version from
 *   package.json for `ado-releases --version`.
 *
 * Options:
 *   -h, --help   show this help
 *
 * Example:
 *   npm run build --workspace packages/cli && node packages/cli/dist/cli.js --version
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

if (process.argv[2] === '-h' || process.argv[2] === '--help') {
  process.stdout.write('Usage: node scripts/build.mjs\n\nBundle src/cli.ts into dist/cli.js.\n');
  process.exit(0);
}
const root = fileURLToPath(new URL('..', import.meta.url));
const { version } = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));

await build({
  entryPoints: [`${root}src/cli.ts`],
  outfile: `${root}dist/cli.js`,
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  banner: { js: '#!/usr/bin/env node' },
  define: { __CLI_VERSION__: JSON.stringify(version) },
  logLevel: 'warning',
});
