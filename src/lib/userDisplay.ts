/** Inicijali za avatar (2 znaka): ime i prezime, ili email. */
export function getUserInitials(displayName: string | null | undefined, emailFallback?: string | null): string {
  const trimmed = displayName?.trim();
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }
  const e = emailFallback?.trim();
  if (e) {
    return e.slice(0, 2).toUpperCase();
  }
  return "?";
}
