// The agents and bots scanners cache each JSON file they parse and skip it while it is unchanged.
// An mtime alone misses a rewrite within one timestamp tick (a few ms on Linux, 1-2 s on HFS+ and FAT),
// so, like git's "racy" index check, a file read within RACY_MS of its mtime is compared by content
// until a later read shows its mtime is safely in the past.
import crypto from 'node:crypto'

const RACY_MS = 2000

export const hashOf = text => crypto.createHash('sha1').update(text).digest('base64')

/** the cached entry ({ mtime, size, readAt }) still matches the file without reading it */
export const sameStat = (prev, st) => !!prev && prev.mtime === st.mtimeMs && prev.size === st.size && prev.readAt - st.mtimeMs > RACY_MS

/** a racy entry whose content and stat didn't change: record this read and keep it */
export function sameContent(prev, st, hash, readAt) {
  if (!prev || prev.hash !== hash || prev.mtime !== st.mtimeMs) return false
  prev.readAt = readAt
  return true
}
