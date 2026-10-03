export function normalizeUsername(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const username = value.trim().toLowerCase();
  return /^[a-z0-9][a-z0-9_]{2,29}$/.test(username) ? username : null;
}

export function validNewPassword(value: unknown): value is string {
  return typeof value === "string" && value.length >= 12 && value.length <= 128;
}

export function sameOrigin(origin: string | null, url: string): boolean {
  try { return !!origin && new URL(origin).origin === new URL(url).origin; }
  catch { return false; }
}
