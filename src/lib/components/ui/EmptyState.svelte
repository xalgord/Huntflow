<script lang="ts" context="module">
  import type { ComponentType } from 'svelte';

  export interface EmptyStateProps {
    icon?: ComponentType;
    title: string;
    description?: string;
    actionLabel?: string;
    actionHref?: string;
  }
</script>

<script lang="ts">
  import { createEventDispatcher } from 'svelte';
  import Button from './Button.svelte';

  export let icon: EmptyStateProps['icon'] = undefined;
  export let title: EmptyStateProps['title'];
  export let description = '';
  export let actionLabel = '';
  export let actionHref: EmptyStateProps['actionHref'] = undefined;

  const dispatch = createEventDispatcher<{ action: void }>();
</script>

<section class="hf-card p-10 text-center">
  {#if icon}
    <div class="mx-auto flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 shadow-border">
      <svelte:component this={icon} size={20} aria-hidden="true" />
    </div>
  {/if}
  <h2 class="mt-4 text-[1rem] font-semibold tracking-[-0.02em] text-zinc-100">{title}</h2>
  {#if description}
    <p class="mx-auto mt-1.5 max-w-sm text-[0.875rem] leading-6 text-zinc-500">{description}</p>
  {/if}
  {#if actionLabel}
    <div class="mt-5">
      <Button href={actionHref} on:click={() => dispatch('action')}>{actionLabel}</Button>
    </div>
  {/if}
</section>
