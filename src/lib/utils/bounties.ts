import type {
  BountyRange,
  BountySeverity,
  BountyTable,
  Payout,
  Submission,
  SubmissionStatus,
  Target
} from '$lib/types';

/** Severities a program table can price, most severe first. */
export const BOUNTY_SEVERITIES: readonly BountySeverity[] = ['critical', 'high', 'medium', 'low'];

/** Largest amount accepted for one severity (guards against typos like 1e12). */
export const MAX_BOUNTY = 10_000_000;

/**
 * Findings that are with the program and still waiting on a reward
 * decision. Drafts aren't sent yet; rewarded, closed, duplicate,
 * informational and N/A findings won't pay (more).
 */
export const AWAITING_REWARD_STATUSES: readonly SubmissionStatus[] = ['submitted', 'triaged', 'accepted', 'resolved'];

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= MAX_BOUNTY;
}

/** True when `value` is a well-formed bounty table (import and sync validation). */
export function isValidBountyTable(value: unknown): value is BountyTable {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  for (const [key, range] of Object.entries(value as Record<string, unknown>)) {
    if (!BOUNTY_SEVERITIES.includes(key as BountySeverity)) return false;
    if (range === undefined) continue;
    if (range === null || typeof range !== 'object' || Array.isArray(range)) return false;
    const { min, max } = range as Record<string, unknown>;
    if (min !== undefined && !isAmount(min)) return false;
    if (max !== undefined && !isAmount(max)) return false;
  }
  return true;
}

/**
 * Cleans an edited table: drops empty or invalid amounts, rounds to whole
 * dollars, swaps a reversed min/max, and leaves out severities with no
 * amount. Returns undefined when nothing is priced.
 */
export function normalizeBountyTable(table: BountyTable | undefined): BountyTable | undefined {
  if (!table) return undefined;
  const clean: BountyTable = {};
  for (const severity of BOUNTY_SEVERITIES) {
    const range = table[severity];
    if (!range) continue;
    let min = isAmount(range.min) ? Math.round(range.min) : undefined;
    let max = isAmount(range.max) ? Math.round(range.max) : undefined;
    if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
    if (min === undefined && max === undefined) continue;
    clean[severity] = {
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {})
    };
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

export function hasBounties(table: BountyTable | undefined): boolean {
  return normalizeBountyTable(table) !== undefined;
}

/** Whole-dollar USD, e.g. "$2,500". */
export function formatUsd(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

/** "$500 – $2,000", "$1,000", "Up to $2,000", "From $500", or "" when unpriced. */
export function formatBountyRange(range: BountyRange | undefined): string {
  if (!range) return '';
  const { min, max } = range;
  if (min !== undefined && max !== undefined) {
    return min === max ? formatUsd(min) : `${formatUsd(min)} – ${formatUsd(max)}`;
  }
  if (max !== undefined) return `Up to ${formatUsd(max)}`;
  if (min !== undefined) return `From ${formatUsd(min)}`;
  return '';
}

/** The table's range for a finding severity; informational is never priced. */
export function bountyFor(table: BountyTable | undefined, severity: Submission['severity']): BountyRange | undefined {
  if (!table || severity === 'informational') return undefined;
  const range = table[severity];
  if (!range || (range.min === undefined && range.max === undefined)) return undefined;
  return range;
}

export interface ExpectedPayout {
  /** Sum of the low ends (a missing minimum counts as $0). */
  min: number;
  /** Sum of the high ends (a missing maximum counts as the minimum). */
  max: number;
  /** Findings awaiting a reward whose severity the table prices. */
  priced: number;
  /** Findings awaiting a reward whose severity the table doesn't price. */
  unpriced: number;
}

/**
 * What a program's findings that are awaiting a reward could pay, from
 * its bounty table. Findings that already carry a bounty amount are left
 * out: their money is in the payouts.
 */
export function expectedPayout(findings: Submission[], table: BountyTable | undefined): ExpectedPayout {
  const result: ExpectedPayout = { min: 0, max: 0, priced: 0, unpriced: 0 };
  for (const finding of findings) {
    if (!AWAITING_REWARD_STATUSES.includes(finding.status)) continue;
    if ((finding.bountyAmount ?? 0) > 0) continue;
    const range = bountyFor(table, finding.severity);
    if (!range) {
      result.unpriced += 1;
      continue;
    }
    const low = range.min ?? 0;
    const high = range.max ?? range.min ?? 0;
    result.min += low;
    result.max += high;
    result.priced += 1;
  }
  return result;
}

/** "$1,500 – $6,000" or "$1,500" when both ends match. */
export function formatExpected(expected: Pick<ExpectedPayout, 'min' | 'max'>): string {
  return expected.min === expected.max
    ? formatUsd(expected.min)
    : `${formatUsd(expected.min)} – ${formatUsd(expected.max)}`;
}

/**
 * Payouts that belong to a program: linked to one of its findings, or
 * recorded under its name. (Matching on platform alone would count every
 * payout from, say, HackerOne as this program's.)
 */
export function payoutsForProgram(payouts: Payout[], program: Pick<Target, 'name'>, findings: Pick<Submission, 'id'>[]): Payout[] {
  const findingIds = new Set(findings.map((finding) => finding.id));
  const name = program.name.trim().toLowerCase();
  return payouts.filter(
    (payout) =>
      (payout.submissionId !== undefined && findingIds.has(payout.submissionId)) ||
      payout.program.trim().toLowerCase() === name
  );
}
