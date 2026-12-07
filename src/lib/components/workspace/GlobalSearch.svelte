<script lang="ts">
  import { browser } from '$app/environment';
  import { commandPaletteStore } from '$lib/stores/commandPaletteStore';
  import { Search } from 'lucide-svelte';

  export let compact = false;

  const isMac = browser && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
</script>

{#if compact}
  <button
    type="button"
    class="hf-icon-button"
    aria-label="Search"
    on:click={() => commandPaletteStore.open()}
  >
    <Search size={16} aria-hidden="true" />
  </button>
{:else}
  <button
    type="button"
    class="hf-search-trigger flex h-8 w-full min-w-0 items-center gap-2 rounded-md pl-2.5 pr-1.5 text-left text-[0.8125rem] text-zinc-500"
    aria-label="Search everything"
    on:click={() => commandPaletteStore.open()}
  >
    <Search size={14} strokeWidth={2} aria-hidden="true" />
    <span class="min-w-0 flex-1 truncate">Search</span>
    <kbd class="hf-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
  </button>
{/if}

<style>
  .hf-search-trigger {
    background: var(--hf-surface);
    box-shadow: var(--hf-ring);
    transition:
      box-shadow 120ms ease,
      color 120ms ease;
  }

  .hf-search-trigger:hover {
    color: hsl(var(--foreground));
    box-shadow: var(--hf-ring-hover);
  }
</style>
