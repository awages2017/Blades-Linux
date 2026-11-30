// Bundles the Electron main + preload scripts with esbuild.
import { build } from 'esbuild';

const common = {
  bundle: true,
  platform: 'node',
  target: 'node22',
  external: ['electron', '@kmamal/sdl'],
  sourcemap: true,
  logLevel: 'info',
};

await build({ ...common, entryPoints: ['electron/main.ts'], outfile: 'dist-electron/main.js', format: 'esm' });
await build({ ...common, entryPoints: ['electron/preload.ts'], outfile: 'dist-electron/preload.cjs', format: 'cjs' });
await build({ ...common, entryPoints: ['electron/controller-service.ts'], outfile: 'dist-electron/controller-service.cjs', format: 'cjs' });
