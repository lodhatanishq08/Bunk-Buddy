export function userStorageKey(userId: string, section: string) {
  if (!userId || !section) throw new Error("An account is required to open saved data.");
  return `bunkbuddy:${userId}:${section}:v1`;
}
