import { net, protocol } from 'electron';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Serves local images (theme wallpapers, Steam avatars, game art) to the UI.
 * Only files the main process has explicitly allowed can be read through it.
 */
export const FILE_SCHEME = 'blades-file';

const allowed = new Map<string, string>(); // absolute path -> mime type

export function registerFileScheme() {
  protocol.registerSchemesAsPrivileged([
    { scheme: FILE_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
  ]);
}

export function handleFileScheme() {
  protocol.handle(FILE_SCHEME, async (req) => {
    const file = decodeURIComponent(new URL(req.url).pathname.slice(1));
    const mime = allowed.get(file);
    if (!mime) return new Response('Not found', { status: 404 });
    const res = await net.fetch(pathToFileURL(file).toString());
    return new Response(res.body, { headers: { 'content-type': mime, 'access-control-allow-origin': '*', 'cache-control': 'max-age=86400' } });
  });
}

/** Allows an image file and returns the URL the UI can load it from. */
export function imageUrl(file: string) {
  const ext = path.extname(file).toLowerCase();
  allowed.set(file, ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : ext === '.gif' ? 'image/gif' : 'image/jpeg');
  return `${FILE_SCHEME}://local/${encodeURIComponent(file)}`;
}
