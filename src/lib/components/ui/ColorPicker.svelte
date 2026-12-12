<script lang="ts" context="module">
  import type { AccentColor } from '$lib/types';

  export interface ColorPickerProps {
    value?: AccentColor;
  }

  /** Swatches mirror `accents` in tailwind.tokens.js (light / dark). */
  export const ACCENT_SWATCHES: Array<{
    id: AccentColor;
    label: string;
    light: string;
    dark: string;
    /** Check-mark colour on the swatch (light / dark). */
    ink?: { light: string; dark: string };
  }> = [
    { id: 'mono', label: 'Mono', light: '#171717', dark: '#EDEDED', ink: { light: '#FFFFFF', dark: '#0A0A0A' } },
    { id: 'blue', label: 'Blue', light: '#0062D1', dark: '#0070F3' },
    { id: 'crimson', label: 'Crimson', light: '#D70F3C', dark: '#E0244A' },
    { id: 'indigo', label: 'Indigo', light: '#5151CD', dark: '#5B5BD6' },
    { id: 'purple', label: 'Purple', light: '#8445BC', dark: '#8E4EC6' },
    { id: 'orange', label: 'Orange', light: '#B35F00', dark: '#B35F00' },
    { id: 'teal', label: 'Teal', light: '#007A6E', dark: '#00796D' },
    { id: 'graphite', label: 'Graphite', light: '#5C5C5C', dark: '#6B6B6B' }
  ];
</script>

<script lang="ts">
  import { Check } from 'lucide-svelte';
  import { createEventDispatcher } from 'svelte';

  export let value: AccentColor = 'mono';

  const dispatch = createEventDispatcher<{ change: AccentColor }>();

  $: selected = value === 'green' ? 'mono' : value;
  $: selectedLabel = ACCENT_SWATCHES.find((swatch) => swatch.id === selected)?.label ?? 'Mono';

  function select(id: AccentColor): void {
    value = id;
    dispatch('change', id);
  }
</script>

<div class="flex flex-wrap items-center gap-3" role="radiogroup" aria-label="Accent color">
  {#each ACCENT_SWATCHES as swatch}
    <button
      type="button"
      role="radio"
      aria-checked={selected === swatch.id}
      aria-label={swatch.label}
      title={swatch.label}
      class="hf-accent-swatch relative flex h-6 w-6 items-center justify-center rounded-full"
      style={`--swatch-light: ${swatch.light}; --swatch-dark: ${swatch.dark}; --ink-light: ${swatch.ink?.light ?? '#FFFFFF'}; --ink-dark: ${swatch.ink?.dark ?? '#FFFFFF'};`}
      on:click={() => select(swatch.id)}
    >
      {#if selected === swatch.id}
        <Check size={13} strokeWidth={3} class="hf-accent-ink" aria-hidden="true" />
      {/if}
    </button>
  {/each}
  <span class="ml-1 text-xs text-zinc-500">{selectedLabel}</span>
</div>

<style>
  .hf-accent-swatch {
    min-height: 0;
    background: var(--swatch-light);
    box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
    transition: transform 120ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  @media (pointer: coarse) {
    .hf-accent-swatch {
      width: 2rem;
      height: 2rem;
    }
  }

  .hf-accent-swatch:hover {
    transform: scale(1.1);
  }

  .hf-accent-swatch:active {
    transform: scale(0.95);
  }

  .hf-accent-swatch :global(.hf-accent-ink) {
    color: var(--ink-light);
  }

  :global(.dark) .hf-accent-swatch {
    background: var(--swatch-dark);
    box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.14);
  }

  :global(.dark) .hf-accent-swatch :global(.hf-accent-ink) {
    color: var(--ink-dark);
  }

  .hf-accent-swatch[aria-checked='true'] {
    outline: 2px solid var(--swatch-light);
    outline-offset: 2px;
  }

  :global(.dark) .hf-accent-swatch[aria-checked='true'] {
    outline-color: var(--swatch-dark);
  }
</style>
