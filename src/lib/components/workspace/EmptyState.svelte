<script lang="ts">
  import type { ComponentType } from 'svelte';
  import { Inbox } from 'lucide-svelte';

  export let title: string;
  export let description: string;
  export let actionLabel: string | undefined = undefined;
  export let href: string | undefined = undefined;
  export let icon: ComponentType = Inbox;
</script>

<section class="hf-card flex min-h-[240px] flex-col items-center justify-center px-6 py-12 text-center">
  <span class="flex h-10 w-10 items-center justify-center rounded-lg text-zinc-500 shadow-border" aria-hidden="true">
    <svelte:component this={icon} size={20} strokeWidth={1.8} />
  </span>
  <h2 class="mt-4 text-[1rem] font-semibold tracking-[-0.02em] text-zinc-100">{title}</h2>
  <p class="mt-1.5 max-w-md text-[0.875rem] leading-6 text-zinc-500">{description}</p>
  {#if actionLabel && href}
    <a href={href} class="hf-button-secondary mt-5">{actionLabel}</a>
  {/if}
  <slot />
</section>
