<script lang="ts">
  import { browser } from '$app/environment';
  import type { EvidenceAsset, EvidenceAssetKind, Target } from '$lib/types';
  import {
    ArcElement,
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    DoughnutController,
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

  export let assets: EvidenceAsset[] = [];
  export let targets: Target[] = [];

  type ChartMode = 'kind' | 'target' | 'timeline' | 'readiness';

  const modes: { label: string; value: ChartMode }[] = [
    { label: 'Type', value: 'kind' },
    { label: 'Program', value: 'target' },
    { label: 'Timeline', value: 'timeline' },
    { label: 'Readiness', value: 'readiness' }
  ];

  const kindLabels: Record<EvidenceAssetKind, string> = {
    image: 'Images',
    pdf: 'PDFs',
    text: 'Text',
    request: 'Requests',
    response: 'Responses',
    'http-exchange': 'HTTP Exchanges',
    archive: 'Archives',
    binary: 'Binary',
    url: 'URLs'
  };

  // Colour follows the entity: each kind keeps its slot whatever its rank.
  const kindOrder = Object.keys(kindLabels) as EvidenceAssetKind[];
  const kindByLabel = Object.fromEntries(kindOrder.map((kind) => [kindLabels[kind], kind])) as Record<string, EvidenceAssetKind>;

  let mode: ChartMode = 'kind';
  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  Chart.register(
    ArcElement,
    BarController,
    BarElement,
    CategoryScale,
    DoughnutController,
    Filler,
    Legend,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Tooltip
  );

  $: hasData = assets.length > 0;
  $: chartKey = JSON.stringify({
    mode,
    assets: assets.map((asset) => [asset.id, asset.kind, asset.targetId, asset.createdAt, asset.tags.join(',')])
  });
  $: if (canvas && chartKey) render();

  function targetName(targetId: string | undefined): string {
    if (!targetId) return 'Unassigned';
    return targets.find((target) => target.id === targetId)?.name ?? 'Missing target';
  }

  function dayKey(timestamp: number): string {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')}`;
  }

  function dayLabel(key: string): string {
    return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
      new Date(`${key}T12:00:00`)
    );
  }

  function groupBy(keyFor: (asset: EvidenceAsset) => string): [string, number][] {
    const groups = assets.reduce<Record<string, number>>((acc, asset) => {
      const key = keyFor(asset);
      acc[key] = (acc[key] ?? 0) + 1;
      return acc;
    }, {});
    return Object.entries(groups).sort((a, b) => b[1] - a[1]);
  }

  function render(): void {
    if (!browser || !canvas || !hasData) return;
    chart?.destroy();

    const theme = chartTheme();
    const neutral = theme.dark ? '#737373' : '#8f8f8f';
    const readinessColors: Record<string, string> = {
      'Report-ready': theme.categorical[5],
      'High signal': theme.severity.critical,
      Untriaged: neutral
    };
    const colorFor = (label: string): string => {
      if (mode === 'readiness') return readinessColors[label] ?? neutral;
      const index = kindOrder.indexOf(kindByLabel[label]);
      return index >= 0 && index < theme.categorical.length ? theme.categorical[index] : neutral;
    };
    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 400 },
      plugins: {
        tooltip: theme.tooltip
      }
    };

    if (mode === 'timeline') {
      const entries = groupBy((asset) => dayKey(asset.createdAt)).sort((a, b) => a[0].localeCompare(b[0]));
      chart = new Chart(canvas, {
        type: 'line',
        data: {
          labels: entries.map(([key]) => dayLabel(key)),
          datasets: [
            {
              label: 'Evidence',
              data: entries.map(([, count]) => count),
              borderColor: theme.series,
              backgroundColor: theme.seriesFill,
              borderWidth: 2,
              pointRadius: 4,
              pointHoverRadius: 5,
              pointBackgroundColor: theme.series,
              pointBorderColor: theme.surface,
              pointBorderWidth: 2,
              tension: 0.35,
              fill: true
            }
          ]
        },
        options: {
          ...commonOptions,
          scales: chartScales(theme, { precision: 0 }),
          plugins: { ...commonOptions.plugins, legend: { display: false } }
        }
      });
      return;
    }

    if (mode === 'target') {
      const entries = groupBy((asset) => targetName(asset.targetId)).slice(0, 8);
      chart = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: entries.map(([label]) => label),
          datasets: [
            {
              label: 'Assets',
              data: entries.map(([, count]) => count),
              backgroundColor: theme.series,
              borderRadius: 4,
              borderSkipped: 'start',
              maxBarThickness: 40
            }
          ]
        },
        options: {
          ...commonOptions,
          scales: chartScales(theme, { precision: 0 }),
          plugins: { ...commonOptions.plugins, legend: { display: false } }
        }
      });
      return;
    }

    const readinessEntries = ([
      ['Report-ready', assets.filter((asset) => asset.tags.includes('needs-report')).length],
      ['High signal', assets.filter((asset) => asset.tags.some((tag) => tag === 'critical' || tag === 'high')).length],
      ['Untriaged', assets.filter((asset) => asset.tags.length === 0).length]
    ] as [string, number][]).filter(([, count]) => count > 0);
    const entries: [string, number][] =
      mode === 'readiness'
        ? readinessEntries
        : groupBy((asset) => kindLabels[asset.kind]);

    chart = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: entries.map(([label]) => label),
        datasets: [
          {
            label: 'Assets',
            data: entries.map(([, count]) => count),
            backgroundColor: entries.map(([label]) => colorFor(label)),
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
  <div class="space-y-3">
    <div>
      <p class="op-kicker">Evidence analytics</p>
      <h2 class="mt-2 text-lg font-semibold tracking-[-0.02em] text-foreground">Asset intelligence</h2>
      <p class="mt-1 text-sm text-zinc-500">Distribution by proof type, target, capture date, and readiness.</p>
    </div>
    <div class="hf-segmented grid w-full grid-cols-4" role="radiogroup" aria-label="Chart breakdown">
      {#each modes as item}
        <button
          type="button"
          role="radio"
          aria-checked={mode === item.value}
          class="hf-segment px-2 text-[0.75rem] {mode === item.value ? 'hf-segment-active' : ''}"
          on:click={() => (mode = item.value)}
        >
          {item.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="mt-4 h-80">
    {#if hasData}
      <canvas bind:this={canvas}></canvas>
    {:else}
      <div class="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-background/50 text-sm text-muted-foreground">
        Upload or capture evidence to chart coverage.
      </div>
    {/if}
  </div>
</section>
