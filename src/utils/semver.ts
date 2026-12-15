/**
 * Compare two semantic version strings (e.g., "1.0.4" vs "1.0.5").
 * Returns true if `latest` is strictly greater than `current`.
 */
export function isNewerVersion(current: string, latest: string): boolean {
  const parse = (v: string): [number, number, number] => {
    const cleaned = v.trim().replace(/^v/i, '').split('-')[0] ?? '0.0.0';
    const parts = cleaned.split('.').map((n) => parseInt(n, 10) || 0);
    return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
  };

  const [cMaj, cMin, cPat] = parse(current);
  const [lMaj, lMin, lPat] = parse(latest);

  if (lMaj !== cMaj) return lMaj > cMaj;
  if (lMin !== cMin) return lMin > cMin;
  return lPat > cPat;
}
