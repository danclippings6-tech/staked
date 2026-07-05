export function money(cents: number): string {
  if (cents <= 0) return "Free";
  const dollars = cents / 100;
  if (dollars >= 1000) {
    return `$${dollars.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }
  return `$${dollars.toFixed(cents % 100 === 0 ? 0 : 2)}`;
}

export function parseDaysInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 1 || n > 90) return null;
  return Math.round(n);
}

export function parseHoursInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 1 || n > 720) return null;
  return Math.round(n);
}

export function formatRaceDuration(ms: number): string {
  const hours = Math.round(ms / 3600_000);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  if (hours % 24 === 0) return `${days} day${days === 1 ? "" : "s"}`;
  return `${hours} hours`;
}

export function parseStepsInput(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim();
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 500 || n > 100_000) return null;
  return Math.round(n);
}

export function stakeLabel(cents: number): string {
  if (cents <= 0) return "No stake";
  return `${money(cents)} staked`;
}

export function parseStakeInput(raw: string): number | null {
  const cleaned = raw.replace(/[$,]/g, "").trim();
  if (!cleaned) return null;
  const dollars = Number(cleaned);
  if (!Number.isFinite(dollars) || dollars < 0 || dollars > 50_000) return null;
  return Math.round(dollars * 100);
}

export function steps(n: number): string {
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}k`;
  return n.toLocaleString();
}

/** Full count for hero walked numbers — always comma-separated. */
export function stepsFull(n: number): string {
  return n.toLocaleString();
}

/** Clean daily target label — 10k not 10.0k. */
export function stepTarget(n: number): string {
  if (n >= 1000 && n % 1000 === 0) return `${n / 1000}k`;
  return n.toLocaleString();
}

/** Compact labels for narrow chart columns (avoids "1..." truncation). */
export function chartSteps(n: number): string {
  if (n >= 10_000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return `${n}`;
}

export function walkMins(stepGap: number): number {
  return Math.max(1, Math.ceil(stepGap / 100));
}

export function clock(ms: number): { h: number; m: number; s: number; urgent: boolean } {
  if (ms <= 0) return { h: 0, m: 0, s: 0, urgent: true };
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return { h, m, s, urgent: ms < 3600_000 };
}

export function pad(n: number): string {
  return n.toString().padStart(2, "0");
}