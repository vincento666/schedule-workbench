import { readFileSync } from "node:fs";

/** Repository-relative path spelling: convert platform separators to `/`. */
export function toPosixPath(value: string): string {
  return value.replace(/\\/g, "/");
}

/** Read UTF-8 text with CRLF normalized to LF, so checkout line endings don't matter. */
export function readTextNormalized(file: string): string {
  return readFileSync(file, "utf8").replace(/\r\n/g, "\n");
}
