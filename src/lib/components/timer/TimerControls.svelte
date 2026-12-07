<script lang="ts">
  import type { TimerState } from '$lib/types';
  import { Check, Pause, Play, RotateCcw, X } from 'lucide-svelte';
  import { createEventDispatcher } from 'svelte';

  export let status: TimerState['status'] = 'idle';
  export let canStart = false;

  const dispatch = createEventDispatcher<{
    start: void;
    pause: void;
    resume: void;
    abandon: void;
    complete: void;
    reset: void;
  }>();
</script>

<!-- Geist controls: shadow-bordered secondary actions, one flat primary. -->
<div class="flex flex-wrap items-center justify-center gap-2.5">
  {#if status === 'idle'}
    <button
      type="button"
      disabled={!canStart}
      class="hf-button-primary h-11 gap-2 px-6 text-[0.9375rem]"
      on:click={() => dispatch('start')}
    >
      <Play size={15} fill="currentColor" aria-hidden="true" />
      Start Hunting
    </button>
  {:else if status === 'running' || status === 'paused'}
    <button
      type="button"
      class="hf-button-secondary h-11 gap-2 px-5 text-[0.9375rem]"
      on:click={() => dispatch('abandon')}
    >
      <X size={15} aria-hidden="true" />
      Abandon
    </button>
    {#if status === 'running'}
      <button
        type="button"
        class="hf-button-secondary h-11 gap-2 px-5 text-[0.9375rem]"
        on:click={() => dispatch('pause')}
      >
        <Pause size={15} fill="currentColor" aria-hidden="true" />
        Pause
      </button>
    {:else}
      <button
        type="button"
        class="hf-button-primary h-11 gap-2 px-5 text-[0.9375rem]"
        on:click={() => dispatch('resume')}
      >
        <Play size={15} fill="currentColor" aria-hidden="true" />
        Resume
      </button>
    {/if}
    <button
      type="button"
      class="hf-button-secondary h-11 gap-2 px-5 text-[0.9375rem]"
      on:click={() => dispatch('complete')}
    >
      <Check size={15} strokeWidth={2.6} aria-hidden="true" />
      Complete Early
    </button>
  {:else}
    <button
      type="button"
      class="hf-button-secondary h-11 gap-2 px-6 text-[0.9375rem]"
      on:click={() => dispatch('reset')}
    >
      <RotateCcw size={15} aria-hidden="true" />
      Reset
    </button>
  {/if}
</div>
