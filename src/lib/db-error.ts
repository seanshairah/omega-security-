/**
 * A database error as one safe line for /api/health. Prisma messages begin with a blank line and
 * the invocation, so the first line is empty and says nothing: the useful line is the last
 * non-empty one ("Can't reach database server at …"). Anything between backticks (host names,
 * ports, table names) is replaced, so the health endpoint, which needs no login, shows what kind
 * of failure it is and never where.
 */
export function describeDbError(e: unknown): string {
  const err = e as { message?: string; code?: string; name?: string };
  const lines = String(err?.message ?? e ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  const useful = [...lines].reverse().find((l) => !/invocation:?$/i.test(l)) ?? "";
  const text = useful.replace(/`[^`]*`/g, "`…`").replace(/\s+/g, " ").slice(0, 200);
  const code = err?.code && /^[A-Z]\d{4}$/.test(err.code) ? `${err.code}: ` : "";
  return `${code}${text || err?.name || "unknown database error"}`;
}

/** Neon wakes an idle database on the first connection, which can take longer than Prisma's 5 s default. */
export function withConnectTimeout(url: string, seconds = 20): string {
  if (!url || /[?&]connect_timeout=/.test(url)) return url;
  return `${url}${url.includes("?") ? "&" : "?"}connect_timeout=${seconds}`;
}
