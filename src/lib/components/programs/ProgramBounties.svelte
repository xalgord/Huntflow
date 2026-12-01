<script lang="ts">
  /**
   * The program's bounty table (what it pays per severity) and what its
   * findings awaiting a reward could still pay. Amounts are whole USD.
   */
  import SeverityBadge from '$lib/components/workspace/SeverityBadge.svelte';
  import { targetStore } from '$lib/stores';
  import type { BountySeverity, BountyTable, Payout, Submission, Target } from '$lib/types';
  import {
    BOUNTY_SEVERITIES,
    MAX_BOUNTY,
    expectedPayout,
    formatExpected,
    formatUsd,
    normalizeBountyTable
  } from '$lib/utils/bounties';
  import { severityLabels } from '$lib/utils/workspace';
  import { Save } from 'lucide-svelte';

  export let program: Target;
  export let findings: Submission[] = [];
  export let payouts: Payout[] = [];

  type Draft = Record<BountySeverity, { min: string; max: string }>;

  let draft: Draft = toDraft(program.bounties);
  let loadedKey = draftKey(program);
  let saving = false;

  // Reload the form when another program opens, or when a sync changes
  // this one while the form has no unsaved edits. (Called with `program`
  // only, so it reruns on program changes, not on every keystroke.)
  $: syncFromProgram(program);

  function syncFromProgram(target: Target): void {
    const key = draftKey(target);
    if (key === loadedKey) return;
    const sameProgram = key.split(':')[0] === loadedKey.split(':')[0];
    const loaded = loadedKey.slice(loadedKey.indexOf(':') + 1);
    const hasEdits = JSON.stringify(fromDraft(draft) ?? {}) !== loaded;
    if (sameProgram && hasEdits) return;
    loadedKey = key;
    draft = toDraft(target.bounties);
  }

  function draftKey(target: Target): string {
    return `${target.id}:${JSON.stringify(normalizeBountyTable(target.bounties) ?? {})}`;
  }

  function toDraft(table: BountyTable | undefined): Draft {
    const value = (amount: number | undefined) => (amount === undefined ? '' : groupThousands(amount));
    return Object.fromEntries(
      BOUNTY_SEVERITIES.map((severity) => [
        severity,
        { min: value(table?.[severity]?.min), max: value(table?.[severity]?.max) }
      ])
    ) as Draft;
  }

  function groupThousands(amount: number): string {
    return amount.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  /** Shows a typed amount with separators once the field loses focus. */
  function tidy(severity: BountySeverity, end: 'min' | 'max'): void {
    const amount = parseAmount(draft[severity][end]);
    if (amount !== undefined) draft[severity][end] = groupThousands(Math.round(amount));
  }

  function parseAmount(text: string): number | undefined {
    const cleaned = text.replace(/[$,\s]/g, '');
    if (cleaned === '') return undefined;
    const amount = Number(cleaned);
    return Number.isFinite(amount) && amount >= 0 && amount <= MAX_BOUNTY ? amount : undefined;
  }

  function fromDraft(value: Draft): BountyTable | undefined {
    const table: BountyTable = {};
    for (const severity of BOUNTY_SEVERITIES) {
      table[severity] = { min: parseAmount(value[severity].min), max: parseAmount(value[severity].max) };
    }
    return normalizeBountyTable(table);
  }

  function invalid(text: string): boolean {
    return text.trim() !== '' && parseAmount(text) === undefined;
  }

  $: edited = fromDraft(draft);
  $: dirty = JSON.stringify(edited ?? {}) !== JSON.stringify(normalizeBountyTable(program.bounties) ?? {});
  $: hasErrors = BOUNTY_SEVERITIES.some((severity) => invalid(draft[severity].min) || invalid(draft[severity].max));
  $: saved = normalizeBountyTable(program.bounties);
  $: expected = expectedPayout(findings, saved);
  $: paid = payouts.filter((payout) => payout.status === 'paid').reduce((sum, payout) => sum + payout.amount, 0);
  $: awaiting = expected.priced + expected.unpriced;

  async function save(): Promise<void> {
    if (!dirty || hasErrors || saving) return;
    saving = true;
    try {
      const { bounties: _previous, ...rest } = program;
      const next: Target = { ...rest, ...(edited ? { bounties: edited } : {}), updatedAt: Date.now() };
      await targetStore.put(next);
      await targetStore.persistNow();
      loadedKey = draftKey(next);
      draft = toDraft(edited);
    } finally {
      saving = false;
    }
  }
</script>

<article class="hf-card p-5" aria-labelledby="program-bounties-heading" data-testid="program-bounties">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
    <div>
      <h2 id="program-bounties-heading" class="text-base font-semibold text-zinc-100">Bounty table</h2>
      <p class="mt-1 text-sm text-zinc-500">What this program pays per severity, from its policy page. Amounts in USD.</p>
    </div>
    <button
      type="button"
      class="hf-button-primary shrink-0 self-start"
      disabled={!dirty || hasErrors || saving}
      on:click={save}
      data-testid="program-bounties-save"
    >
      <Save size={16} aria-hidden="true" />
      Save Bounties
    </button>
  </div>

  <div class="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-8">
  <form class="space-y-2" on:submit|preventDefault={save}>
    {#each BOUNTY_SEVERITIES as severity}
      <div class="grid grid-cols-[84px_minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:grid-cols-[100px_minmax(0,200px)_auto_minmax(0,200px)] sm:justify-start sm:gap-3">
        <SeverityBadge {severity} />
        <label class="relative block">
          <span class="sr-only">{severityLabels[severity]} minimum</span>
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500" aria-hidden="true">$</span>
          <input
            class="hf-input pl-7 font-mono tabular-nums"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Min"
            aria-invalid={invalid(draft[severity].min) ? 'true' : undefined}
            bind:value={draft[severity].min}
            on:blur={() => tidy(severity, 'min')}
            data-testid={`bounty-${severity}-min`}
          />
        </label>
        <span class="text-sm text-zinc-500" aria-hidden="true">–</span>
        <label class="relative block">
          <span class="sr-only">{severityLabels[severity]} maximum</span>
          <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500" aria-hidden="true">$</span>
          <input
            class="hf-input pl-7 font-mono tabular-nums"
            inputmode="numeric"
            autocomplete="off"
            placeholder="Max"
            aria-invalid={invalid(draft[severity].max) ? 'true' : undefined}
            bind:value={draft[severity].max}
            on:blur={() => tidy(severity, 'max')}
            data-testid={`bounty-${severity}-max`}
          />
        </label>
      </div>
    {/each}
    {#if hasErrors}
      <p class="pt-1 text-sm text-red-400" role="alert">Use whole amounts, like 1500 or $1,500.</p>
    {/if}
    <!-- Enter in any field saves. -->
    <button type="submit" class="sr-only" tabindex="-1">Save bounties</button>
  </form>

  <dl class="grid content-start gap-5 border-t border-zinc-900 pt-5 sm:grid-cols-2 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0" data-testid="program-bounties-summary">
    <div>
      <dt class="hf-label">Awaiting reward</dt>
      <dd class="mt-1.5">
        {#if !saved}
          <span class="text-sm text-zinc-500">Add the program’s amounts to estimate what open findings could pay.</span>
        {:else if awaiting === 0}
          <span class="text-sm text-zinc-500">No submitted findings are waiting on a reward.</span>
        {:else}
          <span class="block whitespace-nowrap font-mono text-xl text-zinc-50 sm:text-2xl" data-testid="program-bounties-expected">{formatExpected(expected)}</span>
          <span class="mt-1 block text-xs text-zinc-500">
            {expected.priced} {expected.priced === 1 ? 'finding' : 'findings'}{#if expected.unpriced > 0}; {expected.unpriced} at severities this table doesn’t price aren’t counted{/if}
          </span>
        {/if}
      </dd>
    </div>
    <div>
      <dt class="hf-label">Paid so far</dt>
      <dd class="mt-1.5 font-mono text-2xl text-zinc-50">{formatUsd(paid)}</dd>
    </div>
  </dl>
  </div>
</article>
