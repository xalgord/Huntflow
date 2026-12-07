<script lang="ts" context="module">
  import type { ComponentType } from 'svelte';

  export interface ButtonProps {
    variant?: 'primary' | 'secondary' | 'danger' | 'icon' | 'ghost' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    href?: string;
    disabled?: boolean;
    loading?: boolean;
    label?: string;
    icon?: ComponentType;
    fullWidth?: boolean;
  }
</script>

<script lang="ts">
  import { cn } from '$lib/utils';
  import { Loader2 } from 'lucide-svelte';
  import { createEventDispatcher } from 'svelte';

  export let variant: ButtonProps['variant'] = 'primary';
  export let size: ButtonProps['size'] = 'md';
  export let type: ButtonProps['type'] = 'button';
  export let href: ButtonProps['href'] = undefined;
  export let disabled = false;
  export let loading = false;
  export let label = '';
  export let icon: ButtonProps['icon'] = undefined;
  export let fullWidth = false;

  const dispatch = createEventDispatcher<{ click: MouseEvent }>();

  // Geist buttons: flat fills, shadow-border secondaries, 6px radius.
  const variantClass = {
    primary: 'hf-button-primary',
    secondary: 'hf-button-secondary',
    outline: 'hf-button-secondary',
    danger: 'hf-button-danger',
    icon: 'hf-icon-button',
    ghost: 'hf-button-ghost'
  };

  // Geist sizes: small 32px, medium 40px, large 48px.
  const sizeClass = {
    sm: 'min-h-8 px-3 text-[0.8125rem]',
    md: 'min-h-10 px-4',
    lg: 'min-h-12 px-5 text-[1rem]'
  };

  $: classes = cn(
    variantClass[variant ?? 'primary'],
    variant === 'icon' ? 'h-10 w-10 p-0' : sizeClass[size ?? 'md'],
    fullWidth && 'w-full',
    loading && 'cursor-wait opacity-70'
  );

  function handleClick(event: MouseEvent): void {
    if (disabled || loading) {
      event.preventDefault();
      return;
    }
    dispatch('click', event);
  }
</script>

{#if href && !disabled}
  <a {href} class={classes} aria-label={label || undefined} on:click={handleClick}>
    {#if loading}
      <Loader2 size={16} class="animate-spin" aria-hidden="true" />
    {:else if icon}
      <svelte:component this={icon} size={16} aria-hidden="true" />
    {/if}
    {#if variant !== 'icon'}
      <slot>{label}</slot>
    {/if}
  </a>
{:else}
  <button
    {type}
    disabled={disabled || loading}
    class={classes}
    aria-label={label || undefined}
    aria-busy={loading}
    on:click={handleClick}
  >
    {#if loading}
      <Loader2 size={16} class="animate-spin" aria-hidden="true" />
    {:else if icon}
      <svelte:component this={icon} size={16} aria-hidden="true" />
    {/if}
    {#if variant !== 'icon'}
      <slot>{label}</slot>
    {/if}
  </button>
{/if}
