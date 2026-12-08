<script lang="ts">
  import { browser } from '$app/environment';
  import type { NoteTemplate } from '$lib/types';
  import {
    BarController,
    BarElement,
    CategoryScale,
    Chart,
    LinearScale,
    Tooltip
  } from 'chart.js';
  import { onDestroy, onMount } from 'svelte';
  import { chartScales, chartTheme, onAppearanceChange } from '$lib/utils/chartTheme';

  export let byVulnType: Record<string, number> = {};
  export let templates: NoteTemplate[] = [];

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

  function labelFor(id: string): string {
    if (id === 'uncategorized') return 'Uncategorized';
    return templates.find((template) => template.id === id)?.name ?? id;
  }

  function render(): void {
    if (!browser || !canvas) return;

    const entries = Object.entries(byVulnType).sort((a, b) => b[1] - a[1]).slice(0, 8);
    chart?.destroy();
    const theme = chartTheme();
    chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: entries.map(([id]) => labelFor(id)),
        datasets: [
          {
            label: 'Sessions',
            data: entries.map(([, count]) => count),
            backgroundColor: theme.series,
            borderRadius: 4,
            borderSkipped: 'start',
            maxBarThickness: 40
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: chartScales(theme, { precision: 0 }),
        plugins: {
          legend: { display: false },
          tooltip: theme.tooltip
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

  $: chartKey = JSON.stringify({
    byVulnType,
    templates: templates.map((template) => [template.id, template.name])
  });
  $: if (canvas && chartKey) render();
</script>

<section class="hf-card p-4">
  <h2 class="text-lg font-semibold tracking-[-0.02em] text-zinc-100">Vulnerability Types</h2>
  <p class="mt-1 text-sm text-zinc-500">Completed sessions by selected template.</p>
  <div class="mt-4 h-72">
    {#if Object.keys(byVulnType).length > 0}
      <canvas bind:this={canvas}></canvas>
    {:else}
      <div class="flex h-full items-center justify-center rounded-lg text-sm text-zinc-500" style="background: var(--hf-fill)">
        Complete sessions with templates to populate this chart.
      </div>
    {/if}
  </div>
</section>
