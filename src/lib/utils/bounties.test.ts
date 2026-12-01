import { describe, expect, it } from 'vitest';
import type { Payout, Submission } from '$lib/types';
import {
  bountyFor,
  expectedPayout,
  formatBountyRange,
  formatExpected,
  hasBounties,
  isValidBountyTable,
  normalizeBountyTable,
  payoutsForProgram
} from './bounties';

function finding(overrides: Partial<Submission>): Submission {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: 'IDOR on invoices',
    targetId: 'program-1',
    platform: 'hackerone',
    severity: 'high',
    status: 'submitted',
    payoutIds: [],
    tags: [],
    timeline: [],
    createdAt: 0,
    updatedAt: 0,
    ...overrides
  };
}

function payout(overrides: Partial<Payout>): Payout {
  return {
    id: crypto.randomUUID(),
    program: 'Acme',
    platform: 'hackerone',
    severity: 'high',
    amount: 500,
    date: 0,
    status: 'paid',
    createdAt: 0,
    updatedAt: 0,
    ...overrides
  };
}

const table = {
  critical: { min: 5000, max: 20000 },
  high: { min: 1500, max: 5000 },
  medium: { max: 1000 },
  low: { min: 100 }
};

describe('isValidBountyTable', () => {
  it('accepts tables with partial ranges', () => {
    expect(isValidBountyTable(table)).toBe(true);
    expect(isValidBountyTable({})).toBe(true);
    expect(isValidBountyTable({ high: {} })).toBe(true);
  });

  it('rejects unknown severities, bad amounts and non-objects', () => {
    expect(isValidBountyTable({ informational: { min: 0 } })).toBe(false);
    expect(isValidBountyTable({ high: { min: -1 } })).toBe(false);
    expect(isValidBountyTable({ high: { max: Number.NaN } })).toBe(false);
    expect(isValidBountyTable({ high: { max: '500' } })).toBe(false);
    expect(isValidBountyTable({ high: { max: 1e12 } })).toBe(false);
    expect(isValidBountyTable({ high: [1, 2] })).toBe(false);
    expect(isValidBountyTable([])).toBe(false);
    expect(isValidBountyTable(null)).toBe(false);
  });
});

describe('normalizeBountyTable', () => {
  it('rounds, swaps reversed ranges and drops empty severities', () => {
    expect(
      normalizeBountyTable({
        critical: { min: 20000, max: 5000 },
        high: { min: 1500.4 },
        medium: {},
        low: { min: Number.NaN, max: -5 }
      })
    ).toEqual({ critical: { min: 5000, max: 20000 }, high: { min: 1500 } });
  });

  it('returns undefined when nothing is priced', () => {
    expect(normalizeBountyTable({ high: {} })).toBeUndefined();
    expect(normalizeBountyTable(undefined)).toBeUndefined();
    expect(hasBounties({ low: {} })).toBe(false);
    expect(hasBounties(table)).toBe(true);
  });
});

describe('formatBountyRange', () => {
  it('formats each shape of range', () => {
    expect(formatBountyRange({ min: 1500, max: 5000 })).toBe('$1,500 – $5,000');
    expect(formatBountyRange({ min: 1000, max: 1000 })).toBe('$1,000');
    expect(formatBountyRange({ max: 1000 })).toBe('Up to $1,000');
    expect(formatBountyRange({ min: 100 })).toBe('From $100');
    expect(formatBountyRange({})).toBe('');
    expect(formatBountyRange(undefined)).toBe('');
  });
});

describe('bountyFor', () => {
  it('never prices informational findings', () => {
    expect(bountyFor(table, 'informational')).toBeUndefined();
    expect(bountyFor(table, 'high')).toEqual({ min: 1500, max: 5000 });
    expect(bountyFor({ high: {} }, 'high')).toBeUndefined();
    expect(bountyFor(undefined, 'high')).toBeUndefined();
  });
});

describe('expectedPayout', () => {
  it('sums the range for findings awaiting a reward', () => {
    const result = expectedPayout(
      [
        finding({ severity: 'critical', status: 'triaged' }),
        finding({ severity: 'high', status: 'submitted' }),
        finding({ severity: 'medium', status: 'accepted' }), // up to $1,000 → 0..1000
        finding({ severity: 'low', status: 'resolved' }) // from $100 → 100..100
      ],
      table
    );
    expect(result).toEqual({ min: 6600, max: 26100, priced: 4, unpriced: 0 });
    expect(formatExpected(result)).toBe('$6,600 – $26,100');
  });

  it('skips drafts, closed outcomes and findings that already have a bounty', () => {
    const result = expectedPayout(
      [
        finding({ status: 'draft' }),
        finding({ status: 'rewarded' }),
        finding({ status: 'duplicate' }),
        finding({ status: 'informational' }),
        finding({ status: 'not-applicable' }),
        finding({ status: 'closed' }),
        finding({ status: 'accepted', bountyAmount: 2500 })
      ],
      table
    );
    expect(result).toEqual({ min: 0, max: 0, priced: 0, unpriced: 0 });
  });

  it('counts findings the table does not price', () => {
    const result = expectedPayout(
      [finding({ severity: 'informational' }), finding({ severity: 'high' })],
      { critical: { min: 5000 } }
    );
    expect(result).toEqual({ min: 0, max: 0, priced: 0, unpriced: 2 });
  });
});

describe('payoutsForProgram', () => {
  it('matches linked findings and the program name, not the platform', () => {
    const mine = finding({ id: 'f-1' });
    const payouts = [
      payout({ id: 'by-name', program: ' acme ' }),
      payout({ id: 'by-finding', program: 'Renamed later', submissionId: 'f-1' }),
      payout({ id: 'other-program', program: 'Globex' }),
      payout({ id: 'other-finding', program: 'Globex', submissionId: 'f-2' })
    ];
    expect(payoutsForProgram(payouts, { name: 'Acme' }, [mine]).map((p) => p.id)).toEqual(['by-name', 'by-finding']);
  });
});
