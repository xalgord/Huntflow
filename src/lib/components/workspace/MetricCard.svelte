<script lang="ts">
  import type { ComponentType } from 'svelte';
  import { BarChart3, ChevronRight } from 'lucide-svelte';

  type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

  export let label: string;
  export let value: string;
  export let href: string | undefined = undefined;
  export let detail = '';
  export let icon: ComponentType = BarChart3;
  export let tone: Tone = 'neutral';

  // Geist metric card: a quiet label, a large tight numeral and a gray
  // detail line. Colour is kept to the small glyph.
  const toneClass: Record<Tone, string> = {
    neutral: 'text-zinc-500',
    success: 'text-green-500',
    warning: 'text-orange-500',
    danger: 'text-red-500',
    info: 'text-blue-500'
  };
</script>

<svelte:element
  this={href ? 'a' : 'article'}
  href={href}
  class="hf-card group block px-5 py-4 {href ? 'hf-interactive' : ''}"
>
  <div class="flex items-center gap-2">
    <svelte:component this={icon} size={14} strokeWidth={2} class="shrink-0 {toneClass[tone]}" aria-hidden="true" />
    <p class="min-w-0 flex-1 truncate text-[0.875rem] font-medium text-zinc-500">{label}</p>
    {#if href}
      <ChevronRight
        size={14}
        class="shrink-0 text-zinc-600 transition-[transform,color] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-zinc-200"
        aria-hidden="true"
      />
    {/if}
  </div>
  <p class="mt-2 text-[2rem] font-semibold leading-10 tracking-[-0.04em] tabular-nums text-zinc-50">{value}</p>
  {#if detail}
    <p class="mt-0.5 truncate text-[0.8125rem] text-zinc-500">{detail}</p>
  {/if}
</svelte:element>
