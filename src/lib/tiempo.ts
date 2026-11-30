/** Conversión entre hora local de La Habana (para formularios) e ISO UTC. */
const TZ = 'America/Havana';

function offsetMinutes(date: Date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(date).map((p) => [p.type, p.value]),
  );
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** "2026-11-29T21:30" (hora de La Habana) → ISO UTC */
export function habanaToIso(local: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(local)) return null;
  const naive = new Date(local.slice(0, 16) + ':00Z');
  const off = offsetMinutes(new Date(naive.getTime()));
  return new Date(naive.getTime() - off * 60000).toISOString();
}

/** Date → "2026-11-29T21:30" en hora de La Habana (para <input type="datetime-local">) */
export function isoToHabana(d: Date): string {
  const off = offsetMinutes(d);
  return new Date(d.getTime() + off * 60000).toISOString().slice(0, 16);
}
