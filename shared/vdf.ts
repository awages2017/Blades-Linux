/**
 * Parser for Valve's text KeyValues format (.vdf / .acf), e.g. loginusers.vdf,
 * libraryfolders.vdf and appmanifest_*.acf.
 */
export type VdfValue = string | VdfObject;
export interface VdfObject { [key: string]: VdfValue }

export function parseVdf(text: string): VdfObject {
  let i = 0;
  const n = text.length;

  const skip = () => {
    for (;;) {
      while (i < n && /\s/.test(text[i])) i++;
      if (text[i] === '/' && text[i + 1] === '/') {
        while (i < n && text[i] !== '\n') i++;
        continue;
      }
      return;
    }
  };

  const token = (): string | '{' | '}' | null => {
    skip();
    if (i >= n) return null;
    const c = text[i];
    if (c === '{' || c === '}') {
      i++;
      return c;
    }
    if (c === '"') {
      i++;
      let out = '';
      while (i < n && text[i] !== '"') {
        if (text[i] === '\\' && i + 1 < n) {
          const e = text[i + 1];
          out += e === 'n' ? '\n' : e === 't' ? '\t' : e;
          i += 2;
        } else out += text[i++];
      }
      i++; // closing quote
      return out;
    }
    // Unquoted token (rare, but allowed).
    const start = i;
    while (i < n && !/[\s{}"]/.test(text[i])) i++;
    return text.slice(start, i);
  };

  const object = (): VdfObject => {
    const obj: VdfObject = {};
    for (;;) {
      const key = token();
      if (key === null || key === '}') return obj;
      if (key === '{') continue; // malformed; ignore
      const value = token();
      if (value === '{') obj[key] = object();
      else if (value === null || value === '}') return obj;
      else obj[key] = value;
      skip();
      // Skip conditionals like [$WIN32]
      if (text[i] === '[') while (i < n && text[i] !== ']') i++, i < n && text[i] === ']' && i++;
    }
  };

  return object();
}

/** Case-insensitive child lookup (Valve files aren't consistent about key case). */
export function vdfGet(obj: VdfValue | undefined, key: string): VdfValue | undefined {
  if (!obj || typeof obj === 'string') return undefined;
  if (key in obj) return obj[key];
  const lower = key.toLowerCase();
  const found = Object.keys(obj).find((k) => k.toLowerCase() === lower);
  return found ? obj[found] : undefined;
}
