<script lang="ts" context="module">
  export interface ToggleProps {
    checked?: boolean;
    disabled?: boolean;
    label?: string;
    description?: string;
  }
</script>

<script lang="ts">
  import { createEventDispatcher } from 'svelte';

  export let checked = false;
  export let disabled = false;
  export let label = '';
  export let description = '';

  const dispatch = createEventDispatcher<{ change: boolean }>();

  function toggle(): void {
    if (disabled) return;
    checked = !checked;
    dispatch('change', checked);
  }
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  aria-label={label}
  {disabled}
  class="flex min-h-[44px] w-full items-center justify-between gap-4 rounded-md px-3 py-2 text-left disabled:cursor-not-allowed disabled:opacity-50"
  on:click={toggle}
>
  <span>
    <span class="block text-[0.875rem] font-medium text-zinc-100">{label}</span>
    {#if description}
      <span class="mt-0.5 block text-[0.8125rem] leading-5 text-zinc-500">{description}</span>
    {/if}
  </span>
  <span class="hf-switch {checked ? 'hf-switch--on' : ''}" aria-hidden="true">
    <span class="hf-switch__knob"></span>
  </span>
</button>
