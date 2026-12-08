<script lang="ts" context="module">
  export interface CardProps {
    variant?: 'standard' | 'interactive' | 'feature';
    href?: string;
    disabled?: boolean;
  }
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  export let variant: CardProps['variant'] = 'standard';
  export let href: CardProps['href'] = undefined;
  export let disabled = false;

  const variantClass = {
    standard: 'hf-card p-4',
    interactive: 'hf-card hf-interactive cursor-pointer p-4',
    feature: 'hf-card hf-glass-elevated p-6'
  };

  $: classes = cn(
    variantClass[variant ?? 'standard'],
    disabled && 'pointer-events-none opacity-60'
  );
</script>

{#if href && !disabled}
  <a {href} class={classes}>
    <slot />
  </a>
{:else}
  <section class={classes}>
    <slot />
  </section>
{/if}
