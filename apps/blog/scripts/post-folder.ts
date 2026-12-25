import { existsSync } from "node:fs";
import { join } from "node:path";

const FOLDER_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Whether `dir` has a `<name>/index.tsx`. The name must match exactly, so one
 * that passes here is also found in the page.
 */
export function hasPostFolder(dir: string, name: string): boolean {
  return FOLDER_NAME.test(name) && existsSync(join(dir, name, "index.tsx"));
}
