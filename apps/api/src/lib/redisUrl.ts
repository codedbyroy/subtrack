/**
 * Normalizes REDIS_URL, stripping accidental `redis-cli [--tls] -u ` prefixes
 * copied from Upstash's CLI snippet and upgrading `redis://` to `rediss://` when `--tls` is present.
 */
export function getRedisUrl(raw = process.env.REDIS_URL): string {
  if (!raw) return "redis://127.0.0.1:6379";
  const trimmed = raw.trim();
  const match = trimmed.match(/rediss?:\/\/\S+/);
  if (!match) return trimmed;
  let url = match[0];
  if (trimmed.includes("--tls") && url.startsWith("redis://")) {
    url = "rediss://" + url.slice("redis://".length);
  }
  return url;
}
