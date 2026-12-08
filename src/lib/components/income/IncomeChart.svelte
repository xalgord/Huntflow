<script lang="ts">
  import { browser } from '$app/environment';
  import type { Payout, PayoutSeverity, Platform } from '$lib/types';
  import {
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    DoughnutController,
    ArcElement,
    Filler,
    Legend,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Tooltip
  } from 'chart.js';
  import { onDestroy, onMount } from 'svelte';
  import { chartScales, chartTheme, onAppearanceChange } from '$lib/utils/chartTheme';

  export let payouts: Payout[] = [];

  type ChartMode = 'time' | 'platform' | 'severity';

  const modes: { label: string; value: ChartMode }[] = [
    { label: 'Over time', value: 'time' },
    { label: 'Platform', value: 'platform' },
    { label: 'Severity', value: 'severity' }
  ];

  const platformLabels: Record<Platform, string> = {
    hackerone: 'HackerOne',
    bugcrowd: 'Bugcrowd',
    intigriti: 'Intigriti',
    synack: 'Synack',
    yeswehack: 'YesWeHack',
    'self-hosted': 'Self-hosted',
    other: 'Other'
  };

  const severityByLabel: Record<string, PayoutSeverity> = {
    Critical: 'critical',
    High: 'high',
    Medium: 'medium',
    Low: 'low',
    Informational: 'informational'
  };

  const severityLabels: Record<PayoutSeverity, string> = {
    critical: 'Critical',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    informational: 'Informational'
  };

  let mode: ChartMode = 'time';
  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  Chart.register(
    BarController,
    BarElement,
    CategoryScale,
    DoughnutController,
    ArcElement,
    Filler,
    Legend,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Tooltip
  );

  $: paidPayouts = payouts.filter((payout) => payout.status === 'paid');
  $: hasPaidData = paidPayouts.length > 0 && paidPayouts.some((payout) => payout.amount > 0);
  $: chartKey = JSON.stringify({
    mode,
    payouts: paidPayouts.map((payout) => [payout.id, payout.amount, payout.date, payout.platform, payout.severity])
  });
  $: if (canvas && chartKey) render();

  function money(value: number): string {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  function monthKey(timestamp: number): string {
    const value = new Date(timestamp);
    return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}`;
  }

  function monthLabel(key: string): string {
    return new Intl.DateTimeFormat(undefined, { month: 'short', year: '2-digit' }).format(
      new Date(`${key}-01T12:00:00`)
    );
  }

  function groupBy(keyFor: (payout: Payout) => string): [string, number][] {
    const groups = paidPayouts.reduce<Record<string, number>>((acc, payout) => {
      const key = keyFor(payout);
      acc[key] = (acc[key] ?? 0) + payout.amount;
      return acc;
    }, {});

    return Object.entries(groups).sort((a, b) => b[1] - a[1]);
  }

  function render(): void {
    if (!browser || !canvas || !hasPaidData) return;

    chart?.destroy();

    const theme = chartTheme();
    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 400 },
      plugins: {
        tooltip: theme.tooltip
      }
    };

    if (mode === 'time') {
      const entries = groupBy((payout) => monthKey(payout.date)).sort((a, b) => a[0].localeCompare(b[0]));
      chart = new Chart(canvas, {
        type: 'line',
        data: {
          labels: entries.map(([key]) => monthLabel(key)),
          datasets: [
            {
              label: 'Paid',
              data: entries.map(([, amount]) => amount),
              borderColor: theme.series,
              backgroundColor: theme.seriesFill,
              borderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 5,
              pointBackgroundColor: theme.series,
              pointBorderColor: theme.surface,
              pointBorderWidth: 2,
              tension: 0.3,
              fill: true
            }
          ]
        },
        options: {
          ...commonOptions,
          scales: chartScales(theme),
          plugins: {
            ...commonOptions.plugins,
            legend: { display: false }
          }
        }
      });
      return;
    }

    if (mode === 'platform') {
      const entries = groupBy((payout) => platformLabels[payout.platform]);
      chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: entries.map(([label]) => label),
          datasets: [
            {
              label: 'Paid',
              data: entries.map(([, amount]) => amount),
              backgroundColor: theme.series,
              borderRadius: 4,
              borderSkipped: 'start',
              maxBarThickness: 40
            }
          ]
        },
        options: {
          ...commonOptions,
          scales: chartScales(theme),
          plugins: {
            ...commonOptions.plugins,
            legend: { display: false }
          }
        }
      });
      return;
    }

    const entries = groupBy((payout) => severityLabels[payout.severity]);
    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: entries.map(([label]) => label),
        datasets: [
          {
            label: 'Paid',
            data: entries.map(([, amount]) => amount),
            backgroundColor: entries.map(([label]) => theme.severity[severityByLabel[label] ?? 'informational']),
            borderColor: theme.surface,
            borderWidth: 2
          }
        ]
      },
      options: {
        ...commonOptions,
        cutout: '58%',
        plugins: {
          ...commonOptions.plugins,
          legend: {
            position: 'bottom',
            labels: {
              color: theme.text,
              font: theme.font,
              boxWidth: 10,
              boxHeight: 10,
              usePointStyle: true,
              pointStyle: 'rectRounded',
              padding: 16
            }
          }
        }
      }
    });
  }

  let stopWatchingAppearance: (() => void) | null = null;
  onMount(() => {
    render();
    stopWatchingAppearance = onAppearanceChange(render);
  });
  onDestroy(() => {
    stopWatchingAppearance?.();
    chart?.destroy();
  });
</script>

<section class="hf-card p-4">
  <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
    <div>
      <h2 class="hf-section-title">Earnings</h2>
      <p class="mt-0.5 text-xs text-zinc-500">Paid payouts over time, by platform and by severity.</p>
    </div>
    <div class="hf-segmented self-start" role="radiogroup" aria-label="Chart breakdown">
      {#each modes as item}
        <button
          type="button"
          role="radio"
          aria-checked={mode === item.value}
          class="hf-segment {mode === item.value ? 'hf-segment-active' : ''}"
          on:click={() => (mode = item.value)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="mt-4 h-72">
    {#if hasPaidData}
      <canvas bind:this={canvas}></canvas>
    {:else}
      <div class="flex h-full items-center justify-center rounded-lg text-[0.875rem] text-zinc-500" style="background: var(--hf-fill)">
        Mark a payout as paid to chart earnings.
      </div>
    {/if}
  </div>
</section>
