import { chmodSync, constants, copyFileSync, lstatSync, mkdirSync, symlinkSync } from 'node:fs';
import { join } from 'node:path';

export const ANTIGRAVITY_OAUTH_TOKEN_NAMES = [
  'antigravity-oauth-token-unified',
  'antigravity-oauth-token',
] as const;

export type AntigravityOAuthTokenName = typeof ANTIGRAVITY_OAUTH_TOKEN_NAMES[number];

/** Botmux prefers the unified credential. A dangling or unsafe entry still
 * claims its filename so callers can reject it without falling back. */
export function findAntigravityOAuthTokenName(dir: string): AntigravityOAuthTokenName | undefined {
  return ANTIGRAVITY_OAUTH_TOKEN_NAMES.find(name => lstatSync(join(dir, name), { throwIfNoEntry: false }));
}

/** Copy one selected credential into a new, disposable CLI state directory. */
export function copyAntigravityOAuthTokenSnapshot(fromDir: string, toDir: string): void {
  const name = findAntigravityOAuthTokenName(fromDir);
  if (!name) return;
  const source = join(fromDir, name);
  if (!lstatSync(source).isFile()) throw new Error(`Antigravity OAuth snapshot is not a regular file: ${source}`);
  mkdirSync(toDir, { recursive: true, mode: 0o700 });
  const target = join(toDir, name);
  copyFileSync(source, target, constants.COPYFILE_EXCL);
  chmodSync(target, 0o600);
  const [unified, legacy] = ANTIGRAVITY_OAUTH_TOKEN_NAMES;
  if (name === unified) symlinkSync(name, join(toDir, legacy));
}
