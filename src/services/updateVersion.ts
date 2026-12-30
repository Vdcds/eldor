export function normalizeVersion(raw: string): string {
  return raw.trim().replace(/^v/i, '').split('-')[0] ?? '';
}

export function compareVersions(a: string, b: string): number {
  const pa = normalizeVersion(a)
    .split('.')
    .map((part) => Number.parseInt(part, 10) || 0);
  const pb = normalizeVersion(b)
    .split('.')
    .map((part) => Number.parseInt(part, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i += 1) {
    const av = pa[i] ?? 0;
    const bv = pb[i] ?? 0;
    if (av !== bv) return av > bv ? 1 : -1;
  }
  return 0;
}

export function isUpdateNewer(latest: string, current: string): boolean {
  if (!normalizeVersion(latest) || !normalizeVersion(current)) return false;
  return compareVersions(latest, current) > 0;
}

export function extractReleaseSummary(body = ''): string {
  const lines = body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !line.startsWith('#') &&
        !line.startsWith('SHA-256') &&
        !line.toLowerCase().startsWith('- **file:') &&
        !line.toLowerCase().startsWith('- **sha-256:') &&
        !line.toLowerCase().startsWith('- **website:'),
    );
  const bullet = lines.find((line) => line.startsWith('- '));
  const picked = (bullet ?? lines[0] ?? 'Bug fixes and reader improvements.')
    .replace(/^[-*]\s+/, '')
    .replace(/\*\*/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
  return picked.length > 160 ? `${picked.slice(0, 157)}…` : picked;
}
