<script lang="ts">
  import { browser } from '$app/environment';
  import type { DailyStat } from '$lib/types';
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

  export let dailyStats: DailyStat[] = [];

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

  function dayLabel(date: string): string {
    return new Intl.DateTimeFormat(undefined, { weekday: 'short' }).format(new Date(`${date}T00:00:00`));
  }

  function render(): void {
    if (!browser || !canvas) return;

    const days = dailyStats.slice(-7);
    chart?.destroy();
    const theme = chartTheme();
    chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: days.map((day) => dayLabel(day.date)),
        datasets: [
          {
            label: 'Minutes',
            data: days.map((day) => day.totalMinutes),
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
        scales: chartScales(theme),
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

  $: chartKey = JSON.stringify(dailyStats);
  $: if (canvas && chartKey) render();
</script>

<section class="hf-card p-4">
  <h2 class="text-lg font-semibold tracking-[-0.02em] text-zinc-100">Weekly Activity</h2>
  <p class="mt-1 text-sm text-zinc-500">Completed hunting minutes over the last 7 days.</p>
  <div class="mt-4 h-72">
    {#if dailyStats.some((day) => day.totalMinutes > 0)}
      <canvas bind:this={canvas}></canvas>
    {:else}
      <div class="flex h-full items-center justify-center rounded-lg text-sm text-zinc-500" style="background: var(--hf-fill)">
        Complete a session to start charting activity.
      </div>
    {/if}
  </div>
</section>
