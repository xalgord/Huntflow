<script lang="ts" context="module">
  export interface BadgeProps {
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
  }
</script>

<script lang="ts">
  import { cn } from '$lib/utils';

  export let variant: BadgeProps['variant'] = 'default';

  // Geist badges: pill, 12px/500, tinted fill with a darker label.
  const variantClass = {
    default: 'bg-[var(--hf-fill)] text-zinc-400',
    success: 'bg-green-500/[0.14] text-green-400',
    warning: 'bg-amber-500/[0.16] text-amber-400',
    danger: 'bg-red-500/[0.14] text-red-400',
    info: 'bg-blue-500/[0.12] text-blue-400',
    primary: 'bg-primary/10 text-primary'
  };
</script>

<span class={cn('hf-badge', variantClass[variant ?? 'default'])}>
  <slot />
</span>
